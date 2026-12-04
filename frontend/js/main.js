console.log("Main.js carregado com sucesso. Sistema pronto.");
// Selecionar os elementos do HTML (Manipulação do DOM)
const selectTamanho = document.getElementById('tamanho-acai');
const checkboxesToppings = document.querySelectorAll('.topping');
const elementoPrecoTotal = document.getElementById('preco-total');

// Preços base
const precoTopping = 0.50;
const precosTamanho = {
    'pequeno': 3.50,
    'medio': 5.00,
    'grande': 6.50
};

// Função que calcula e atualiza o preço no ecrã
function atualizarPreco() {
    // 1. Ir buscar o preço do tamanho selecionado
    const tamanhoEscolhido = selectTamanho.value;
    let total = precosTamanho[tamanhoEscolhido];

    // 2. Somar o preço de cada topping que estiver selecionado
    checkboxesToppings.forEach(function(checkbox) {
        if (checkbox.checked) {
            total += precoTopping;
        }
    });

    // 3. Atualizar o texto no HTML com o valor formatado (ex: 4.50€)
    elementoPrecoTotal.textContent = total.toFixed(2) + '€';
}

// Escutar as alterações no tamanho do açaí
selectTamanho.addEventListener('change', atualizarPreco);

// Escutar os cliques em qualquer checkbox de topping
checkboxesToppings.forEach(function(checkbox) {
    checkbox.addEventListener('change', atualizarPreco);
});


let carrinho = []; // Array vazio que vai guardar os objetos dos produtos

// 2. Selecionar os elementos do cabeçalho
const spanContador = document.getElementById('contador-carrinho');
const spanTotal = document.getElementById('total-carrinho');

// 3. Função para atualizar a interface (UI)
function atualizarCarrinhoUI() {
    // Atualiza o número de itens
    spanContador.textContent = carrinho.length;

    // Calcula o total usando o método .reduce()
    const valorTotal = carrinho.reduce(function(soma, item) {
        return soma + item.preco;
    }, 0); // 0 é o valor inicial da soma

    // Atualiza o texto no cabeçalho com 2 casas decimais
    spanTotal.textContent = valorTotal.toFixed(2);
}

// 4. Capturar os cliques nos produtos simples (Mercearia e Monsters)
const botoesAdicionar = document.querySelectorAll('.btn-adicionar');

botoesAdicionar.forEach(function(botao) {
    botao.addEventListener('click', function() {
        // Ir buscar os dados que colocámos no HTML (data-nome e data-preco)
        const nomeProduto = this.getAttribute('data-nome');
        const precoProduto = parseFloat(this.getAttribute('data-preco'));

        // Adicionar o objeto ao array do carrinho
        carrinho.push({ nome: nomeProduto, preco: precoProduto });
        
        // Chamar a função que atualiza o cabeçalho
        atualizarCarrinhoUI();
    });
});

// 5. Capturar o clique no botão do Açaí
const btnPedirAcai = document.getElementById('btn-pedir-acai');

btnPedirAcai.addEventListener('click', function() {
    // Ir buscar o preço total que a outra função do Açaí já calculou
    const textoPrecoAcai = document.getElementById('preco-total').textContent;
    // Tirar o símbolo '€' para podermos converter em número
    const precoFinalAcai = parseFloat(textoPrecoAcai.replace('€', ''));

    // Adicionar ao carrinho
    carrinho.push({ nome: "Açaí Personalizado", preco: precoFinalAcai });
    atualizarCarrinhoUI();

    // Feedback visual opcional: resetar o açaí para os valores base
    selectTamanho.value = 'pequeno';
    checkboxesToppings.forEach(function(checkbox) {
        checkbox.checked = false;
    });
    atualizarPreco(); // Função do Dia 3 para voltar o mostrador a 3.50€
});