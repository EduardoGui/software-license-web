/// <reference lib="webworker" />

// Worker que carrega o modelo de embeddings (Transformers.js) sob demanda e calcula vetores fora da thread da tela.
// O modelo é baixado uma vez e fica no cache do navegador (Cache API); nenhum texto sai do navegador.

import type { FeatureExtractionPipeline } from '@huggingface/transformers';

export type MensagemParaWorker =
  | { id: number; tipo: 'carregar'; modelo: string }
  | { id: number; tipo: 'embutir'; textos: string[] };

export type MensagemDoWorker =
  | { id: number; tipo: 'pronto' }
  | { id: number; tipo: 'vetores'; vetores: Float32Array[] }
  | { id: number; tipo: 'erro'; mensagem: string }
  | { tipo: 'progresso'; percentual: number };

let extrator: Promise<FeatureExtractionPipeline> | null = null;
const arquivos = new Map<string, { carregado: number; total: number }>();

function responder(mensagem: MensagemDoWorker, transferir: Transferable[] = []): void {
  postMessage(mensagem, transferir);
}

function carregarExtrator(modelo: string): Promise<FeatureExtractionPipeline> {
  extrator ??= (async () => {
    const { pipeline, env } = await import('@huggingface/transformers');
    env.allowLocalModels = false;
    env.useBrowserCache = true;
    const criado = await pipeline('feature-extraction', modelo, {
      dtype: 'q8',
      progress_callback: (info: { status: string; file?: string; loaded?: number; total?: number }) => {
        if (info.status !== 'progress' || !info.file || !info.total) return;
        arquivos.set(info.file, { carregado: info.loaded ?? 0, total: info.total });
        let carregado = 0;
        let total = 0;
        for (const arquivo of arquivos.values()) {
          carregado += arquivo.carregado;
          total += arquivo.total;
        }
        responder({ tipo: 'progresso', percentual: total > 0 ? Math.round((carregado / total) * 100) : 0 });
      },
    });
    return criado as unknown as FeatureExtractionPipeline;
  })().catch((erro) => {
    extrator = null; // permite tentar de novo
    throw erro;
  });
  return extrator;
}

addEventListener('message', async (evento: MessageEvent<MensagemParaWorker>) => {
  const mensagem = evento.data;
  try {
    if (mensagem.tipo === 'carregar') {
      await carregarExtrator(mensagem.modelo);
      responder({ id: mensagem.id, tipo: 'pronto' });
      return;
    }

    const modelo = await extrator;
    if (!modelo) throw new Error('Modelo ainda não carregado.');
    const vetores: Float32Array[] = [];
    const lote = 16;
    for (let i = 0; i < mensagem.textos.length; i += lote) {
      const saida = await modelo(mensagem.textos.slice(i, i + lote), { pooling: 'mean', normalize: true });
      const [quantidade, dimensao] = saida.dims;
      const dados = saida.data as Float32Array;
      for (let k = 0; k < quantidade; k++) {
        vetores.push(dados.slice(k * dimensao, (k + 1) * dimensao));
      }
    }
    responder({ id: mensagem.id, tipo: 'vetores', vetores }, vetores.map((v) => v.buffer));
  } catch (erro) {
    responder({ id: mensagem.id, tipo: 'erro', mensagem: erro instanceof Error ? erro.message : String(erro) });
  }
});
