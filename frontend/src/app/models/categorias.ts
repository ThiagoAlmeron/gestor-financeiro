import { TipoMovimentacao } from './movimentacao.model';

export interface Categoria {
  nome: string;
  tipo: TipoMovimentacao;
  cor: string;
}

/**
 * Categorias e suas cores. Os nomes precisam ser iguais aos de backend/src/config/categorias.js.
 * Receitas usam tons de verde/azul; despesas, cores quentes e distintas entre si.
 */
export const CATEGORIAS: Categoria[] = [
  { nome: 'Salário', tipo: 'receita', cor: '#2e7d32' },
  { nome: 'Freelance', tipo: 'receita', cor: '#00897b' },
  { nome: 'Investimentos', tipo: 'receita', cor: '#1565c0' },
  { nome: 'Outras receitas', tipo: 'receita', cor: '#7cb342' },
  { nome: 'Alimentação', tipo: 'despesa', cor: '#ef6c00' },
  { nome: 'Moradia', tipo: 'despesa', cor: '#6a1b9a' },
  { nome: 'Transporte', tipo: 'despesa', cor: '#0288d1' },
  { nome: 'Saúde', tipo: 'despesa', cor: '#c62828' },
  { nome: 'Educação', tipo: 'despesa', cor: '#f9a825' },
  { nome: 'Lazer', tipo: 'despesa', cor: '#d81b60' },
  { nome: 'Outras despesas', tipo: 'despesa', cor: '#757575' },
];

const COR_PADRAO = '#9e9e9e';

export function corDaCategoria(nome: string): string {
  return CATEGORIAS.find((c) => c.nome === nome)?.cor ?? COR_PADRAO;
}

/** Categorias de um tipo; sem tipo, devolve todas. */
export function categoriasDoTipo(tipo: TipoMovimentacao | ''): Categoria[] {
  return tipo ? CATEGORIAS.filter((c) => c.tipo === tipo) : CATEGORIAS;
}
