const mongoose = require('mongoose');
const { TIPOS, TODAS_CATEGORIAS } = require('../config/categorias');

/**
 * Uma movimentação financeira: receita (entrada) ou despesa (saída).
 * O valor é sempre positivo; o campo "tipo" define o sinal no cálculo do saldo.
 */
const movimentacaoSchema = new mongoose.Schema(
  {
    descricao: { type: String, required: true, trim: true, maxlength: 100 },
    valor: { type: Number, required: true, min: 0.01 },
    tipo: { type: String, required: true, enum: TIPOS },
    categoria: { type: String, required: true, enum: TODAS_CATEGORIAS },
    data: { type: Date, required: true },
  },
  {
    timestamps: true, // cria createdAt e updatedAt automaticamente
    versionKey: false,
  }
);

module.exports = mongoose.model('Movimentacao', movimentacaoSchema, 'movimentacoes');
