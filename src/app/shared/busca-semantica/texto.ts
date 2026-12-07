// Utilidades de texto para busca (sem IA): normalização, tokens com "radical" simples e tf-idf.
// Funções puras e reutilizáveis por qualquer módulo que precise de busca por similaridade.

const STOPWORDS = new Set(
  'de da do das dos e a o as os em para por com sem um uma no na nos nas ao aos ou que se mais ate'.split(' '),
);

export function normalizar(valor: string | null | undefined): string {
  return (valor ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

// Quebra em palavras úteis e reduz cada uma aos 5 primeiros caracteres (radical simples que aproxima
// "locação"/"locar", "veículo"/"veículos"). Descarta stopwords e tokens curtos.
export function tokenizar(valor: string | null | undefined): string[] {
  return normalizar(valor)
    .split(/[^a-z0-9]+/)
    .filter((palavra) => palavra.length > 2 && !STOPWORDS.has(palavra))
    .map((palavra) => palavra.slice(0, 5));
}

export type VetorTf = Map<string, number>;

// Calcula o idf de cada termo sobre um conjunto de documentos já tokenizados.
export function calcularIdf(documentos: string[][]): (termo: string) => number {
  const frequencia = new Map<string, number>();
  for (const doc of documentos) {
    for (const termo of new Set(doc)) {
      frequencia.set(termo, (frequencia.get(termo) ?? 0) + 1);
    }
  }
  const total = documentos.length;
  return (termo) => Math.log((total + 1) / ((frequencia.get(termo) ?? 0) + 0.5));
}

export function montarVetor(tokens: string[], idf: (termo: string) => number): VetorTf {
  const vetor: VetorTf = new Map();
  for (const termo of tokens) {
    vetor.set(termo, (vetor.get(termo) ?? 0) + idf(termo));
  }
  return vetor;
}

export function cosenoEsparso(a: VetorTf, b: VetorTf): number {
  let produto = 0;
  let normaA = 0;
  let normaB = 0;
  for (const [termo, valor] of a) {
    normaA += valor * valor;
    const outro = b.get(termo);
    if (outro !== undefined) produto += valor * outro;
  }
  for (const valor of b.values()) normaB += valor * valor;
  return normaA > 0 && normaB > 0 ? produto / Math.sqrt(normaA * normaB) : 0;
}

// Vetores de embedding já vêm normalizados (norma 1): o cosseno é o produto interno.
export function cosenoDenso(a: ArrayLike<number>, b: ArrayLike<number>): number {
  let soma = 0;
  const tamanho = Math.min(a.length, b.length);
  for (let i = 0; i < tamanho; i++) soma += a[i] * b[i];
  return soma;
}
