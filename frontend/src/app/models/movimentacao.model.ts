export type TipoMovimentacao = 'receita' | 'despesa';

/** Movimentação como devolvida pela API. A data vem em ISO (ex.: 2026-11-27T00:00:00.000Z). */
export interface Movimentacao {
  _id: string;
  descricao: string;
  valor: number;
  tipo: TipoMovimentacao;
  categoria: string;
  data: string;
  createdAt?: string;
  updatedAt?: string;
}

/** Dados enviados no POST/PUT. A data vai no formato AAAA-MM-DD. */
export type NovaMovimentacao = Pick<Movimentacao, 'descricao' | 'valor' | 'tipo' | 'categoria' | 'data'>;

export interface TotalCategoria {
  tipo: TipoMovimentacao;
  categoria: string;
  total: number;
}

export interface Resumo {
  totalReceitas: number;
  totalDespesas: number;
  saldo: number;
  quantidade: number;
  porCategoria: TotalCategoria[];
}

export interface Filtros {
  tipo: TipoMovimentacao | '';
  categoria: string;
}
