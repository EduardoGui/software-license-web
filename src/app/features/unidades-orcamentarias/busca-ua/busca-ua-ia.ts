import { Component, computed, inject, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { firstValueFrom, forkJoin } from 'rxjs';

import { EmbeddingsService } from '../../../shared/busca-semantica/embeddings.service';
import { UnidadeOrcamentariaService } from '../unidade-orcamentaria.service';
import {
  IndiceBuscaUa,
  ResultadoBuscaUa,
  VetoresBusca,
  buscarUas,
  confiancaBaixa,
  criarIndiceBuscaUa,
  fragmentosDaUa,
  temResultadoRelevante,
  textoDaUa,
} from './ranking-ua';

const QUANTIDADE_RESULTADOS = 5;

// Busca inteligente de UA: o usuário descreve a despesa/atividade e recebe as UAs mais prováveis, em ordem,
// com a probabilidade estimada. Os dados (UAs + histórico de lançamentos) vêm da API; o cálculo roda no navegador.
@Component({
  selector: 'app-busca-ua-ia',
  imports: [FormsModule, RouterLink],
  templateUrl: './busca-ua-ia.html',
  styleUrl: './busca-ua-ia.scss',
})
export class BuscaUaIa {
  private readonly unidadeOrcamentariaService = inject(UnidadeOrcamentariaService);
  protected readonly embeddings = inject(EmbeddingsService);

  // Emite o id da UA escolhida pelo usuário (a tela de lista destaca a linha).
  readonly selecionada = output<number>();

  protected consulta = '';
  protected readonly buscando = signal(false);
  protected readonly etapa = signal('');
  protected readonly erro = signal<string | null>(null);
  protected readonly avisoSemIa = signal(false);
  protected readonly resultados = signal<ResultadoBuscaUa[] | null>(null);
  protected readonly relevante = signal(true);
  protected readonly incerta = signal(false);
  protected readonly escolhida = signal<number | null>(null);

  protected readonly modeloBaixando = computed(() => this.embeddings.estado() === 'carregando');

  private indice: IndiceBuscaUa | null = null;
  private vetoresFixos: { uas: Float32Array[]; historico: Float32Array[]; fragmentosUa: Float32Array[][] } | null = null;

  protected async buscar(): Promise<void> {
    const texto = this.consulta.trim();
    if (texto.length < 3 || this.buscando()) return;

    this.buscando.set(true);
    this.erro.set(null);
    this.avisoSemIa.set(false);
    this.escolhida.set(null);

    try {
      this.etapa.set('Carregando UAs e histórico de lançamentos...');
      const indice = await this.obterIndice();

      let vetores: VetoresBusca | null = null;
      try {
        this.etapa.set(
          this.embeddings.estado() === 'pronto'
            ? 'Analisando...'
            : 'Preparando o modelo de IA (na primeira vez baixa ~113 MB e fica guardado neste navegador)...',
        );
        vetores = await this.calcularVetores(indice, texto);
      } catch {
        // Sem o modelo (rede, navegador sem suporte) a busca continua só com o texto.
        this.avisoSemIa.set(true);
      }

      const todos = buscarUas(indice, texto, vetores);
      this.relevante.set(temResultadoRelevante(todos));
      this.incerta.set(confiancaBaixa(todos));
      this.resultados.set(todos.slice(0, QUANTIDADE_RESULTADOS));
    } catch {
      this.erro.set('Não foi possível carregar as UAs ou o histórico. Verifique se a API está em execução.');
    } finally {
      this.buscando.set(false);
      this.etapa.set('');
    }
  }

  private async obterIndice(): Promise<IndiceBuscaUa> {
    if (this.indice) return this.indice;
    const { uas, historico } = await firstValueFrom(
      forkJoin({
        uas: this.unidadeOrcamentariaService.listar({ ativa: true }),
        historico: this.unidadeOrcamentariaService.historicoDescricoes(),
      }),
    );
    this.indice = criarIndiceBuscaUa(
      uas.map((ua) => ({
        id: ua.id,
        codigo: ua.codigo,
        descricao: ua.descricao,
        setorNome: ua.setorNome,
        apropriacao: ua.apropriacao,
        gerencia: ua.gerencia,
        setor: ua.setor,
        tipo: ua.tipo,
        insumoUau: ua.insumoUau,
        obraUau: ua.obraUau,
      })),
      historico.map((h) => ({ unidadeOrcamentariaId: h.unidadeOrcamentariaId, descricao: h.descricao, usos: h.usos })),
    );
    return this.indice;
  }

  // Vetores das UAs e do histórico são calculados uma vez (e ficam no cache do navegador); só a consulta é nova.
  private async calcularVetores(indice: IndiceBuscaUa, texto: string): Promise<VetoresBusca> {
    if (!this.vetoresFixos) {
      const fragmentos = indice.uas.map(fragmentosDaUa);
      const [uas, historico, planos] = await Promise.all([
        this.embeddings.embutir(indice.uas.map(textoDaUa), 'passage: '),
        this.embeddings.embutir(indice.historico.map((h) => h.descricao), 'query: '),
        this.embeddings.embutir(fragmentos.flat(), 'passage: '),
      ]);
      let inicio = 0;
      const fragmentosUa = fragmentos.map((lista) => {
        const vetores = planos.slice(inicio, inicio + lista.length);
        inicio += lista.length;
        return vetores;
      });
      this.vetoresFixos = { uas, historico, fragmentosUa };
    }
    const [consulta] = await this.embeddings.embutir([texto], 'query: ');
    return { consulta, ...this.vetoresFixos };
  }

  protected percentual(resultado: ResultadoBuscaUa): number {
    return Math.max(1, Math.round(resultado.probabilidade * 100));
  }

  protected escolher(resultado: ResultadoBuscaUa): void {
    this.escolhida.set(resultado.ua.id);
    this.selecionada.emit(resultado.ua.id);
  }

  protected limpar(): void {
    this.consulta = '';
    this.resultados.set(null);
    this.escolhida.set(null);
    this.erro.set(null);
    this.avisoSemIa.set(false);
    this.incerta.set(false);
  }
}
