/**
 * O Express 4 não captura erros de funções async sozinho.
 * Este wrapper repassa qualquer erro para o middleware de erros (tratarErros).
 */
function capturarErrosAsync(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}

/** Rota inexistente -> 404 em JSON. */
function rotaNaoEncontrada(req, res) {
  res.status(404).json({ erro: `Rota não encontrada: ${req.method} ${req.originalUrl}` });
}

/** Middleware final de erros: sempre responde em JSON, sem expor detalhes internos. */
// eslint-disable-next-line no-unused-vars
function tratarErros(err, req, res, next) {
  // JSON malformado no corpo da requisição
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ erro: 'JSON inválido no corpo da requisição.' });
  }
  // Erros de validação do Mongoose (segunda barreira, além do validator)
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      erro: 'Dados inválidos.',
      detalhes: Object.values(err.errors).map((e) => e.message),
    });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ erro: 'ID inválido.' });
  }

  console.error('[erro interno]', err);
  return res.status(500).json({ erro: 'Erro interno do servidor.' });
}

module.exports = { capturarErrosAsync, rotaNaoEncontrada, tratarErros };
