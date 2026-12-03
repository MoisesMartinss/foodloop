const currentUser = FoodLoop.requireAuth();
const UI = window.FoodLoopUI;

if (currentUser) {
    UI.setupPage({ active: 'explorar' });

    const productId = new URLSearchParams(window.location.search).get('id');
    const product = productId ? FoodLoop.getProductById(productId) : null;

    if (!product) {
        document.querySelector('.product-layout').outerHTML = UI.emptyState({
            iconName: 'package',
            title: productId ? 'Anúncio não encontrado' : 'Nenhum anúncio selecionado',
            text: 'Ele pode ter sido removido. Que tal ver outros alimentos disponíveis?',
            action: '<a class="btn btn-primary" href="../paginaInicial/paginaInicial.html">Ir para a vitrine</a>'
        });
    } else {
        renderProduct(product);
        renderRelated(product);
    }
}

function renderProduct(product) {
    const donation = FoodLoop.isDonation(product);
    const status = FoodLoop.getProductStatus(product);
    const isOwner = product.vendedor.id === currentUser.id;
    const seller = FoodLoop.getPublicProfile(product.vendedor.id) || product.vendedor;
    const sellerUrl = `../perfilCliente/perfilCliente.html?id=${encodeURIComponent(product.vendedor.id)}`;

    document.title = `${product.nome} · FoodLoop`;

    const image = document.getElementById('produtoImagem');
    image.src = product.imagem;
    image.alt = product.nome;
    image.onerror = () => { image.onerror = null; image.src = '../fotos/placeholder-produto.svg'; };

    document.getElementById('mediaBadges').innerHTML = UI.typeBadge(product);
    document.getElementById('favSlot').outerHTML = UI.favButton(product);
    UI.bindFavorites(document.querySelector('.product-media'));

    document.getElementById('produtoCategoria').textContent = FoodLoop.CATEGORIES[product.categoria] || 'Outros';
    document.getElementById('produtoBadges').innerHTML = [
        isOwner ? UI.statusBadge(product) : '',
        UI.expiryBadge(product.validade),
        UI.stockNote(product),
        product.delivery === 'sim'
            ? `<span class="badge badge-green">${UI.icon('truck')}Com entrega</span>`
            : `<span class="badge">${UI.icon('store')}Retirada no local</span>`
    ].join('');

    document.getElementById('produtoNome').textContent = product.nome;
    document.getElementById('produtoMarca').textContent = product.marca;
    document.getElementById('precoLabel').textContent = donation ? 'Doação' : 'Preço por unidade';
    document.getElementById('produtoPreco').innerHTML = UI.priceHtml(product, true);
    document.querySelector('.price-row').classList.toggle('is-donation', donation);
    const off = FoodLoop.discountPercent(product);
    if (off) {
        const pill = document.getElementById('offPill');
        pill.textContent = `-${off}%`;
        pill.hidden = false;
    }
    if (product.descricao) {
        const d = document.getElementById('produtoDescricao');
        d.textContent = product.descricao;
        d.hidden = false;
    }

    document.getElementById('produtoCidade').textContent = product.cidade;
    document.getElementById('produtoEstado').textContent = product.estado;
    document.getElementById('produtoDelivery').textContent = product.delivery === 'sim' ? 'O anunciante faz entrega' : 'Retirada com o anunciante';
    const days = UI.daysUntil(product.validade);
    let validityText = FoodLoop.formatDate(product.validade);
    if (days !== null && days >= 0 && days <= 30) validityText += ` (${days === 0 ? 'hoje' : `em ${days} ${days === 1 ? 'dia' : 'dias'}`})`;
    document.getElementById('produtoValidade').textContent = validityText;
    document.getElementById('produtoEstoque').textContent = product.estoque > 0
        ? `${product.estoque} ${product.estoque === 1 ? 'unidade' : 'unidades'}` : 'Esgotado';

    // Anunciante
    document.getElementById('sellerAvatar').outerHTML = UI.avatar(seller);
    const sellerLink = document.getElementById('vendedorLink');
    sellerLink.textContent = seller.nome;
    sellerLink.href = sellerUrl;
    document.getElementById('sellerCity').textContent = `${seller.cidade} - ${seller.estado}`;
    document.getElementById('messageLink').href =
        `../conta/mensagens.html?com=${encodeURIComponent(product.vendedor.id)}&produto=${encodeURIComponent(product.id)}`;

    if (isOwner) {
        document.getElementById('buyBox').hidden = true;
        document.getElementById('ownBox').hidden = false;
        document.getElementById('editLink').href = `../cadastroProduto/cadastroProduto.html?id=${encodeURIComponent(product.id)}`;
        document.getElementById('messageLink').hidden = true;
        return;
    }

    if (status !== 'ativo') {
        document.getElementById('buyBox').hidden = true;
        const note = document.getElementById('unavailableNote');
        note.textContent = {
            esgotado: 'Este anúncio está esgotado no momento. Salve nos favoritos ou fale com o anunciante.',
            pausado: 'Este anúncio está pausado pelo anunciante.',
            vencido: 'Este alimento passou da validade e não pode mais ser pedido.'
        }[status];
        note.hidden = false;
        return;
    }

    let quantity = 1;
    const maxQuantity = Math.min(FoodLoop.MAX_PER_ITEM, product.estoque);
    const qtyValue = document.getElementById('qtyValue');
    const minus = document.getElementById('qtyMinus');
    const plus = document.getElementById('qtyPlus');
    const syncQty = () => {
        qtyValue.textContent = quantity;
        minus.disabled = quantity <= 1;
        plus.disabled = quantity >= maxQuantity;
    };
    minus.addEventListener('click', () => { quantity = Math.max(1, quantity - 1); syncQty(); });
    plus.addEventListener('click', () => { quantity = Math.min(maxQuantity, quantity + 1); syncQty(); });
    syncQty();

    const button = document.getElementById('comprarButton');
    if (donation) {
        button.classList.remove('btn-primary');
        button.classList.add('btn-amber');
        button.querySelector('.txt').textContent = 'Quero esta doação';
    }

    let added = false;
    button.addEventListener('click', () => {
        if (added) { window.location.href = '../carrinhoCompra/carrinhoCompra.html'; return; }
        try {
            FoodLoop.addToCart(product.id, quantity);
            UI.updateBadges();
            UI.toast(donation ? 'Doação adicionada ao carrinho' : 'Adicionado ao carrinho', 'cart');
            button.querySelector('.txt').textContent = 'Ver carrinho';
            added = true;
        } catch (err) {
            UI.toast(err.message, 'alert');
        }
    });
}

function renderRelated(product) {
    const related = FoodLoop.getProducts()
        .filter((c) => c.id !== product.id && FoodLoop.isAvailable(c))
        .sort((a, b) => {
            const score = (c) => (c.categoria === product.categoria ? 3 : 0) + (c.estado === product.estado ? 2 : 0) +
                (FoodLoop.isDonation(c) === FoodLoop.isDonation(product) ? 1 : 0);
            return score(b) - score(a);
        })
        .slice(0, 4);
    if (related.length === 0) return;
    const grid = document.getElementById('relatedGrid');
    related.forEach((item) => grid.appendChild(UI.productCard(item)));
    UI.bindFavorites(grid);
    document.getElementById('relatedSection').hidden = false;
}
