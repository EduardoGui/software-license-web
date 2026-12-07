import {
  VetorTf,
  calcularIdf,
  cosenoDenso,
  cosenoEsparso,
  montarVetor,
  tokenizar,
} from '../../../shared/busca-semantica/texto';

// Ranking de UAs para uma descrição livre. Combina três sinais, do mais ao menos confiável:
//  1. Histórico: lançamentos já feitos (BM, OC, despesa) com descrição parecida apontam para a UA que foi escolhida.
//  2. Texto da UA: setor + descrição + apropriação comparados com o que o usuário escreveu (útil para UAs sem histórico).
//  3. Embeddings (IA): cada comparação mistura similaridade textual (tf-idf) e semântica (cosseno dos vetores).
// Sem vetores (modelo não carregou) o ranking continua funcionando só com o sinal textual.

export interface UaParaBusca {
  id: number;
  codigo: string;
  descricao: string;
  setorNome: string;
  apropriacao: string | null;
  // Insumo P (UAU): um por linha, ex.: "P7172 (locação notebooks/celulares)". A descrição entre parênteses entra no texto
  // da UA; o código sozinho não diz nada ao modelo.
  insumoUau?: string | null;
  // Demais colunas do Plano de UA, só para exibir no resultado (não entram no cálculo).
  gerencia?: string;
  setor?: string;
  tipo?: string | null;
  obraUau?: string | null;
}

export interface HistoricoParaBusca {
  unidadeOrcamentariaId: number;
  descricao: string;
  usos: number;
}

export interface VetoresBusca {
  consulta: ArrayLike<number>;
  // Mesma ordem de UaParaBusca[] e HistoricoParaBusca[] usados para montar o índice.
  uas: ArrayLike<number>[];
  historico: ArrayLike<number>[];
  // Vetores dos trechos de cada UA (mesma ordem de fragmentosDaUa). Opcional: melhora UAs cuja apropriação cita
  // vários assuntos numa frase longa (o texto inteiro dilui cada assunto).
  fragmentosUa?: ArrayLike<number>[][];
}

export interface ParametrosBusca {
  // Peso do sinal textual (tf-idf) dentro de cada comparação; o resto é semântico.
  pesoTextual: number;
  // Cosseno semântico (e5-small) que vira 0 e 1 na escala da pontuação.
  semanticoMin: number;
  semanticoMax: number;
  // O texto da UA vale menos que um lançamento real parecido.
  pesoTextoUa: number;
  // Temperatura do softmax que converte pontuação em probabilidade estimada (calibrada no gabarito).
  temperatura: number;
  // Abaixo disso o melhor resultado não é considerado relevante.
  pontuacaoMinima: number;
}

// Calibrados em 2026-12-07 com 129 lançamentos reais (descrição → UA), modelo multilingual-e5-small, avaliação
// "deixa um de fora": a UA correta ficou na 1ª posição em ~58% dos casos, até a 3ª em ~71% e até a 5ª em ~80%
// (texto da UA com apropriação e insumos do UAU pesa mais que o histórico: melhora consultas curtas e genéricas).
// Quando o sistema estima 70% ou mais para a 1ª opção, o acerto real foi de 82%. Se trocar o modelo, recalibrar
// (os cossenos mudam de escala).
export const PARAMETROS_PADRAO: ParametrosBusca = {
  pesoTextual: 0.5,
  semanticoMin: 0.8,
  semanticoMax: 1,
  pesoTextoUa: 1.2,
  temperatura: 0.07,
  pontuacaoMinima: 0.25,
};

export interface MotivoResultado {
  tipo: 'historico' | 'texto-ua';
  // Para 'historico': descrição do lançamento parecido e quantas vezes foi lançado com esta UA.
  descricaoParecida?: string;
  usos?: number;
  // Para 'texto-ua': trecho da UA que mais se parece com o texto digitado e de onde ele veio.
  trecho?: string;
  origemTrecho?: 'apropriacao' | 'insumo';
}

export interface ResultadoBuscaUa {
  ua: UaParaBusca;
  pontuacao: number;
  // Probabilidade estimada (0 a 1) de ser a UA correta, calibrada no histórico real.
  probabilidade: number;
  motivo: MotivoResultado;
}

// Descrições dos insumos do UAU ("P7172 (locação notebooks/celulares)" -> "locação notebooks/celulares").
// Insumo só com o código (sem parênteses) não ajuda a busca e é ignorado.
export function descricoesInsumo(insumoUau: string | null | undefined): string[] {
  return (insumoUau ?? '')
    .split(/\r?\n/)
    .map((linha) => /\(([^)]+)\)/.exec(linha)?.[1]?.trim() ?? '')
    .filter((descricao) => descricao.length >= 3);
}

export function textoDaUa(ua: UaParaBusca): string {
  const insumos = descricoesInsumo(ua.insumoUau);
  const sufixo = insumos.length > 0 ? ` Insumos: ${insumos.join('; ')}.` : '';
  return `${ua.setorNome} — ${ua.descricao}: ${ua.apropriacao ?? ''}${sufixo}`;
}

export interface TrechoUa {
  texto: string;
  origem: 'apropriacao' | 'insumo';
}

// Cada item da apropriação (separados por vírgula, ponto e vírgula, ponto ou "e") e cada insumo do UAU.
export function trechosDaUa(ua: UaParaBusca): TrechoUa[] {
  const itens = (ua.apropriacao ?? '')
    .split(/[,;.]| e /)
    .map((parte) => parte.trim())
    .filter((parte) => parte.length >= 4);
  return [
    ...itens.map((texto) => ({ texto, origem: 'apropriacao' as const })),
    ...descricoesInsumo(ua.insumoUau).map((texto) => ({ texto, origem: 'insumo' as const })),
  ];
}

// Trechos curtos da UA para comparação semântica: a descrição seguida de cada trecho.
export function fragmentosDaUa(ua: UaParaBusca): string[] {
  return trechosDaUa(ua).map((trecho) => `${ua.descricao}: ${trecho.texto}`);
}

export interface IndiceBuscaUa {
  uas: UaParaBusca[];
  historico: HistoricoParaBusca[];
  indicePorUa: Map<number, number>;
  idfUa: (termo: string) => number;
  vetoresUa: VetorTf[];
  idfHistorico: (termo: string) => number;
  vetoresHistorico: VetorTf[];
}

export function criarIndiceBuscaUa(uas: UaParaBusca[], historico: HistoricoParaBusca[]): IndiceBuscaUa {
  const tokensUa = uas.map((ua) => tokenizar(textoDaUa(ua)));
  const idfUa = calcularIdf(tokensUa);
  const tokensHistorico = historico.map((h) => tokenizar(h.descricao));
  const idfHistorico = calcularIdf(tokensHistorico);
  return {
    uas,
    historico,
    indicePorUa: new Map(uas.map((ua, i) => [ua.id, i])),
    idfUa,
    vetoresUa: tokensUa.map((t) => montarVetor(t, idfUa)),
    idfHistorico,
    vetoresHistorico: tokensHistorico.map((t) => montarVetor(t, idfHistorico)),
  };
}

function limitar(valor: number): number {
  return Math.min(1, Math.max(0, valor));
}

function pontuarComparacao(
  textual: number,
  semantico: number | null,
  parametros: ParametrosBusca,
): number {
  if (semantico === null) return textual;
  const semanticoNormalizado = limitar(
    (semantico - parametros.semanticoMin) / (parametros.semanticoMax - parametros.semanticoMin),
  );
  return parametros.pesoTextual * textual + (1 - parametros.pesoTextual) * semanticoNormalizado;
}

// Retorna todas as UAs do índice ordenadas da mais para a menos provável.
export function buscarUas(
  indice: IndiceBuscaUa,
  consulta: string,
  vetores: VetoresBusca | null,
  parametros: ParametrosBusca = PARAMETROS_PADRAO,
  // Ignora lançamentos do histórico com a mesma descrição (usado na avaliação "deixa um de fora").
  ignorarHistorico?: (h: HistoricoParaBusca) => boolean,
): ResultadoBuscaUa[] {
  const tokensConsulta = tokenizar(consulta);
  const consultaUa = montarVetor(tokensConsulta, indice.idfUa);
  const consultaHistorico = montarVetor(tokensConsulta, indice.idfHistorico);

  const pontuacoes = indice.uas.map(() => 0);
  const motivos: MotivoResultado[] = indice.uas.map(() => ({ tipo: 'texto-ua' }));

  indice.historico.forEach((h, k) => {
    if (ignorarHistorico?.(h)) return;
    const j = indice.indicePorUa.get(h.unidadeOrcamentariaId);
    if (j === undefined) return;
    const textual = cosenoEsparso(consultaHistorico, indice.vetoresHistorico[k]);
    const semantico = vetores ? cosenoDenso(vetores.consulta, vetores.historico[k]) : null;
    const pontuacao = pontuarComparacao(textual, semantico, parametros);
    if (pontuacao > pontuacoes[j]) {
      pontuacoes[j] = pontuacao;
      motivos[j] = { tipo: 'historico', descricaoParecida: h.descricao, usos: h.usos };
    }
  });

  indice.uas.forEach((_, j) => {
    const textual = cosenoEsparso(consultaUa, indice.vetoresUa[j]);
    let semantico = vetores ? cosenoDenso(vetores.consulta, vetores.uas[j]) : null;
    let melhorTrecho = -1;
    if (vetores?.fragmentosUa) {
      (vetores.fragmentosUa[j] ?? []).forEach((fragmento, k) => {
        const similaridade = cosenoDenso(vetores.consulta, fragmento);
        if (similaridade > (semantico ?? 0)) {
          semantico = similaridade;
          melhorTrecho = k;
        }
      });
    }
    const pontuacao = parametros.pesoTextoUa * pontuarComparacao(textual, semantico, parametros);
    if (pontuacao > pontuacoes[j]) {
      pontuacoes[j] = pontuacao;
      const trecho = melhorTrecho >= 0 ? trechosDaUa(indice.uas[j])[melhorTrecho] : undefined;
      motivos[j] = { tipo: 'texto-ua', trecho: trecho?.texto, origemTrecho: trecho?.origem };
    }
  });

  const maior = Math.max(...pontuacoes);
  const pesos = pontuacoes.map((p) => Math.exp((p - maior) / parametros.temperatura));
  const somaPesos = pesos.reduce((s, x) => s + x, 0);

  return indice.uas
    .map((ua, j) => ({ ua, pontuacao: pontuacoes[j], probabilidade: pesos[j] / somaPesos, motivo: motivos[j] }))
    .sort((a, b) => b.pontuacao - a.pontuacao || a.ua.codigo.localeCompare(b.ua.codigo));
}

// Há resultado relevante? (evita sugerir UA "no chute" quando nada se parece com o texto).
export function temResultadoRelevante(resultados: ResultadoBuscaUa[], parametros: ParametrosBusca = PARAMETROS_PADRAO): boolean {
  return resultados.length > 0 && resultados[0].pontuacao >= parametros.pontuacaoMinima;
}

// Abaixo disso a 1ª opção é incerta (no gabarito, com menos de 35% estimados ela acertou cerca de 3 vezes em 10):
// a tela avisa para conferir as demais opções ou descrever melhor.
export const LIMITE_CONFIANCA_BAIXA = 0.35;

export function confiancaBaixa(resultados: ResultadoBuscaUa[]): boolean {
  return resultados.length > 0 && resultados[0].probabilidade < LIMITE_CONFIANCA_BAIXA;
}
