# Burger House — Projeto Full Stack

Aplicação de cardápio de hamburgueria com React + Vite, Node.js + Express e MongoDB Atlas.

## Funcionalidades
- Cardápio público com produtos cadastrados no MongoDB.
- Login administrativo com e-mail e senha.
- Cadastro de produtos protegido por autenticação.
- Senhas armazenadas com hash (bcrypt).
- API protegida por token JWT.
- Configuração de CORS e porta dinâmica para deploy.

## Requisitos
- Node.js 20 ou superior
- Conta no MongoDB Atlas
- Git

## 1. Backend
Abra um terminal na pasta `backend`:

```bash
npm install
```

Copie `.env.example` para `.env` e preencha:
- `MONGODB_URI`: string de conexão do MongoDB Atlas
- `JWT_SECRET`: uma chave longa e aleatória
- `ADMIN_EMAIL` e `ADMIN_PASSWORD`: credenciais do administrador
- `FRONTEND_URL`: `http://localhost:5173` durante o desenvolvimento

Crie o usuário administrador:

```bash
npm run create-admin
```

Inicie a API:

```bash
npm run dev
```

A API ficará em `http://localhost:3001`.

## 2. Frontend
Em outro terminal, entre na pasta `frontend`:

```bash
npm install
```

Copie `.env.example` para `.env`:

```env
VITE_API_URL=http://localhost:3001/api
```

Inicie:

```bash
npm run dev
```

Acesse `http://localhost:5173`.

## 3. Como usar
1. Abra o site e veja o cardápio.
2. Clique em **Área administrativa**.
3. Entre com o e-mail e a senha definidos no backend.
4. Cadastre produtos no painel.
5. Volte ao cardápio: os produtos serão carregados da API.

## 4. MongoDB Atlas
Crie um cluster no MongoDB Atlas, crie um usuário de banco de dados e copie a connection string para `MONGODB_URI`.
No painel **Network Access**, configure o acesso conforme as orientações da atividade. Não publique a string de conexão.

## 5. GitHub
Crie um repositório e envie as pastas `frontend` e `backend`. O `.gitignore` impede o envio de `.env` e `node_modules`.

## 6. Deploy
### Backend — Railway
- Publique a pasta `backend` em um repositório GitHub.
- Configure as variáveis `MONGODB_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` e `FRONTEND_URL`.
- A Railway fornece `PORT` automaticamente.
- Gere um domínio público.
- Execute `npm run create-admin` uma vez no ambiente configurado, ou crie o administrador localmente apontando para o mesmo banco.

### Frontend — Vercel
- Publique a pasta `frontend` na Vercel.
- Configure `VITE_API_URL` com `https://SEU-DOMINIO-RAILWAY/api`.
- Framework: Vite; diretório raiz: `frontend`.

Se usar React Router no futuro, será necessário configurar fallback de rotas. Este projeto usa uma única página e não precisa disso.

## 7. Prompts usados com IA (exemplos para o relatório)
1. "Crie uma API REST com Node.js, Express e MongoDB para autenticação administrativa e cadastro/listagem de produtos."
2. "Implemente autenticação JWT e hash de senhas com bcrypt, protegendo a rota de cadastro de produtos."
3. "Crie uma interface React responsiva para uma hamburgueria, consumindo uma API Express por meio de fetch."

## Observação para apresentação
Saiba explicar: o React faz requisições HTTP para a API usando `fetch`; o Express valida o token nas rotas protegidas; o Mongoose conversa com o MongoDB; e as variáveis `.env` guardam configurações privadas.
