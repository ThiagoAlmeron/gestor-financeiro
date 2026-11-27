const { validarMovimentacao, arredondar } = require('../validators/movimentacaoValidator');
const { CATEGORIAS, TIPOS } = require('../config/categorias');

const ID_MONGO = /^[a-f0-9]{24}$/i;

/**
 * Cria o controller de movimentações.
 * O model é recebido como parâmetro para que os testes usem um model falso (sem MongoDB).
 *
 * @param {import('mongoose').Model} Movimentacao
 */
function criarMovimentacaoController(Movimentacao) {
  /** GET /api/movimentacoes?tipo=&categoria= -> 200 com a lista (mais recentes primeiro) */
  async function listar(req, res) {
    const filtro = {};
    const { tipo, categoria } = req.query;

    if (tipo) {
      if (!TIPOS.includes(tipo)) {
        return res.status(400).json({ erro: `Tipo inválido: ${tipo}` });
      }
      filtro.tipo = tipo;
    }
    if (categoria) {
      filtro.categoria = categoria;
    }

    const movimentacoes = await Movimentacao.find(filtro).sort({ data: -1, createdAt: -1 });
    return res.status(200).json(movimentacoes);
  }

  /** GET /api/movimentacoes/:id -> 200, 400 (id inválido) ou 404 */
  async function buscarPorId(req, res) {
    const { id } = req.params;
    if (!ID_MONGO.test(id)) {
      return res.status(400).json({ erro: 'ID inválido.' });
    }

    const movimentacao = await Movimentacao.findById(id);
    if (!movimentacao) {
      return res.status(404).json({ erro: 'Movimentação não encontrada.' });
    }
    return res.status(200).json(movimentacao);
  }

  /** POST /api/movimentacoes -> 201 com a movimentação criada, ou 400 */
  async function criar(req, res) {
    const { valido, erros, dados } = validarMovimentacao(req.body);
    if (!valido) {
      return res.status(400).json({ erro: 'Dados inválidos.', detalhes: erros });
    }

    const criada = await Movimentacao.create(dados);
    return res.status(201).json(criada);
  }

  /** PUT /api/movimentacoes/:id -> 200 com a movimentação atualizada, 400 ou 404 */
  async function atualizar(req, res) {
    const { id } = req.params;
    if (!ID_MONGO.test(id)) {
      return res.status(400).json({ erro: 'ID inválido.' });
    }

    const { valido, erros, dados } = validarMovimentacao(req.body);
    if (!valido) {
      return res.status(400).json({ erro: 'Dados inválidos.', detalhes: erros });
    }

    const atualizada = await Movimentacao.findByIdAndUpdate(id, dados, { new: true, runValidators: true });
    if (!atualizada) {
      return res.status(404).json({ erro: 'Movimentação não encontrada.' });
    }
    return res.status(200).json(atualizada);
  }

  /** DELETE /api/movimentacoes/:id -> 204 sem corpo, 400 ou 404 */
  async function remover(req, res) {
    const { id } = req.params;
    if (!ID_MONGO.test(id)) {
      return res.status(400).json({ erro: 'ID inválido.' });
    }

    const removida = await Movimentacao.findByIdAndDelete(id);
    if (!removida) {
      return res.status(404).json({ erro: 'Movimentação não encontrada.' });
    }
    return res.status(204).send();
  }

  /**
   * GET /api/movimentacoes/resumo -> 200 com saldo, totais e totais por categoria.
   * Considera todas as movimentações (os filtros da lista não alteram o saldo).
   */
  async function resumo(req, res) {
    const movimentacoes = await Movimentacao.find({});

    let totalReceitas = 0;
    let totalDespesas = 0;
    const totaisPorCategoria = new Map();

    for (const m of movimentacoes) {
      if (m.tipo === 'receita') {
        totalReceitas += m.valor;
      } else {
        totalDespesas += m.valor;
      }
      const chave = `${m.tipo}|${m.categoria}`;
      totaisPorCategoria.set(chave, (totaisPorCategoria.get(chave) || 0) + m.valor);
    }

    const porCategoria = [...totaisPorCategoria.entries()]
      .map(([chave, total]) => {
        const [tipo, categoria] = chave.split('|');
        return { tipo, categoria, total: arredondar(total) };
      })
      .sort((a, b) => b.total - a.total);

    return res.status(200).json({
      totalReceitas: arredondar(totalReceitas),
      totalDespesas: arredondar(totalDespesas),
      saldo: arredondar(totalReceitas - totalDespesas),
      quantidade: movimentacoes.length,
      porCategoria,
    });
  }

  /** GET /api/categorias -> 200 com as categorias por tipo */
  function listarCategorias(req, res) {
    return res.status(200).json(CATEGORIAS);
  }

  return { listar, buscarPorId, criar, atualizar, remover, resumo, listarCategorias };
}

module.exports = { criarMovimentacaoController };
