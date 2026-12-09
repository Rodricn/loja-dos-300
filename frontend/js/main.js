async function carregarProdutos() {
    try {
        const resposta = await fetch('http://localhost:3000/api/produtos');
        const produtos = await resposta.json();

        const grelhaMercearia = document.getElementById('grelha-mercearia');
        const grelhaGomas = document.getElementById('grelha-gomas');

        grelhaMercearia.innerHTML = '';
        grelhaGomas.innerHTML = '';

        produtos.forEach(produto => {
            const cartaoHTML = `
                <div class="cartao-produto">
                    <img src="${produto.imagem_url}" alt="${produto.nome}">
                    <h3>${produto.nome}</h3>
                    <p class="preco">${produto.preco.toFixed(2)}€</p>
                    <button class="btn-adicionar" data-nome="${produto.nome}" data-preco="${produto.preco}">Adicionar</button>
                </div>
            `;

            if (produto.categoria_nome === 'Mercearia') {
                grelhaMercearia.innerHTML += cartaoHTML;
            } else if (produto.categoria_nome === 'Gomas & Monsters') {
                grelhaGomas.innerHTML += cartaoHTML;
            }
        });

        reativarBotoesCarrinho();
    } catch (erro) {
        console.error('Erro ao ir buscar produtos à API:', erro);
    }
}

window.addEventListener('DOMContentLoaded', carregarProdutos);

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
    textQs.forEach(span => {
        totalDosesPedidas += parseInt(span.textContent);
    });

    mostradorRestantes.textContent = limiteMaximo - totalDosesPedidas;

    botoesMais.forEach(botao => {
        botao.disabled = totalDosesPedidas >= limiteMaximo;
    });

    botoesMenos.forEach(botao => {
        const quantidadeDesteTopping = parseInt(botao.nextElementSibling.textContent);
        botao.disabled = quantidadeDesteTopping === 0;
    });
}

botoesMais.forEach(botao => {
    botao.addEventListener('click', function () {
        const spanQtd = this.previousElementSibling;
        spanQtd.textContent = parseInt(spanQtd.textContent) + 1;
        gerirLimites();
    });
});

botoesMenos.forEach(botao => {
    botao.addEventListener('click', function () {
        const spanQtd = this.nextElementSibling;
        spanQtd.textContent = parseInt(spanQtd.textContent) - 1;
        gerirLimites();
    });
});

radiosTamanho.forEach(radio => {
    radio.addEventListener('change', () => {
        textQs.forEach(span => { span.textContent = '0'; });
        checkboxesLiquidos.forEach(cb => { cb.checked = false; });
        atualizarPreco();
        gerirLimites();
    });
});

atualizarPreco();
gerirLimites();

const CHAVE_STORAGE = 'loja300_carrinho';
let carrinho = carregarCarrinhoGuardado();

const spanContador = document.getElementById('contador-carrinho');
const spanTotal = document.getElementById('total-carrinho');
const gavetaCarrinho = document.getElementById('gaveta-carrinho');
const overlayCarrinho = document.getElementById('overlay-carrinho');
const listaCarrinho = document.getElementById('lista-carrinho');
const gavetaValorTotal = document.getElementById('gaveta-valor-total');
const btnAbrirCarrinho = document.getElementById('btn-abrir-carrinho');
const btnFecharCarrinho = document.getElementById('btn-fechar-carrinho');
const btnLimparCarrinho = document.getElementById('btn-limpar-carrinho');
const btnCheckout = document.getElementById('btn-checkout');
const toastNotificacao = document.getElementById('toast-notificacao');
const toastMensagem = document.getElementById('toast-mensagem');
let timerToast;

function esconderToast() {
    clearTimeout(timerToast);
    toastNotificacao.classList.remove('visivel');
}

function mostrarToast(texto) {
    clearTimeout(timerToast);
    toastMensagem.textContent = texto;
    toastNotificacao.classList.add('visivel');
    timerToast = setTimeout(esconderToast, 3500);
}

toastNotificacao.addEventListener('click', () => {
    esconderToast();
    abrirGaveta();
});

function carregarCarrinhoGuardado() {
    try {
        const guardado = localStorage.getItem(CHAVE_STORAGE);
        return guardado ? JSON.parse(guardado) : [];
    } catch {
        return [];
    }
}

function guardarCarrinho() {
    localStorage.setItem(CHAVE_STORAGE, JSON.stringify(carrinho));
}

function abrirGaveta() {
    gavetaCarrinho.classList.add('aberto');
    overlayCarrinho.classList.add('aberto');
}

function fecharGaveta() {
    gavetaCarrinho.classList.remove('aberto');
    overlayCarrinho.classList.remove('aberto');
}

if (btnAbrirCarrinho) btnAbrirCarrinho.addEventListener('click', abrirGaveta);
btnFecharCarrinho.addEventListener('click', fecharGaveta);
overlayCarrinho.addEventListener('click', fecharGaveta);

function adicionarAoCarrinho(nome, preco, detalhes = '') {
    const existente = carrinho.find(item => item.nome === nome && item.detalhes === detalhes);
    if (existente) {
        existente.quantidade += 1;
    } else {
        carrinho.push({ nome, preco, detalhes, quantidade: 1 });
    }
    guardarCarrinho();
    atualizarCarrinhoUI();
    mostrarToast('Item adicionado com sucesso ao carrinho');
}

function atualizarCarrinhoUI() {
    const totalItens = carrinho.reduce((soma, item) => soma + item.quantidade, 0);
    const valorTotal = carrinho.reduce((soma, item) => soma + (item.preco * item.quantidade), 0);

    spanContador.textContent = totalItens;
    spanTotal.textContent = valorTotal.toFixed(2);
    gavetaValorTotal.textContent = valorTotal.toFixed(2) + '€';
    btnCheckout.disabled = carrinho.length === 0;

    if (carrinho.length === 0) {
        listaCarrinho.innerHTML = '<p class="carrinho-vazio">O teu carrinho está vazio.</p>';
        return;
    }

    listaCarrinho.innerHTML = carrinho.map((item, index) => `
        <div class="item-carrinho">
            <div class="item-info">
                <h4>${item.nome}</h4>
                ${item.detalhes ? `<p class="item-detalhes">${item.detalhes}</p>` : ''}
                <span class="item-preco">${(item.preco * item.quantidade).toFixed(2)}€</span>
            </div>
            <div class="item-acoes">
                <button type="button" class="btn-qtd-carrinho" data-acao="menos" data-index="${index}">-</button>
                <span>${item.quantidade}</span>
                <button type="button" class="btn-qtd-carrinho" data-acao="mais" data-index="${index}">+</button>
                <button type="button" class="btn-remover-item" data-acao="remover" data-index="${index}">&times;</button>
            </div>
        </div>
    `).join('');
}

listaCarrinho.addEventListener('click', event => {
    const botao = event.target.closest('button[data-acao]');
    if (!botao) return;

    const index = parseInt(botao.getAttribute('data-index'));
    const acao = botao.getAttribute('data-acao');

    if (acao === 'mais') {
        carrinho[index].quantidade += 1;
    } else if (acao === 'menos') {
        carrinho[index].quantidade -= 1;
        if (carrinho[index].quantidade <= 0) carrinho.splice(index, 1);
    } else if (acao === 'remover') {
        carrinho.splice(index, 1);
    }

    guardarCarrinho();
    atualizarCarrinhoUI();
});

btnLimparCarrinho.addEventListener('click', () => {
    carrinho = [];
    guardarCarrinho();
    atualizarCarrinhoUI();
});

function reativarBotoesCarrinho() {
    const botoesAdicionar = document.querySelectorAll('.btn-adicionar');

    botoesAdicionar.forEach(botao => {
        botao.addEventListener('click', function () {
            const nomeProduto = this.getAttribute('data-nome');
            const precoProduto = parseFloat(this.getAttribute('data-preco'));
            adicionarAoCarrinho(nomeProduto, precoProduto);
        });
    });
}

const btnPedirAcai = document.getElementById('btn-pedir-acai');

btnPedirAcai.addEventListener('click', () => {
    const selecionado = getTamanhoSelecionado();
    const precoFinalAcai = precosTamanho[selecionado.value];

    const solidos = [];
    document.querySelectorAll('.linha-contador').forEach(linha => {
        const qtd = parseInt(linha.querySelector('.qtd-topping').textContent);
        if (qtd > 0) {
            const nomeTopping = linha.querySelector('span').textContent.trim();
            solidos.push(`${qtd}x ${nomeTopping}`);
        }
    });

    const liquidos = [];
    checkboxesLiquidos.forEach(cb => {
        if (cb.checked) {
            liquidos.push(cb.parentElement.textContent.trim());
        }
    });

    const listaDetalhes = [...solidos, ...liquidos];
    const detalhesTexto = listaDetalhes.length > 0 ? listaDetalhes.join(', ') : 'Sem toppings';

    adicionarAoCarrinho(`Açaí (${precoFinalAcai.toFixed(2)}€)`, precoFinalAcai, detalhesTexto);

    document.querySelector('input[value="tamanho-3"]').checked = true;
    textQs.forEach(span => { span.textContent = '0'; });
    checkboxesLiquidos.forEach(cb => { cb.checked = false; });

    atualizarPreco();
    gerirLimites();
});

atualizarCarrinhoUI();