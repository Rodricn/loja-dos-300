// =========================================
//   1. CARREGAMENTO DA API (Node.js/SQLite)
// =========================================
async function carregarProdutos() {
    try {
        const resposta = await fetch('http://localhost:3000/api/produtos');
        const produtos = await resposta.json();
        
        const grelhaMercearia = document.getElementById('grelha-mercearia');
        const grelhaGomas = document.getElementById('grelha-gomas');

        produtos.forEach(produto => {
            const cartaoHTML = `
                <div class="cartao-produto">
                    <img src="${produto.imagem_url}" alt="${produto.nome}">
                    <h3>${produto.nome}</h3>
                    <p class="preco">${produto.preco.toFixed(2)}€</p>
                    <button class="btn-adicionar" data-nome="${produto.nome}" data-preco="${produto.preco}">Adicionar</button>
                </div>
            `;

            if (produto.categoria_nome === "Mercearia") {
                grelhaMercearia.innerHTML += cartaoHTML;
            } else if (produto.categoria_nome === "Gomas & Monsters") {
                grelhaGomas.innerHTML += cartaoHTML;
            }
        });

        // Só depois de desenhar os produtos é que ativamos os botões
        reativarBotoesCarrinho();

    } catch (erro) {
        console.error("Erro ao ir buscar produtos à API:", erro);
    }
}

// O gatilho: corre a função quando a página HTML acaba de abrir
window.addEventListener('DOMContentLoaded', carregarProdutos);


// =========================================
//   2. LÓGICA DO CONSTRUTOR DE AÇAÍ
// =========================================
const radiosTamanho = document.querySelectorAll('input[name="tamanho"]');
const elementoPrecoTotal = document.getElementById('preco-total');
const mostradorRestantes = document.getElementById('mostrador-restantes');

const botoesMais = document.querySelectorAll('.btn-mais');
const botoesMenos = document.querySelectorAll('.btn-menos');
const textQs = document.querySelectorAll('.qtd-topping');
const checkboxesLiquidos = document.querySelectorAll('.topping-liquido');

const precosTamanho = {
    'tamanho-3': 3.00,
    'tamanho-4': 4.00,
    'tamanho-6': 6.00,
    'tamanho-7': 7.00
};

function getTamanhoSelecionado() {
    return document.querySelector('input[name="tamanho"]:checked');
}

function atualizarPreco() {
    const selecionado = getTamanhoSelecionado();
    const total = precosTamanho[selecionado.value];
    elementoPrecoTotal.textContent = total.toFixed(2) + '€';
}

function gerirLimites() {
    const selecionado = getTamanhoSelecionado();
    const limiteMaximo = parseInt(selecionado.getAttribute('data-limite'));

    let totalDosesPedidas = 0;
    textQs.forEach(function(span) {
        totalDosesPedidas += parseInt(span.textContent);
    });

    mostradorRestantes.textContent = limiteMaximo - totalDosesPedidas;

    // Controla os bloqueios dos botões
    botoesMais.forEach(function(botao) {
        botao.disabled = (totalDosesPedidas >= limiteMaximo);
    });

    botoesMenos.forEach(function(botao) {
        const quantidadeDesteTopping = parseInt(botao.nextElementSibling.textContent);
        botao.disabled = (quantidadeDesteTopping === 0);
    });
}

// Ativa os cliques no botão de MAIS
botoesMais.forEach(function(botao) {
    botao.addEventListener('click', function() {
        const spanQtd = this.previousElementSibling;
        spanQtd.textContent = parseInt(spanQtd.textContent) + 1;
        gerirLimites();
    });
});

// Ativa os cliques no botão de MENOS
botoesMenos.forEach(function(botao) {
    botao.addEventListener('click', function() {
        const spanQtd = this.nextElementSibling;
        spanQtd.textContent = parseInt(spanQtd.textContent) - 1;
        gerirLimites();
    });
});

// Limpa tudo se o utilizador trocar o tamanho do copo a meio
radiosTamanho.forEach(function(radio) {
    radio.addEventListener('change', function() {
        textQs.forEach(function(span) { span.textContent = '0'; });
        checkboxesLiquidos.forEach(function(checkbox) { checkbox.checked = false; });
        atualizarPreco();
        gerirLimites();
    });
});

// Corre as verificações pela primeira vez ao abrir o site
atualizarPreco();
gerirLimites();


// =========================================
//   3. LÓGICA DO CARRINHO DE COMPRAS
// =========================================
let carrinho = [];
const spanContador = document.getElementById('contador-carrinho');
const spanTotal = document.getElementById('total-carrinho');

function atualizarCarrinhoUI() {
    spanContador.textContent = carrinho.length;
    const valorTotal = carrinho.reduce(function(soma, item) {
        return soma + item.preco;
    }, 0);
    spanTotal.textContent = valorTotal.toFixed(2);
}

// Esta função é chamada lá no topo pela API, mal os produtos chegam
function reativarBotoesCarrinho() {
    const botoesAdicionar = document.querySelectorAll('.btn-adicionar');

    botoesAdicionar.forEach(function(botao) {
        botao.addEventListener('click', function() {
            const nomeProduto = this.getAttribute('data-nome');
            const precoProduto = parseFloat(this.getAttribute('data-preco'));
            
            carrinho.push({ nome: nomeProduto, preco: precoProduto });
            atualizarCarrinhoUI();
        });
    });
}

const btnPedirAcai = document.getElementById('btn-pedir-acai');

// Adiciona o Açaí configurado ao carrinho
btnPedirAcai.addEventListener('click', function() {
    const textoPrecoAcai = document.getElementById('preco-total').textContent;
    const precoFinalAcai = parseFloat(textoPrecoAcai.replace('€', ''));

    carrinho.push({ nome: "Açaí Personalizado", preco: precoFinalAcai });
    atualizarCarrinhoUI();

    // Limpa a interface do Açaí para a próxima encomenda
    document.querySelector('input[value="tamanho-3"]').checked = true;
    textQs.forEach(function(span) { span.textContent = '0'; });
    checkboxesLiquidos.forEach(function(checkbox) { checkbox.checked = false; });
    
    atualizarPreco();
    gerirLimites();
});