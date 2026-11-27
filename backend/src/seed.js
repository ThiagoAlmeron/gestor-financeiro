/**
 * Popula o banco com movimentações de exemplo para demonstração.
 * Uso: npm run seed   (APAGA as movimentações existentes antes de inserir)
 */
require('dotenv').config();
const mongoose = require('mongoose');

const Movimentacao = require('./models/Movimentacao');
const { conectarBanco } = require('./config/db');

function diaDoMes(dia) {
  const hoje = new Date();
  const mes = String(hoje.getMonth() + 1).padStart(2, '0');
  return new Date(`${hoje.getFullYear()}-${mes}-${String(dia).padStart(2, '0')}`);
}

const EXEMPLOS = [
  { descricao: 'Salário', valor: 4500, tipo: 'receita', categoria: 'Salário', data: diaDoMes(5) },
  { descricao: 'Site para cliente', valor: 800, tipo: 'receita', categoria: 'Freelance', data: diaDoMes(12) },
  { descricao: 'Aluguel', valor: 1400, tipo: 'despesa', categoria: 'Moradia', data: diaDoMes(6) },
  { descricao: 'Conta de luz', valor: 180.45, tipo: 'despesa', categoria: 'Moradia', data: diaDoMes(10) },
  { descricao: 'Supermercado', valor: 620.3, tipo: 'despesa', categoria: 'Alimentação', data: diaDoMes(8) },
  { descricao: 'Restaurante', valor: 95.9, tipo: 'despesa', categoria: 'Alimentação', data: diaDoMes(14) },
  { descricao: 'Combustível', valor: 250, tipo: 'despesa', categoria: 'Transporte', data: diaDoMes(9) },
  { descricao: 'Mensalidade da faculdade', valor: 890, tipo: 'despesa', categoria: 'Educação', data: diaDoMes(10) },
  { descricao: 'Cinema', valor: 60, tipo: 'despesa', categoria: 'Lazer', data: diaDoMes(15) },
  { descricao: 'Farmácia', valor: 74.2, tipo: 'despesa', categoria: 'Saúde', data: diaDoMes(11) },
];

async function popular() {
  try {
    await conectarBanco(process.env.MONGODB_URI);
    await Movimentacao.deleteMany({});
    await Movimentacao.insertMany(EXEMPLOS);
    console.log(`${EXEMPLOS.length} movimentações de exemplo inseridas.`);
  } catch (erro) {
    console.error('Falha ao popular o banco:', erro.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

popular();
