const express = require('express');
const cors = require('cors');

const Movimentacao = require('./models/Movimentacao');
const { criarMovimentacaoController } = require('./controllers/movimentacaoController');
const { criarMovimentacaoRoutes } = require('./routes/movimentacaoRoutes');
const { rotaNaoEncontrada, tratarErros } = require('./middlewares/erros');

/** Monta a aplicação Express (sem iniciar o servidor). */
function criarApp() {
  const app = express();

  app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:4200' }));
  app.use(express.json());

  const controller = criarMovimentacaoController(Movimentacao);

  app.get('/api/saude', (req, res) => res.status(200).json({ status: 'ok' }));
  app.get('/api/categorias', controller.listarCategorias);
  app.use('/api/movimentacoes', criarMovimentacaoRoutes(controller));

  app.use(rotaNaoEncontrada);
  app.use(tratarErros);

  return app;
}

module.exports = { criarApp };
