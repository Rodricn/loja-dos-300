/* =========================================
   Catálogo, Pesquisa, Filtros e Carrossel Infinito
   ========================================= */
let todosProdutos = [];
let categoriaAtiva = 'todas';
let termoPesquisa = '';

const carrosselFaixa = document.getElementById('carrossel-faixa');
const inputPesquisa = document.getElementById('input-pesquisa');
const btnFiltros = document.getElementById('btn-filtros');
const dropdownFiltros = document.getElementById('dropdown-filtros');
const filtroAtivoLabel = document.getElementById('filtro-ativo-label');

function normalizarTexto(texto = '') {
    return texto
        .toString()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();
}

async function carregarProdutos() {
    try {
        const resposta = await fetch('/api/produtos');
        todosProdutos = await resposta.json();
        construirMenuFiltros(todosProdutos);
        renderizarCarrossel();
    } catch (erro) {
        console.error('Erro ao ir buscar produtos à API:', erro);
        carrosselFaixa.className = 'carrossel-faixa estatico';
        carrosselFaixa.style.animationDuration = '';
        carrosselFaixa.innerHTML = '<p class="estado-catalogo">Não foi possível carregar os produtos.</p>';
    }
}

function construirMenuFiltros(produtos) {
    const categorias = [...new Set(produtos.map(p => p.categoria_nome).filter(Boolean))];
    const opcoes = [
        { valor: 'todas', label: 'Todos' },
        ...categorias.map(cat => ({ valor: cat, label: cat }))
    ];

    dropdownFiltros.innerHTML = opcoes.map(op => `
        <button
            type="button"
            class="opcao-filtro ${op.valor === categoriaAtiva ? 'ativo' : ''}"
            data-categoria="${op.valor}"
        >
            ${op.label}
        </button>
    `).join('');
}

function criarCartaoHTML(produto) {
    const idx = todosProdutos.indexOf(produto);
    const precoFormatado = Number(produto.preco).toFixed(2);

    return `
        <article class="cartao-produto">
            <div>
                <img src="${produto.imagem_url}" alt="${produto.nome}" loading="lazy">
                ${produto.categoria_nome ? `<span class="tag-categoria">${produto.categoria_nome}</span>` : ''}
                <h3>${produto.nome}</h3>
                <p class="preco">${precoFormatado}€</p>
            </div>
            <button type="button" class="btn-adicionar" data-idx="${idx}">Adicionar</button>
        </article>
    `;
}

function renderizarCarrossel() {
    const termoNorm = normalizarTexto(termoPesquisa);

    const filtrados = todosProdutos.filter(produto => {
        const bateCategoria =
            categoriaAtiva === 'todas' ||
            normalizarTexto(produto.categoria_nome) === normalizarTexto(categoriaAtiva);

        const batePesquisa =
            !termoNorm ||
            normalizarTexto(produto.nome).includes(termoNorm) ||
            normalizarTexto(produto.categoria_nome).includes(termoNorm);

        return bateCategoria && batePesquisa;
    });

    if (filtrados.length === 0) {
        carrosselFaixa.className = 'carrossel-faixa estatico';
        carrosselFaixa.style.animationDuration = '';
        carrosselFaixa.innerHTML = '<p class="estado-catalogo">Nenhum produto encontrado.</p>';
        return;
    }

    // Em pesquisas específicas com poucos resultados (1 a 3), mostra centrado sem repetir
    const usarLoopInfinito = filtrados.length >= 2 && (!termoNorm || filtrados.length >= 4);

    if (usarLoopInfinito) {
        // Garante cartões suficientes para cobrir ecrãs largos sem buracos no fim do ciclo
        const repeticoesPorGrupo = Math.max(1, Math.ceil(8 / filtrados.length));
        const itensGrupo = [];
        for (let i = 0; i < repeticoesPorGrupo; i++) {
            itensGrupo.push(...filtrados);
        }

        const grupoHTML = `<div class="carrossel-grupo">${itensGrupo.map(criarCartaoHTML).join('')}</div>`;
        carrosselFaixa.className = 'carrossel-faixa animar';
        carrosselFaixa.style.animationDuration = `${itensGrupo.length * 3.5}s`;
        carrosselFaixa.innerHTML = grupoHTML + grupoHTML;
    } else {
        const grupoHTML = `<div class="carrossel-grupo">${filtrados.map(criarCartaoHTML).join('')}</div>`;
        carrosselFaixa.className = 'carrossel-faixa estatico';
        carrosselFaixa.style.animationDuration = '';
        carrosselFaixa.innerHTML = grupoHTML;
    }
}

inputPesquisa.addEventListener('input', event => {
    termoPesquisa = event.target.value;
    renderizarCarrossel();
});

btnFiltros.addEventListener('click', event => {
    event.stopPropagation();
    const vaiAbrir = dropdownFiltros.hidden;
    dropdownFiltros.hidden = !vaiAbrir;
    btnFiltros.setAttribute('aria-expanded', String(vaiAbrir));
});

dropdownFiltros.addEventListener('click', event => {
    const botao = event.target.closest('.opcao-filtro');
    if (!botao) return;

    categoriaAtiva = botao.dataset.categoria;
    filtroAtivoLabel.textContent = botao.textContent.trim();

    dropdownFiltros.querySelectorAll('.opcao-filtro').forEach(el => {
        el.classList.toggle('ativo', el === botao);
    });

    dropdownFiltros.hidden = true;
    btnFiltros.setAttribute('aria-expanded', 'false');
    renderizarCarrossel();
});

document.addEventListener('click', event => {
    if (!event.target.closest('.menu-filtros')) {
        dropdownFiltros.hidden = true;
        btnFiltros.setAttribute('aria-expanded', 'false');
    }
});

// Delegação de clique (funciona em todas as cópias do carrossel infinito)
carrosselFaixa.addEventListener('click', event => {
    const botao = event.target.closest('.btn-adicionar');
    if (!botao) return;

    const produto = todosProdutos[Number(botao.dataset.idx)];
    if (produto) {
        adicionarAoCarrinho(produto.nome, Number(produto.preco));
    }
});

// Pausa breve ao tocar no carrossel em ecrãs táteis
let timerPausaToque;
carrosselFaixa.addEventListener('touchstart', () => {
    clearTimeout(timerPausaToque);
    carrosselFaixa.classList.add('pausado');
}, { passive: true });

carrosselFaixa.addEventListener('touchend', () => {
    clearTimeout(timerPausaToque);
    timerPausaToque = setTimeout(() => {
        carrosselFaixa.classList.remove('pausado');
    }, 1500);
}, { passive: true });

window.addEventListener('DOMContentLoaded', carregarProdutos);

/* =========================================
   Construtor de Açaí
   ========================================= */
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
    const limiteMaximo = parseInt(selecionado.getAttribute('data-limite'), 10);

    let totalDosesPedidas = 0;
    textQs.forEach(span => {
        totalDosesPedidas += parseInt(span.textContent, 10);
    });

    mostradorRestantes.textContent = limiteMaximo - totalDosesPedidas;

    botoesMais.forEach(botao => {
        botao.disabled = totalDosesPedidas >= limiteMaximo;
    });

    botoesMenos.forEach(botao => {
        const quantidadeDesteTopping = parseInt(botao.nextElementSibling.textContent, 10);
        botao.disabled = quantidadeDesteTopping === 0;
    });
}

botoesMais.forEach(botao => {
    botao.addEventListener('click', function () {
        const spanQtd = this.previousElementSibling;
        spanQtd.textContent = parseInt(spanQtd.textContent, 10) + 1;
        gerirLimites();
    });
});

botoesMenos.forEach(botao => {
    botao.addEventListener('click', function () {
        const spanQtd = this.nextElementSibling;
        spanQtd.textContent = parseInt(spanQtd.textContent, 10) - 1;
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

/* =========================================
   Lista de Compras (Gaveta + LocalStorage + Toast)
   ========================================= */
const CHAVE_STORAGE = 'loja300_carrinho';
let carrinho = carregarCarrinhoGuardado();

const spanContador = document.getElementById('contador-carrinho');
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
    mostrarToast('Item adicionado à tua lista de compras');
}

function atualizarCarrinhoUI() {
    const totalItens = carrinho.reduce((soma, item) => soma + item.quantidade, 0);
    const valorTotal = carrinho.reduce((soma, item) => soma + (item.preco * item.quantidade), 0);

    spanContador.textContent = totalItens;
    gavetaValorTotal.textContent = valorTotal.toFixed(2) + '€';
    btnCheckout.disabled = carrinho.length === 0;

    if (carrinho.length === 0) {
        listaCarrinho.innerHTML = '<p class="carrinho-vazio">A tua lista de compras está vazia.</p>';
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

    const index = parseInt(botao.getAttribute('data-index'), 10);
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

const btnPedirAcai = document.getElementById('btn-pedir-acai');

btnPedirAcai.addEventListener('click', () => {
    const selecionado = getTamanhoSelecionado();
    const precoFinalAcai = precosTamanho[selecionado.value];

    const solidos = [];
    document.querySelectorAll('.linha-contador').forEach(linha => {
        const qtd = parseInt(linha.querySelector('.qtd-topping').textContent, 10);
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

/* =========================================
   Modal de Lista Final (Checklist + Copiar + WhatsApp)
   ========================================= */
const modalListaFinal = document.getElementById('modal-lista-final');
const resumoListaFinal = document.getElementById('resumo-lista-final');
const modalValorTotal = document.getElementById('modal-valor-total');
const btnFecharModal = document.getElementById('btn-fechar-modal');
const btnCopiarLista = document.getElementById('btn-copiar-lista');
const btnWhatsappLista = document.getElementById('btn-whatsapp-lista');

function gerarTextoLista() {
    const linhas = carrinho.map(item => {
        const subtotal = (item.preco * item.quantidade).toFixed(2);
        const extra = item.detalhes ? ` (${item.detalhes})` : '';
        return `- ${item.quantidade}x ${item.nome}${extra} — ${subtotal}€`;
    });

    const total = carrinho.reduce((soma, item) => soma + (item.preco * item.quantidade), 0).toFixed(2);
    return `Lista de Compras - Loja dos 300\n\n${linhas.join('\n')}\n\nTotal estimado: ${total}€`;
}

function copiarTexto(texto) {
    if (navigator.clipboard && window.isSecureContext) {
        return navigator.clipboard.writeText(texto);
    }

    const area = document.createElement('textarea');
    area.value = texto;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    document.execCommand('copy');
    document.body.removeChild(area);
    return Promise.resolve();
}

btnCheckout.addEventListener('click', () => {
    if (carrinho.length === 0) return;

    const total = carrinho.reduce((soma, item) => soma + (item.preco * item.quantidade), 0);
    modalValorTotal.textContent = total.toFixed(2) + '€';

    resumoListaFinal.innerHTML = carrinho.map(item => `
        <label class="item-checklist">
            <input type="checkbox">
            <span class="item-checklist-texto">
                <strong>${item.quantidade}x ${item.nome}</strong> — ${(item.preco * item.quantidade).toFixed(2)}€
                ${item.detalhes ? `<small>${item.detalhes}</small>` : ''}
            </span>
        </label>
    `).join('');

    fecharGaveta();
    modalListaFinal.classList.add('aberto');
});

function fecharModalLista() {
    modalListaFinal.classList.remove('aberto');
}

btnFecharModal.addEventListener('click', fecharModalLista);
modalListaFinal.addEventListener('click', event => {
    if (event.target === modalListaFinal) fecharModalLista();
});

btnCopiarLista.addEventListener('click', () => {
    copiarTexto(gerarTextoLista()).then(() => {
        mostrarToast('Lista copiada para a área de transferência');
    });
});

btnWhatsappLista.addEventListener('click', () => {
    const textoCodificado = encodeURIComponent(gerarTextoLista());
    window.open(`https://wa.me/?text=${textoCodificado}`, '_blank');
});

atualizarCarrinhoUI();
