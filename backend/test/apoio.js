/**
 * Dublês de teste (test doubles) para testar o controller sem Express e sem MongoDB.
 */

/** Model falso que imita a parte do Mongoose usada pelo controller, guardando dados em memória. */
function criarModelFalso(iniciais = []) {
  let proximoId = 1;
  const novoId = () => String(proximoId++).padStart(24, '0');
  const registros = iniciais.map((r) => ({ _id: novoId(), ...r }));

  const corresponde = (registro, filtro) =>
    Object.entries(filtro).every(([campo, valor]) => registro[campo] === valor);

  /** find() do Mongoose devolve uma query: aceita .sort() e também pode ser aguardada direto. */
  function criarQuery(resultado) {
    return {
      sort(ordem) {
        const [[campo, direcao]] = Object.entries(ordem);
        const ordenado = [...resultado].sort((a, b) => (a[campo] < b[campo] ? -1 : a[campo] > b[campo] ? 1 : 0) * direcao);
        return Promise.resolve(ordenado);
      },
      then(resolver, rejeitar) {
        return Promise.resolve(resultado).then(resolver, rejeitar);
      },
    };
  }

  return {
    registros,
    find: (filtro = {}) => criarQuery(registros.filter((r) => corresponde(r, filtro))),
    findById: async (id) => registros.find((r) => r._id === id) || null,
    create: async (dados) => {
      const novo = { _id: novoId(), ...dados };
      registros.push(novo);
      return novo;
    },
    findByIdAndUpdate: async (id, dados) => {
      const indice = registros.findIndex((r) => r._id === id);
      if (indice === -1) return null;
      registros[indice] = { ...registros[indice], ...dados };
      return registros[indice];
    },
    findByIdAndDelete: async (id) => {
      const indice = registros.findIndex((r) => r._id === id);
      if (indice === -1) return null;
      return registros.splice(indice, 1)[0];
    },
  };
}

/** Resposta falsa do Express que registra status e corpo. */
function criarRespostaFalsa() {
  return {
    statusCode: undefined,
    corpo: undefined,
    status(codigo) {
      this.statusCode = codigo;
      return this;
    },
    json(corpo) {
      this.corpo = corpo;
      return this;
    },
    send(corpo) {
      this.corpo = corpo;
      return this;
    },
  };
}

module.exports = { criarModelFalso, criarRespostaFalsa };
