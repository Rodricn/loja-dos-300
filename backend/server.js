const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.static(path.join(__dirname, '../frontend')));
app.use(express.json());

const dataDir = path.join(__dirname, 'data');
fs.mkdirSync(dataDir, { recursive: true });
const dbPath = path.join(dataDir, 'loja.db');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error("Erro ao ligar ao SQLite:", err.message);
    } else {
        console.log("Servidor ligado à base de dados 'loja.db'.");
    }
});

// ==========================================
// ROTAS DA API (Endpoints)
// ==========================================

// Rota para ir buscar todos os produtos
app.get('/api/produtos', (req, res) => {
    // Usamos um JOIN (Chave Estrangeira) para juntar o nome da categoria ao produto
    const query = `
        SELECT Produtos.id, Produtos.nome, Produtos.preco, Produtos.imagem_url, Categorias.nome AS categoria_nome 
        FROM Produtos 
        JOIN Categorias ON Produtos.categoria_id = Categorias.id
    `;
    
    // db.all executa o SQL e devolve todas as linhas (rows) num Array
    db.all(query, [], (err, rows) => {
        if (err) {
            // Se houver erro, devolvemos o código HTTP 500 (Internal Server Error)
            res.status(500).json({ erro: err.message });
            return;
        }
        // Se correr bem, devolvemos os dados da base de dados em formato JSON nativo
        res.json(rows);
    });
});

// ==========================================
// ARRANQUE DO SERVIDOR
// ==========================================
app.listen(PORT, () => {
    console.log(`🚀 Servidor da Loja dos 300 a correr em http://localhost:${PORT}`);
    console.log(`📦 Podes ver os produtos em http://localhost:${PORT}/api/produtos`);
});