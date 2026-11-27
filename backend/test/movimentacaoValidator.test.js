const { test } = require('node:test');
const assert = require('node:assert/strict');
const { validarMovimentacao } = require('../src/validators/movimentacaoValidator');

const valida = {
  descricao: '  Supermercado  ',
  valor: '150.555',
  tipo: 'despesa',
  categoria: 'Alimentação',
  data: '2026-11-20',
};

test('aceita movimentação válida e normaliza descrição e valor', () => {
  const r = validarMovimentacao(valida);
  assert.equal(r.valido, true);
  assert.equal(r.dados.descricao, 'Supermercado');
  assert.equal(r.dados.valor, 150.56);
  assert.equal(r.dados.data.toISOString().slice(0, 10), '2026-11-20');
});

test('rejeita valor zero, negativo ou não numérico', () => {
  for (const valor of [0, -10, 'abc', '', null, undefined]) {
    const r = validarMovimentacao({ ...valida, valor });
    assert.equal(r.valido, false, `valor ${valor} deveria ser rejeitado`);
  }
});

test('rejeita tipo desconhecido', () => {
  const r = validarMovimentacao({ ...valida, tipo: 'transferencia' });
  assert.equal(r.valido, false);
  assert.match(r.erros.join(' '), /Tipo deve ser/);
});

test('rejeita categoria que não pertence ao tipo', () => {
  const r = validarMovimentacao({ ...valida, tipo: 'receita', categoria: 'Alimentação' });
  assert.equal(r.valido, false);
  assert.match(r.erros.join(' '), /não é válida para receita/);
});

test('rejeita descrição vazia e data inválida, listando todos os erros', () => {
  const r = validarMovimentacao({ ...valida, descricao: '   ', data: '20/11/2026' });
  assert.equal(r.valido, false);
  assert.equal(r.erros.length, 2);
});

test('rejeita corpo ausente', () => {
  assert.equal(validarMovimentacao(undefined).valido, false);
});
