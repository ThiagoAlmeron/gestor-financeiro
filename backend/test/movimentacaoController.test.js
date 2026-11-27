const { test, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { criarMovimentacaoController } = require('../src/controllers/movimentacaoController');
const { criarModelFalso, criarRespostaFalsa } = require('./apoio');

let model;
let controller;

beforeEach(() => {
  model = criarModelFalso([
    { descricao: 'Salário', valor: 3000, tipo: 'receita', categoria: 'Salário', data: new Date('2026-11-05') },
    { descricao: 'Aluguel', valor: 1200, tipo: 'despesa', categoria: 'Moradia', data: new Date('2026-11-06') },
    { descricao: 'Mercado', valor: 300.1, tipo: 'despesa', categoria: 'Alimentação', data: new Date('2026-11-10') },
    { descricao: 'Lanche', valor: 0.2, tipo: 'despesa', categoria: 'Alimentação', data: new Date('2026-11-11') },
  ]);
  controller = criarMovimentacaoController(model);
});

const novaValida = { descricao: 'Cinema', valor: 40, tipo: 'despesa', categoria: 'Lazer', data: '2026-11-20' };

test('GET lista todas as movimentações, mais recentes primeiro (200)', async () => {
  const res = criarRespostaFalsa();
  await controller.listar({ query: {} }, res);
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.corpo.map((m) => m.descricao), ['Lanche', 'Mercado', 'Aluguel', 'Salário']);
});

test('GET filtra por tipo e por categoria', async () => {
  const res = criarRespostaFalsa();
  await controller.listar({ query: { tipo: 'despesa', categoria: 'Alimentação' } }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.corpo.length, 2);
});

test('GET com tipo inválido responde 400', async () => {
  const res = criarRespostaFalsa();
  await controller.listar({ query: { tipo: 'xyz' } }, res);
  assert.equal(res.statusCode, 400);
});

test('GET /:id encontra (200), não encontra (404) e rejeita id malformado (400)', async () => {
  const id = model.registros[0]._id;
  const ok = criarRespostaFalsa();
  await controller.buscarPorId({ params: { id } }, ok);
  assert.equal(ok.statusCode, 200);

  const inexistente = criarRespostaFalsa();
  await controller.buscarPorId({ params: { id: 'f'.repeat(24) } }, inexistente);
  assert.equal(inexistente.statusCode, 404);

  const malformado = criarRespostaFalsa();
  await controller.buscarPorId({ params: { id: '123' } }, malformado);
  assert.equal(malformado.statusCode, 400);
});

test('POST cria movimentação válida (201)', async () => {
  const res = criarRespostaFalsa();
  await controller.criar({ body: novaValida }, res);
  assert.equal(res.statusCode, 201);
  assert.equal(res.corpo.descricao, 'Cinema');
  assert.ok(res.corpo._id);
  assert.equal(model.registros.length, 5);
});

test('POST com dados inválidos responde 400 com detalhes e não grava', async () => {
  const res = criarRespostaFalsa();
  await controller.criar({ body: { ...novaValida, valor: -5 } }, res);
  assert.equal(res.statusCode, 400);
  assert.ok(Array.isArray(res.corpo.detalhes));
  assert.equal(model.registros.length, 4);
});

test('PUT atualiza (200) e responde 404 para id inexistente', async () => {
  const id = model.registros[1]._id;
  const res = criarRespostaFalsa();
  await controller.atualizar({ params: { id }, body: { ...novaValida, descricao: 'Aluguel novo', categoria: 'Moradia', valor: 1300 } }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.corpo.valor, 1300);

  const inexistente = criarRespostaFalsa();
  await controller.atualizar({ params: { id: 'f'.repeat(24) }, body: novaValida }, inexistente);
  assert.equal(inexistente.statusCode, 404);
});

test('PUT com dados inválidos responde 400 e não altera', async () => {
  const id = model.registros[1]._id;
  const res = criarRespostaFalsa();
  await controller.atualizar({ params: { id }, body: { ...novaValida, tipo: 'receita' } }, res);
  assert.equal(res.statusCode, 400);
  assert.equal(model.registros[1].descricao, 'Aluguel');
});

test('DELETE remove (204 sem corpo) e responde 404 na segunda vez', async () => {
  const id = model.registros[0]._id;
  const res = criarRespostaFalsa();
  await controller.remover({ params: { id } }, res);
  assert.equal(res.statusCode, 204);
  assert.equal(res.corpo, undefined);
  assert.equal(model.registros.length, 3);

  const denovo = criarRespostaFalsa();
  await controller.remover({ params: { id } }, denovo);
  assert.equal(denovo.statusCode, 404);
});

test('resumo calcula saldo, totais e totais por categoria com centavos corretos', async () => {
  const res = criarRespostaFalsa();
  await controller.resumo({}, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.corpo.totalReceitas, 3000);
  assert.equal(res.corpo.totalDespesas, 1500.3); // 1200 + 300.1 + 0.2 sem resíduo de ponto flutuante
  assert.equal(res.corpo.saldo, 1499.7);
  assert.equal(res.corpo.quantidade, 4);
  const alimentacao = res.corpo.porCategoria.find((c) => c.categoria === 'Alimentação');
  assert.deepEqual(alimentacao, { tipo: 'despesa', categoria: 'Alimentação', total: 300.3 });
});

test('resumo com banco vazio devolve zeros', async () => {
  controller = criarMovimentacaoController(criarModelFalso());
  const res = criarRespostaFalsa();
  await controller.resumo({}, res);
  assert.deepEqual(res.corpo, { totalReceitas: 0, totalDespesas: 0, saldo: 0, quantidade: 0, porCategoria: [] });
});
