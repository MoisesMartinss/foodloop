const me = FoodLoop.requireAuth();
const UI = window.FoodLoopUI;
const money = FoodLoop.formatCurrency;

if (me) {
    UI.setupPage({ active: document.body.dataset.active, account: document.body.dataset.account });
    render();
}

function render() {
    const buyer = FoodLoop.getBuyerImpact();
    const seller = FoodLoop.getSellerStats(7);
    const saved = buyer.items + seller.itemsSold + seller.itemsDonated;
    const firstOrder = FoodLoop.getOrdersForCurrentUser().slice(-1)[0];

    const goals = [
        ['bag', 'Primeiro resgate', 'Fez o primeiro pedido', buyer.orders >= 1],
        ['heart', 'Mão amiga', 'Doou o primeiro alimento', seller.itemsDonated >= 1],
        ['leaf', 'Salvador de alimentos', '10 itens salvos do desperdício', saved >= 10],
        ['coins', 'Bolso feliz', 'Economizou R$ 20 ou mais', buyer.economy >= 20],
        ['package', 'Vitrine ativa', 'Publicou 3 anúncios ou mais', seller.products >= 3],
        ['sparkles', 'Referência local', '50 itens salvos do desperdício', saved >= 50]
    ];

    document.getElementById('main').innerHTML = `
        <div class="account-head">
            <div>
                <h1>Meu impacto</h1>
                <p>Quanto você já ajudou a evitar o desperdício de alimentos.</p>
            </div>
        </div>

        <section class="impact-hero">
            <span class="ih-ic">${UI.icon('leaf')}</span>
            <div>
                <strong>${saved}</strong>
                <span>${saved === 1 ? 'alimento salvo' : 'alimentos salvos'} do desperdício com a sua participação</span>
                ${firstOrder ? `<small>Desde ${new Date(firstOrder.createdAt).toLocaleDateString('pt-BR')}</small>` : ''}
            </div>
        </section>

        <h2 class="block-title">Como comprador</h2>
        <div class="stat-grid">
            ${stat('bag', '', buyer.items, 'Itens resgatados')}
            ${stat('coins', 'blue', money(buyer.economy), 'Economia em relação ao preço original')}
            ${stat('heart', 'amber', buyer.donationsReceived, 'Doações recebidas')}
            ${stat('receipt', '', buyer.orders, 'Pedidos feitos')}
        </div>

        <h2 class="block-title">Como anunciante</h2>
        <div class="stat-grid">
            ${stat('tag', 'blue', seller.itemsSold, 'Itens vendidos')}
            ${stat('heart', 'amber', seller.itemsDonated, 'Itens doados')}
            ${stat('coins', '', money(seller.revenue), 'Recuperado com vendas')}
            ${stat('package', '', seller.products, 'Anúncios publicados')}
        </div>

        <section class="section-card">
            <h2>${UI.icon('sparkles')}Conquistas</h2>
            <div class="goals">${goals.map(([ic, title, text, ok]) => `
                <div class="goal ${ok ? 'is-done' : ''}">
                    <span class="g-ic">${UI.icon(ok ? ic : 'lock')}</span>
                    <div><strong>${title}</strong><span>${text}</span></div>
                    ${ok ? `<span class="badge badge-green">${UI.icon('check')}Conquistado</span>` : ''}
                </div>`).join('')}</div>
        </section>

        <p class="muted note">A economia considera a diferença entre o preço original informado pelo anunciante e o preço pago. Pedidos cancelados não entram na conta.</p>`;
}

function stat(icon, tone, value, label) {
    return `<div class="stat-card"><span class="ic ${tone}">${UI.icon(icon)}</span><strong>${value}</strong><span>${label}</span></div>`;
}
