const mongoose = require('mongoose');

/** Conecta ao MongoDB usando a string de conexão do .env (MONGODB_URI). */
async function conectarBanco(uri) {
  if (!uri) {
    throw new Error('MONGODB_URI não definida. Crie o arquivo backend/.env a partir de .env.example.');
  }
  await mongoose.connect(uri);
  // Mostra só o host/banco, nunca usuário e senha
  const { host, name } = mongoose.connection;
  console.log(`MongoDB conectado: ${host}/${name}`);
}

module.exports = { conectarBanco };
