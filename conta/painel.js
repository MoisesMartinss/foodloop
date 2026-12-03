const me = FoodLoop.requireAuth();
const UI = window.FoodLoopUI;
const e = FoodLoop.escapeHtml;
const money = FoodLoop.formatCurrency;

if (me) {
    UI.setupPage({ active: document.body.dataset.active, account: document.body.dataset.account });
    render();
}

function render() {
    const s = FoodLoop.getSellerStats(7);
    const orders = FoodLoop.getOrdersForSeller();
    const firstName = me.fullName.split(' ')[0];

    const alerts = [];
    if (s.ordersPending) alerts.push(['inbox', `${s.ordersPending} ${s.ordersPending === 1 ? 'pedido aguarda' : 'pedidos aguardam'} sua confirmação`, 'vendas.html', 'Ver pedidos']);
    if (s.lowStock.length) alerts.push(['alert', `${s.lowStock.length} ${s.lowStock.length === 1 ? 'anúncio está' : 'anúncios estão'} com estoque baixo`, 'anuncios.html?f=ativo', 'Repor estoque']);
    if (s.byStatus.esgotado) alerts.push(['package', `${s.byStatus.esgotado} ${s.byStatus.esgotado === 1 ? 'anúncio esgotado' : 'anúncios esgotados'}`, 'anuncios.html?f=esgotado', 'Gerenciar']);
    if (s.expiringSoon.length) alerts.push(['clock', `${s.expiringSoon.length} ${s.expiringSoon.length === 1 ? 'anúncio vence' : 'anúncios vencem'} em até 7 dias`, 'anuncios.html', 'Ver anúncios']);

    const main = document.getElementById('main');
    main.innerHTML = `
        <div class="account-head">
            <div>
                <h1>Olá, ${e(firstName)}!</h1>
                <p>Acompanhe suas vendas, doações e anúncios.</p>
            </div>
            <div class="actions">
                <a class="btn btn-secondary" href="../paginaInicial/paginaInicial.html">${UI.icon('compass')}Ver vitrine</a>
                <a class="btn btn-primary" href="../cadastroProduto/cadastroProduto.html">${UI.icon('plus')}Novo anúncio</a>
            </div>
        </div>

        ${alerts.length ? `<div class="alert-list">${alerts.map(([ic, text, href, cta]) => `
            <a class="alert-row" href="${href}">${UI.icon(ic)}<span>${text}</span><b>${cta}${UI.icon('chevronRight')}</b></a>`).join('')}</div>` : ''}

        <div class="stat-grid">
            ${stat('coins', '', money(s.revenue), 'Faturamento com vendas')}
            ${stat('tag', 'blue', s.itemsSold, 'Itens vendidos')}
            ${stat('heart', 'amber', s.itemsDonated, 'Itens doados')}
            ${stat('inbox', 'red', s.ordersOpen, 'Pedidos em andamento')}
        </div>

        <div class="grid-2">
            <section class="section-card">
                <div class="head-row"><h2>${UI.icon('chart')}Últimos 7 dias</h2><span class="muted" style="font-size:.86rem">itens por dia</span></div>
                ${chart(s.series)}
            </section>
            <section class="section-card">
                <div class="head-row"><h2>${UI.icon('package')}Seus anúncios</h2><a href="anuncios.html" class="btn btn-ghost btn-sm">Gerenciar</a></div>
                ${s.products ? `
                <div class="status-tiles">
                    ${tile('ativo', 'Ativos', s.byStatus.ativo, 'badge-green')}
                    ${tile('pausado', 'Pausados', s.byStatus.pausado, '')}
                    ${tile('esgotado', 'Esgotados', s.byStatus.esgotado, 'badge-urgent')}
                    ${tile('vencido', 'Vencidos', s.byStatus.vencido, 'badge-urgent')}
                </div>
                ${s.lowStock.length ? `<p class="mini-title">Estoque baixo</p><div class="mini-list">${s.lowStock.map((p) => `
                    <a href="anuncios.html?f=ativo" class="mini-row"><img src="${e(p.imagem)}" alt=""><span>${e(p.nome)}</span><b class="badge badge-urgent">Restam ${p.estoque}</b></a>`).join('')}</div>` : ''}`
                : UI.emptyState({ iconName: 'package', title: 'Nenhum anúncio ainda', text: 'Publique seu primeiro alimento para venda ou doação.', action: '<a class="btn btn-primary btn-sm" href="../cadastroProduto/cadastroProduto.html">Anunciar</a>' })}
            </section>
        </div>

        <section class="section-card">
            <div class="head-row"><h2>${UI.icon('inbox')}Pedidos recentes</h2><a href="vendas.html" class="btn btn-ghost btn-sm">Ver todos</a></div>
            ${orders.length ? `<div class="mini-orders">${orders.slice(0, 5).map((o) => `
                <a class="mini-order" href="vendas.html#${e(o.id)}">
                    ${UI.avatar(FoodLoop.getPublicProfile(o.userId) || { nome: o.customerName })}
                    <span class="mo-main"><strong>${e(o.customerName)}</strong><span>${e(o.id)} · ${UI.relativeTime(o.createdAt)} · ${o.items.reduce((n, i) => n + i.quantity, 0)} item(ns)</span></span>
                    ${UI.orderStatusBadge(o.status)}
                    <b class="mo-total">${o.total > 0 ? money(o.total) : 'Doação'}</b>
                </a>`).join('')}</div>`
            : UI.emptyState({ iconName: 'inbox', title: 'Nenhum pedido recebido', text: 'Quando alguém comprar ou reservar um anúncio seu, o pedido aparece aqui.' })}
        </section>`;
}

function stat(icon, tone, value, label) {
    return `<div class="stat-card"><span class="ic ${tone}">${UI.icon(icon)}</span><strong>${value}</strong><span>${label}</span></div>`;
}
function tile(filter, label, n, cls) {
    return `<a class="status-tile" href="anuncios.html?f=${filter}"><strong>${n}</strong><span class="badge ${cls}">${label}</span></a>`;
}

function chart(series) {
    const max = Math.max(1, ...series.map((d) => d.vendas + d.doacoes));
    const label = (iso) => {
        const [y, m, d] = iso.split('-').map(Number);
        return new Date(y, m - 1, d).toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '');
    };
    const cols = series.map((d) => {
        const total = d.vendas + d.doacoes;
        const h = (n) => `${Math.round((n / max) * 140)}px`;
        return `
            <div class="chart-col" tabindex="0" aria-label="${FoodLoop.formatDate(d.day)}: ${d.vendas} vendidos, ${d.doacoes} doados">
                <span class="tip">${FoodLoop.formatDate(d.day).slice(0, 5)} · ${d.vendas} vendidos · ${d.doacoes} doados</span>
                ${total ? `<span class="total">${total}</span>` : ''}
                <div class="stack">
                    ${d.vendas ? `<span class="seg v" style="height:${h(d.vendas)}"></span>` : ''}
                    ${d.doacoes ? `<span class="seg d" style="height:${h(d.doacoes)}"></span>` : ''}
                </div>
            </div>`;
    }).join('');
    return `
        <div class="chart">
            <div class="chart-legend"><span><i style="background:#3d8a26"></i>Vendidos</span><span><i style="background:#e89a1c"></i>Doados</span></div>
            <div class="chart-plot">${cols}</div>
            <div class="chart-x">${series.map((d) => `<span>${label(d.day)}</span>`).join('')}</div>
            <table class="sr-only"><caption>Itens por dia</caption><tr><th>Dia</th><th>Vendidos</th><th>Doados</th></tr>
            ${series.map((d) => `<tr><td>${FoodLoop.formatDate(d.day)}</td><td>${d.vendas}</td><td>${d.doacoes}</td></tr>`).join('')}</table>
        </div>`;
}
