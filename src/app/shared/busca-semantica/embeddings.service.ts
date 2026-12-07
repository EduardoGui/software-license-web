import { Injectable, signal } from '@angular/core';

import type { MensagemDoWorker, MensagemParaWorker } from './embeddings.worker';

// Modelo usado para gerar os embeddings. Os vetores guardados no cache dependem dele: se trocar o modelo,
// mudar também esta constante (as chaves do cache a incluem) e recalibrar o ranking.
export const MODELO_EMBEDDINGS = 'Xenova/multilingual-e5-small';

// O modelo e5 espera prefixos: "query: " para o que o usuário escreve (e para itens já lançados, que têm o mesmo
// estilo) e "passage: " para textos de referência, como a descrição de uma UA.
export type PrefixoEmbedding = 'query: ' | 'passage: ';

export type EstadoModelo = 'ocioso' | 'carregando' | 'pronto' | 'erro';

const NOME_BANCO = 'busca-semantica';
const NOME_LOJA = 'vetores';

// Serviço reutilizável de embeddings no navegador: carrega o modelo sob demanda (Web Worker), calcula vetores e
// guarda cada vetor no IndexedDB (chave = modelo + prefixo + texto), então só textos novos ou alterados são recalculados.
@Injectable({ providedIn: 'root' })
export class EmbeddingsService {
  readonly estado = signal<EstadoModelo>('ocioso');
  readonly progresso = signal(0);
  readonly mensagemErro = signal<string | null>(null);

  private worker: Worker | null = null;
  private carregamento: Promise<void> | null = null;
  private sequencia = 0;
  private readonly pendentes = new Map<number, { resolver: (valor: MensagemDoWorker) => void; rejeitar: (erro: Error) => void }>();
  private bancoPromise: Promise<IDBDatabase | null> | null = null;

  // Baixa (na primeira vez) e inicializa o modelo. Chamadas repetidas reaproveitam o mesmo carregamento.
  carregarModelo(): Promise<void> {
    if (this.estado() === 'pronto') return Promise.resolve();
    this.carregamento ??= this.iniciarCarregamento().catch((erro: Error) => {
      this.carregamento = null;
      this.estado.set('erro');
      this.mensagemErro.set(erro.message);
      throw erro;
    });
    return this.carregamento;
  }

  private async iniciarCarregamento(): Promise<void> {
    this.estado.set('carregando');
    this.progresso.set(0);
    this.mensagemErro.set(null);
    this.worker = new Worker(new URL('./embeddings.worker', import.meta.url), { type: 'module' });
    this.worker.onmessage = (evento: MessageEvent<MensagemDoWorker>) => this.aoReceber(evento.data);
    this.worker.onerror = () => this.falharPendentes(new Error('O modelo de IA não pôde ser iniciado neste navegador.'));
    await this.enviar({ tipo: 'carregar', modelo: MODELO_EMBEDDINGS });
    this.progresso.set(100);
    this.estado.set('pronto');
  }

  private aoReceber(mensagem: MensagemDoWorker): void {
    if (mensagem.tipo === 'progresso') {
      this.progresso.set(mensagem.percentual);
      return;
    }
    const pendente = this.pendentes.get(mensagem.id);
    if (!pendente) return;
    this.pendentes.delete(mensagem.id);
    if (mensagem.tipo === 'erro') pendente.rejeitar(new Error(mensagem.mensagem));
    else pendente.resolver(mensagem);
  }

  private falharPendentes(erro: Error): void {
    for (const pendente of this.pendentes.values()) pendente.rejeitar(erro);
    this.pendentes.clear();
  }

  private enviar(corpo: DistributiveOmit<MensagemParaWorker, 'id'>): Promise<MensagemDoWorker> {
    return new Promise((resolver, rejeitar) => {
      const id = ++this.sequencia;
      this.pendentes.set(id, { resolver, rejeitar });
      this.worker!.postMessage({ ...corpo, id } as MensagemParaWorker);
    });
  }

  // Vetores (normalizados) dos textos, na mesma ordem. Usa o cache e só calcula o que faltar.
  async embutir(textos: string[], prefixo: PrefixoEmbedding): Promise<Float32Array[]> {
    const chaves = textos.map((texto) => `${MODELO_EMBEDDINGS}|${prefixo}${texto}`);
    const resultado: (Float32Array | undefined)[] = await this.lerCache(chaves);

    const faltantes = resultado.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
    if (faltantes.length > 0) {
      await this.carregarModelo();
      const resposta = await this.enviar({ tipo: 'embutir', textos: faltantes.map((i) => prefixo + textos[i]) });
      if (resposta.tipo !== 'vetores') throw new Error('Resposta inesperada do modelo.');
      faltantes.forEach((indice, k) => (resultado[indice] = resposta.vetores[k]));
      await this.gravarCache(faltantes.map((i) => [chaves[i], resultado[i]!] as [string, Float32Array]));
    }
    return resultado as Float32Array[];
  }

  // ---- cache em IndexedDB (opcional: se indisponível, apenas recalcula)

  private abrirBanco(): Promise<IDBDatabase | null> {
    this.bancoPromise ??= new Promise((resolver) => {
      try {
        const pedido = indexedDB.open(NOME_BANCO, 1);
        pedido.onupgradeneeded = () => pedido.result.createObjectStore(NOME_LOJA);
        pedido.onsuccess = () => resolver(pedido.result);
        pedido.onerror = () => resolver(null);
      } catch {
        resolver(null);
      }
    });
    return this.bancoPromise;
  }

  private async lerCache(chaves: string[]): Promise<(Float32Array | undefined)[]> {
    const banco = await this.abrirBanco();
    if (!banco) return chaves.map(() => undefined);
    return new Promise((resolver) => {
      try {
        const loja = banco.transaction(NOME_LOJA, 'readonly').objectStore(NOME_LOJA);
        const valores: (Float32Array | undefined)[] = chaves.map(() => undefined);
        let restantes = chaves.length;
        if (restantes === 0) return resolver(valores);
        chaves.forEach((chave, i) => {
          const pedido = loja.get(chave);
          pedido.onsuccess = () => {
            if (pedido.result instanceof Float32Array) valores[i] = pedido.result;
            if (--restantes === 0) resolver(valores);
          };
          pedido.onerror = () => {
            if (--restantes === 0) resolver(valores);
          };
        });
      } catch {
        resolver(chaves.map(() => undefined));
      }
    });
  }

  private async gravarCache(itens: [string, Float32Array][]): Promise<void> {
    const banco = await this.abrirBanco();
    if (!banco || itens.length === 0) return;
    try {
      const loja = banco.transaction(NOME_LOJA, 'readwrite').objectStore(NOME_LOJA);
      for (const [chave, vetor] of itens) loja.put(vetor, chave);
    } catch {
      // cache é só otimização
    }
  }
}

type DistributiveOmit<T, K extends keyof never> = T extends unknown ? Omit<T, K> : never;
