const { CATEGORIAS, TIPOS } = require('../config/categorias');

const DATA_ISO = /^\d{4}-\d{2}-\d{2}/;

/** Arredonda para centavos, evitando resíduos como 0.30000000000000004. */
function arredondar(valor) {
  return Math.round(valor * 100) / 100;
}

/**
 * Valida e normaliza os dados de uma movimentação recebidos no corpo da requisição.
 *
 * @param {object} corpo - req.body
 * @returns {{ valido: boolean, erros: string[], dados?: object }}
 */
function validarMovimentacao(corpo) {
  const erros = [];

  if (!corpo || typeof corpo !== 'object') {
    return { valido: false, erros: ['Corpo da requisição deve ser um objeto JSON.'] };
  }

  const descricao = typeof corpo.descricao === 'string' ? corpo.descricao.trim() : '';
  if (!descricao) {
    erros.push('Descrição é obrigatória.');
  } else if (descricao.length > 100) {
    erros.push('Descrição deve ter no máximo 100 caracteres.');
  }

  const valor = Number(corpo.valor);
  if (corpo.valor === undefined || corpo.valor === null || corpo.valor === '' || !Number.isFinite(valor)) {
    erros.push('Valor deve ser um número.');
  } else if (valor <= 0) {
    erros.push('Valor deve ser maior que zero (o tipo indica se é entrada ou saída).');
  }

  const tipo = corpo.tipo;
  if (!TIPOS.includes(tipo)) {
    erros.push(`Tipo deve ser um destes: ${TIPOS.join(', ')}.`);
  }

  const categoria = corpo.categoria;
  if (!categoria) {
    erros.push('Categoria é obrigatória.');
  } else if (TIPOS.includes(tipo) && !CATEGORIAS[tipo].includes(categoria)) {
    erros.push(`Categoria "${categoria}" não é válida para ${tipo}.`);
  }

  let data;
  if (typeof corpo.data !== 'string' || !DATA_ISO.test(corpo.data) || Number.isNaN(Date.parse(corpo.data))) {
    erros.push('Data deve estar no formato AAAA-MM-DD.');
  } else {
    data = new Date(corpo.data);
  }

  if (erros.length > 0) {
    return { valido: false, erros };
  }

  return {
    valido: true,
    erros: [],
    dados: { descricao, valor: arredondar(valor), tipo, categoria, data },
  };
}

module.exports = { validarMovimentacao, arredondar };
