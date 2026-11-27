const express = require('express');
const { capturarErrosAsync } = require('../middlewares/erros');

/**
 * Rotas REST de movimentações.
 * Obs.: /resumo vem antes de /:id para não ser interpretado como um ID.
 */
function criarMovimentacaoRoutes(controller) {
  const router = express.Router();

  router.get('/resumo', capturarErrosAsync(controller.resumo));
  router.get('/', capturarErrosAsync(controller.listar));
  router.get('/:id', capturarErrosAsync(controller.buscarPorId));
  router.post('/', capturarErrosAsync(controller.criar));
  router.put('/:id', capturarErrosAsync(controller.atualizar));
  router.delete('/:id', capturarErrosAsync(controller.remover));

  return router;
}

module.exports = { criarMovimentacaoRoutes };
