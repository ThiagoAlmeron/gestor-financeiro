/**
 * Categorias aceitas pela API, separadas por tipo de movimentação.
 * O frontend usa a mesma lista (com as cores) em src/app/models/categorias.ts.
 */
const CATEGORIAS = {
  receita: ['Salário', 'Freelance', 'Investimentos', 'Outras receitas'],
  despesa: ['Alimentação', 'Moradia', 'Transporte', 'Saúde', 'Educação', 'Lazer', 'Outras despesas'],
};

const TIPOS = Object.keys(CATEGORIAS);

const TODAS_CATEGORIAS = [...CATEGORIAS.receita, ...CATEGORIAS.despesa];

module.exports = { CATEGORIAS, TIPOS, TODAS_CATEGORIAS };
