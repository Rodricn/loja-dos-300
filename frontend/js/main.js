// =========================================
//   LÓGICA DO CONSTRUTOR DE AÇAÍ
// =========================================

// 1. Selecionar os elementos do DOM
const selectTamanho = document.getElementById('tamanho-acai');
const elementoPrecoTotal = document.getElementById('preco-total');
const mostradorRestantes = document.getElementById('mostrador-restantes');

const botoesMais = document.querySelectorAll('.btn-mais');
const botoesMenos = document.querySelectorAll('.btn-menos');
const textQs = document.querySelectorAll('.qtd-topping');
const checkboxesLiquidos = document.querySelectorAll('.topping-liquido'); // Para os resetar no fim

const precosTamanho = {
    'tamanho-3': 3.00,
    'tamanho-4': 4.00,
    'tamanho-6': 6.00,
    'tamanho-7': 7.00
};

// 2. Atualizar o preço fixo do copo
function atualizarPreco() {
    const tamanhoEscolhido = selectTamanho.value;
    const total = precosTamanho[tamanhoEscolhido];
    elementoPrecoTotal.textContent = total.toFixed(2) + '€';
}

// 3. Controlar os contadores e o limite máximo
function gerirLimites() {
    const opcaoSelecionada = selectTamanho.options[selectTamanho.selectedIndex];
    const limiteMaximo = parseInt(opcaoSelecionada.getAttribute('data-limite'));

    let totalDosesPedidas = 0;
    textQs.forEach(function(span) {
        totalDosesPedidas += parseInt(span.textContent);
    });

    mostradorRestantes.textContent = limiteMaximo - totalDosesPedidas;

    // Bloquear/Desbloquear "+"
    botoesMais.forEach(function(botao) {
        botao.disabled = (totalDosesPedidas >= limiteMaximo);
    });

    // Bloquear/Desbloquear "-"
    botoesMenos.forEach(function(botao) {
        const quantidadeDesteTopping = parseInt(botao.nextElementSibling.textContent);
        botao.disabled = (quantidadeDesteTopping === 0);
    });
}

// 4. Eventos dos botões "+" e "-"
botoesMais.forEach(function(botao) {
    botao.addEventListener('click', function() {
        const spanQtd = this.previousElementSibling;
        spanQtd.textContent = parseInt(spanQtd.textContent) + 1;
        gerirLimites();
    });
});

botoesMenos.forEach(function(botao) {
    botao.addEventListener('click', function() {
        const spanQtd = this.nextElementSibling;
        spanQtd.textContent = parseInt(spanQtd.textContent) - 1;
        gerirLimites();
    });
});

// 5. Evento de mudança do tamanho do copo (Limpa as escolhas para evitar erros)
selectTamanho.addEventListener('change', function() {
    textQs.forEach(function(span) {
        span.textContent = '0';
    });
    checkboxesLiquidos.forEach(function(checkbox) {
        checkbox.checked = false;
    });
    atualizarPreco();
    gerirLimites();
});

// Inicializar estado do Açaí ao carregar a página
atualizarPreco();
gerirLimites();


// =========================================
//   LÓGICA DO CARRINHO DE COMPRAS
// =========================================

// 1. O Estado (State)
let carrinho = [];

// 2. Selecionar elementos do cabeçalho
const spanContador = document.getElementById('contador-carrinho');
const spanTotal = document.getElementById('total-carrinho');

// 3. Atualizar a Interface do Carrinho
function atualizarCarrinhoUI() {
    spanContador.textContent = carrinho.length;
    const valorTotal = carrinho.reduce(function(soma, item) {
        return soma + item.preco;
    }, 0);
    spanTotal.textContent = valorTotal.toFixed(2);
}

// 4. Adicionar produtos da Mercearia e Gomas
const botoesAdicionar = document.querySelectorAll('.btn-adicionar');

botoesAdicionar.forEach(function(botao) {
    botao.addEventListener('click', function() {
        const nomeProduto = this.getAttribute('data-nome');
        const precoProduto = parseFloat(this.getAttribute('data-preco'));
        
        carrinho.push({ nome: nomeProduto, preco: precoProduto });
        atualizarCarrinhoUI();
    });
});

// 5. Adicionar Açaí ao Carrinho
const btnPedirAcai = document.getElementById('btn-pedir-acai');

btnPedirAcai.addEventListener('click', function() {
    const textoPrecoAcai = document.getElementById('preco-total').textContent;
    const precoFinalAcai = parseFloat(textoPrecoAcai.replace('€', ''));

    carrinho.push({ nome: "Açaí Personalizado", preco: precoFinalAcai });
    atualizarCarrinhoUI();

    // Resetar o construtor visualmente após adicionar ao carrinho
    selectTamanho.value = 'tamanho-3';
    textQs.forEach(function(span) {
        span.textContent = '0';
    });
    checkboxesLiquidos.forEach(function(checkbox) {
        checkbox.checked = false;
    });
    atualizarPreco();
    gerirLimites();
});