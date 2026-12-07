export interface UnidadeOrcamentaria {
  id: number;
  setorId: number;
  setorNome: string;
  // setorNome separado nas colunas Gerência e Setor do Plano de UA.
  gerencia: string;
  setor: string;
  tipo: string | null;
  insumoUau: string | null;
  obraUau: string | null;
  codigo: string;
  descricao: string;
  apropriacao: string | null;
  ativa: boolean;
  dataCriacao: string;
  dataAtualizacao: string;
}

export interface UnidadeOrcamentariaPayload {
  setorId: number;
  codigo: string;
  descricao: string;
  apropriacao: string | null;
  tipo: string | null;
  insumoUau: string | null;
  obraUau: string | null;
  ativa: boolean;
}

export const TIPOS_UA = ['INDIRETO', 'INSTITUCIONAL'] as const;

export interface UnidadeOrcamentariaFiltro {
  setorId?: number;
  codigo?: string;
  descricao?: string;
  apropriacao?: string;
  tipo?: string;
  uau?: string;
  ativa?: boolean;
}

// UA já usada em rateios de um fornecedor (sugestão ao escolher a UA).
export interface UnidadeOrcamentariaUsada {
  id: number;
  codigo: string;
  descricao: string;
  usos: number;
  ultimoUso: string;
}

// Descrição já lançada (item de BM, OC ou despesa avulsa) e a UA escolhida para ela.
export interface UnidadeOrcamentariaHistorico {
  unidadeOrcamentariaId: number;
  codigo: string;
  descricao: string;
  origem: string;
  fornecedorNome: string | null;
  usos: number;
  ultimoUso: string;
}
