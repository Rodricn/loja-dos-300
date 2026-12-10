const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dataDir = path.join(__dirname, 'data');
fs.mkdirSync(dataDir, { recursive: true });
const dbPath = path.join(dataDir, 'loja.db');

// 1. Cria a base de dados (se não existir) na pasta backend
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error("Erro ao criar base de dados:", err.message);
    } else {
        console.log("Base de dados 'loja.db' criada com sucesso!");
    }
});

db.serialize(() => {
    // 2. Criar Tabela de Categorias
    db.run(`CREATE TABLE IF NOT EXISTS Categorias (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT NOT NULL
    )`);

    // 3. Criar Tabela de Produtos (Relacional, ligada às categorias)
    db.run(`CREATE TABLE IF NOT EXISTS Produtos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT NOT NULL,
        preco REAL NOT NULL,
        imagem_url TEXT,
        categoria_id INTEGER,
        FOREIGN KEY (categoria_id) REFERENCES Categorias(id)
    )`);

    console.log("Tabelas 'Categorias' e 'Produtos' preparadas.");

    // 4. Limpar dados antigos para evitar duplicações se corrermos o script duas vezes
    db.run(`DELETE FROM Produtos`);
    db.run(`DELETE FROM Categorias`);

    // 5. Inserir Categorias
    const stmtCat = db.prepare(`INSERT INTO Categorias (id, nome) VALUES (?, ?)`);
    stmtCat.run(1, "Mercearia");
    stmtCat.run(2, "Gomas & Monsters");
    stmtCat.finalize();

    // 6. Inserir Produtos
    const stmtProd = db.prepare(`INSERT INTO Produtos (nome, preco, imagem_url, categoria_id) VALUES (?, ?, ?, ?)`);
    
    // Mercearia (categoria 1)
    stmtProd.run("Arroz Agulha 1kg", 1.20, "https://via.placeholder.com/200", 1);
    stmtProd.run("Azeite Virgem Extra", 4.50, "https://via.placeholder.com/200", 1);
    
    // Gomas & Monsters (categoria 2)
    stmtProd.run("Monster Mango Loco", 1.80, "https://via.placeholder.com/200", 2);
    stmtProd.run("Gomas Ursinho (100g)", 1.00, "https://via.placeholder.com/200", 2);
    
    stmtProd.finalize();
    console.log("Dados (Mercearia e Gomas) injetados com sucesso!");
});

// Fechar a ligação
db.close();