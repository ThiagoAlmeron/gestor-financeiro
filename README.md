# 💰 Gestor Financeiro Pessoal

Aplicação para controle financeiro pessoal: cadastro de receitas e despesas com categoria, data e valor; lista com filtros e cor por categoria; saldo; e gráfico de pizza por categoria.

- **Frontend:** Angular (Angular CLI), componentes standalone, serviço com `HttpClient`, Chart.js
- **Backend:** Node.js + Express, API REST com respostas JSON
- **Banco:** MongoDB (local ou Atlas) via Mongoose, configurado por `.env`

**Aluno:** Thiago Fernandes Almeron de Arruda (RA 249175)
**Disciplina:** Desenvolvimento Web com Angular (Prof. Fabrício Tonetto Londero), Facens

---

## Funcionalidades

| Requisito | Onde está |
|---|---|
| Registrar entradas e saídas (CRUD completo) | Formulário + botões ✏️ e 🗑️ da lista → `POST`/`PUT`/`DELETE` na API |
| Visualizar a lista de movimentações | Tabela ordenada da mais recente para a mais antiga |
| Filtrar e colorir por categoria | Filtros por tipo e categoria (feitos na API via query string); cada categoria tem uma cor na borda da linha e na etiqueta |
| Identificar o saldo | Cards de saldo (verde se positivo, vermelho se negativo), total de entradas e total de saídas |
| **Bônus:** gráfico de pizza por categoria | Componente `grafico-categorias`, com alternância entre saídas e entradas |

## Arquitetura

```
Angular (localhost:4200)  ──HTTP/JSON──▶  API Node/Express (localhost:3000)  ──Mongoose──▶  MongoDB
   componentes → MovimentacaoService          rotas → controller → model
```

```
gestor-financeiro/
├── backend/
│   ├── src/
│   │   ├── server.js                  # lê o .env, conecta ao MongoDB e sobe a API
│   │   ├── app.js                     # monta o Express (CORS, JSON, rotas, erros)
│   │   ├── seed.js                    # popula o banco com dados de exemplo
│   │   ├── config/db.js               # conexão com o MongoDB
│   │   ├── config/categorias.js       # categorias válidas por tipo
│   │   ├── models/Movimentacao.js     # schema Mongoose
│   │   ├── validators/                # validação dos dados recebidos
│   │   ├── controllers/               # regras de cada rota
│   │   ├── routes/                    # mapeamento verbo HTTP → controller
│   │   └── middlewares/erros.js       # 404 e erros sempre em JSON
│   ├── test/                          # testes automatizados (node --test)
│   ├── requests.http                  # requisições de exemplo (REST Client)
│   ├── .env.example                   # modelo do .env (o .env real não vai para o Git)
│   └── package.json
└── frontend/
    ├── angular.json, package.json, tsconfig*.json
    └── src/
        ├── environments/environment.ts       # URL da API
        └── app/
            ├── app.component.*               # tela principal e estado
            ├── app.config.ts                 # HttpClient e locale pt-BR
            ├── models/                       # interfaces e categorias com cores
            ├── services/movimentacao.service.ts   # único ponto que chama a API
            └── components/
                ├── resumo-saldo/             # cards de saldo/entradas/saídas
                ├── form-movimentacao/        # cadastro e edição (Reactive Forms)
                ├── lista-movimentacoes/      # tabela, filtros, cores
                └── grafico-categorias/       # gráfico de pizza (bônus)
```

---

## Como executar

**Pré-requisitos:** Node.js 18.19 ou superior (recomendado 20 ou 22) e um MongoDB: local (MongoDB Community, padrão `mongodb://127.0.0.1:27017`) ou um cluster gratuito no MongoDB Atlas.

### Atalho no Windows

Com o Node.js e o MongoDB prontos, dê dois cliques em **`iniciar.bat`** na raiz do projeto. Ele instala as dependências, cria o `backend/.env` (na primeira execução também popula o banco com exemplos) e abre a API e o Angular em duas janelas. Se for usar o Atlas, crie o `backend/.env` com a sua string antes de rodar. Os passos manuais estão abaixo.

### Rodar em outro PC sem instalar nada (MongoDB Atlas + Node portátil)

1. Use um banco no **MongoDB Atlas** (gratuito) e coloque a string de conexão em `backend/.env` (`MONGODB_URI=mongodb+srv://...`).
2. Baixe o Node.js em ZIP ("Windows Binary (.zip)" em nodejs.org), extraia e renomeie a pasta para **`node`**, dentro da raiz do projeto (fica `node/node.exe`). O `iniciar.bat` usa esse Node automaticamente, sem precisar de administrador.
3. Rode `popular-banco.bat` uma vez para inserir os exemplos no Atlas.
4. Copie a pasta inteira do projeto (já com `node/`, `backend/.env` e os `node_modules`) para um pendrive. No outro PC, basta dar dois cliques em `iniciar.bat`; só é preciso ter internet para acessar o Atlas.

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env        # no Windows (cmd): copy .env.example .env
```

Edite o `backend/.env`:

```ini
MONGODB_URI=mongodb://127.0.0.1:27017/gestor-financeiro   # ou a string do Atlas
PORT=3000
CORS_ORIGIN=http://localhost:4200
```

```bash
npm run seed    # opcional: insere 10 movimentações de exemplo (apaga as existentes)
npm start       # API em http://localhost:3000/api
```

Para conferir, abra http://localhost:3000/api/saude, que deve responder `{"status":"ok"}`.

### 2. Frontend (em outro terminal)

```bash
cd frontend
npm install
npm start       # equivale a "ng serve"; abra http://localhost:4200
```

Se mudar a porta da API, ajuste `frontend/src/environments/environment.ts`.

### 3. Testes automatizados do backend

```bash
cd backend
npm test
```

Os testes rodam sem MongoDB: o controller recebe um *model* falso em memória.

---

## API REST

Base: `http://localhost:3000/api`

| Verbo | Rota | Descrição | Sucesso | Erros |
|---|---|---|---|---|
| `GET` | `/movimentacoes` | Lista (filtros opcionais `?tipo=receita\|despesa&categoria=...`) | 200 | 400 (tipo inválido) |
| `GET` | `/movimentacoes/:id` | Busca uma movimentação | 200 | 400 (id inválido), 404 |
| `POST` | `/movimentacoes` | Cria | **201** + objeto criado | 400 + `detalhes` |
| `PUT` | `/movimentacoes/:id` | Atualiza (todos os campos) | 200 + objeto atualizado | 400, 404 |
| `DELETE` | `/movimentacoes/:id` | Remove | **204** (sem corpo) | 400, 404 |
| `GET` | `/movimentacoes/resumo` | Saldo, totais e totais por categoria | 200 | — |
| `GET` | `/categorias` | Categorias válidas por tipo | 200 | — |
| `GET` | `/saude` | Verifica se a API está no ar | 200 | — |

Rota inexistente → 404. JSON malformado → 400. Erro interno → 500, sempre em JSON e sem expor detalhes do servidor.

**Corpo do POST/PUT:**

```json
{
  "descricao": "Supermercado",
  "valor": 150.9,
  "tipo": "despesa",
  "categoria": "Alimentação",
  "data": "2026-11-27"
}
```

**Regras de validação** (no validator e, como segunda barreira, no schema Mongoose):
- descrição obrigatória (até 100 caracteres);
- valor maior que zero, porque quem define se entra ou sai é o `tipo`;
- `tipo` deve ser `receita` ou `despesa`;
- a categoria tem que pertencer ao tipo;
- data no formato `AAAA-MM-DD`.

Os valores são arredondados para centavos.

**Categorias:**
- Receitas: Salário, Freelance, Investimentos, Outras receitas.
- Despesas: Alimentação, Moradia, Transporte, Saúde, Educação, Lazer, Outras despesas.

**Exemplo de resposta do resumo:**

```json
{
  "totalReceitas": 5300,
  "totalDespesas": 3570.85,
  "saldo": 1729.15,
  "quantidade": 10,
  "porCategoria": [
    { "tipo": "receita", "categoria": "Salário", "total": 4500 },
    { "tipo": "despesa", "categoria": "Moradia", "total": 1580.45 }
  ]
}
```

O arquivo `backend/requests.http` tem todas as chamadas prontas para a extensão REST Client do VS Code.

---

## Testes

`npm test` no backend executa 17 testes com o runner nativo do Node (`node:test`), sem dependências extras:

- **Controller (11):**
  - listagem ordenada;
  - filtros por tipo e categoria;
  - tipo inválido (400);
  - busca por id (200 / 404 / 400);
  - criação (201) e criação inválida (400, sem gravar);
  - atualização (200 / 404 / 400);
  - remoção (204, e 404 na segunda vez);
  - resumo com centavos corretos (1200 + 300,10 + 0,20 = 1500,30) e resumo com banco vazio.
- **Validador (6):** dados válidos e normalização, valor inválido, tipo inválido, categoria incompatível com o tipo, múltiplos erros e corpo ausente.

Saída da execução:

```
# tests 17
# pass 17
# fail 0
```

---

## Decisões técnicas

- **`.env` fora do Git:** só o `.env.example` é versionado, então nenhuma senha do Atlas vai para o GitHub.
- **Controller recebe o model por parâmetro:** isso permite testar a lógica da API sem banco de dados.
- **Filtros feitos na API** (`GET /movimentacoes?tipo=&categoria=`), demonstrando o uso de query string. O saldo e o gráfico usam o `/resumo`, que sempre considera todas as movimentações.
- **Datas:** salvas como meia-noite UTC e exibidas com fuso `UTC` no Angular, para evitar que "27/11" apareça como "26/11" no horário de Brasília.
- **Valor sempre positivo + campo `tipo`:** mais simples de validar do que valores negativos para despesas.

## Desafios e aprendizados

- O Express 4 não captura erros de funções `async` sozinho. Criei o wrapper `capturarErrosAsync` para que qualquer falha chegue ao middleware de erros e vire uma resposta JSON.
- A rota `/movimentacoes/resumo` precisa ser registrada antes de `/movimentacoes/:id`; caso contrário, "resumo" seria tratado como um ID.
- Números em ponto flutuante geram resíduos (0,1 + 0,2 = 0,30000000000000004). Os totais são arredondados para centavos.
- Fuso horário: uma data salva em UTC aparece no dia anterior no Brasil se não for exibida em UTC.
- CORS precisa ser liberado no backend para o Angular (porta 4200) conseguir chamar a API (porta 3000).
