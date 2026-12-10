# Loja dos 300

Aplicação web de e-commerce full-stack desenvolvida de raiz para uma mercearia e loja de açaí, sem recurso a frameworks de frontend. Integra um frontend estático, uma API REST em Node.js e uma base de dados relacional em SQLite.

## Funcionalidades

- **Catálogo dinâmico:** carregamento de produtos em tempo real a partir da API REST através de `fetch`.
- **Personalização de Açaí:** seleção de tamanhos com preços fixos (3€ a 7€), controlo de doses de toppings sólidos por contadores incrementais e toppings líquidos ilimitados.
- **Carrinho de compras:** gaveta lateral interativa com adição/gestão de itens e persistência local via `localStorage`.
- **Interface responsiva:** grelha de produtos em CSS Grid e rodapé com ligações diretas para o Google Maps e reporte de bugs.

## Tecnologias

- **Frontend:** HTML5, CSS3, JavaScript (Vanilla)
- **Backend:** Node.js, Express, CORS
- **Base de Dados:** SQLite

## Estrutura do Projeto

```text
loja-dos-300/
├── frontend/
│   ├── index.html
│   ├── css/
│   └── js/
└── backend/
    ├── server.js       # Servidor Express e rotas da API
    ├── setup_db.js     # Criação e inicialização da base de dados
    └── loja.db         # Base de dados SQLite
```

## Arquitetura de Dados e API

A base de dados SQLite está estruturada com duas tabelas principais ligadas por chave estrangeira:

- **`Categorias`** — organização dos produtos por categoria.
- **`Produtos`** — informação dos artigos associados à respetiva categoria.

### Endpoints

| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `GET` | `/api/produtos` | Devolve a listagem completa de produtos em formato JSON. |

## Como Executar Localmente

1. Entrar na pasta do servidor e instalar as dependências:
   ```bash
   cd backend
   npm install
   ```
2. Inicializar a base de dados (caso o ficheiro `loja.db` ainda não exista):
   ```bash
   node setup_db.js
   ```
3. Arrancar o servidor:
   ```bash
   node server.js
   ```
4. Abrir o ficheiro `frontend/index.html` no browser (ou através de uma extensão como o Live Server).