export interface EspelhoLocacaoFiltro {
  ano: number;
  mes: number;
  fornecedorNome?: string;
  numeroBm?: string;
  dataEmissao?: string;
  metodo?: 'MesComercial30' | 'DiasCorridos';
}

export interface EspelhoLocacaoLinha {
  item: number;
  equipamentoId: number;
  descricao: string;
  equipamento: string;
  responsavel: string;
  responsavelNome: string | null;
  semUsuario: boolean;
  patrimonio: string | null;
  unidade: string;
  mobilizacao: string | null;
  desmobilizacao: string | null;
  inicio: string;
  fim: string;
  quantidade: number;
  valorMensal: number;
  valorUnitario: number;
  total: number;
}

export interface EspelhoLocacaoGrupo {
  titulo: string;
  linhas: EspelhoLocacaoLinha[];
  subtotal: number;
}

export interface EspelhoLocacaoAvulso {
  item: number;
  id: number;
  data: string;
  descricao: string;
  valor: number;
}

export interface EspelhoLocacaoBackup {
  item: number;
  equipamentoId: number;
  descricao: string;
  patrimonio: string | null;
  inicio: string;
  fim: string;
  emAberto: boolean;
}

export interface EspelhoLocacao {
  ano: number;
  mes: number;
  subcontratado: string;
  numeroBm: string | null;
  dataEmissao: string;
  periodoInicio: string;
  periodoFim: string;
  metodo: string;
  diasBase: number;
  grupos: EspelhoLocacaoGrupo[];
  avulsos: EspelhoLocacaoAvulso[];
  totalAvulsos: number;
  totalBruto: number;
  backups: EspelhoLocacaoBackup[];
  avisos: string[];
}

export interface GrupoLocacao {
  id: number;
  titulo: string;
  descricaoLinha: string;
  ordem: number;
  quantidadeEquipamentos: number;
}

export interface GrupoLocacaoPayload {
  titulo: string;
  descricaoLinha: string;
  ordem: number;
}

export interface LocacaoLancamentoAvulso {
  id: number;
  fornecedorNome: string;
  data: string;
  descricao: string;
  valor: number;
}

export interface LocacaoLancamentoAvulsoPayload {
  fornecedorNome: string;
  data: string;
  descricao: string;
  valor: number;
}
