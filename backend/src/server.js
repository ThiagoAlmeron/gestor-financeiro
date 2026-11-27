require('dotenv').config();

const { criarApp } = require('./app');
const { conectarBanco } = require('./config/db');

const PORTA = Number(process.env.PORT) || 3000;

async function iniciar() {
  try {
    await conectarBanco(process.env.MONGODB_URI);
    criarApp().listen(PORTA, () => {
      console.log(`API rodando em http://localhost:${PORTA}/api`);
    });
  } catch (erro) {
    console.error('Falha ao iniciar a API:', erro.message);
    process.exit(1);
  }
}

iniciar();
