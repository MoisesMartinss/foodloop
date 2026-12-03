const me = FoodLoop.requireAuth();
const UI = window.FoodLoopUI;

const TABS = [
    ['aberto', 'Em andamento', (o) => ['pendente', 'confirmado', 'pronto'].includes(o.status)],
    ['concluido', 'Concluídos', (o) => o.status === 'concluido'],
    ['cancelado', 'Cancelados', (o) => o.status === 'cancelado'],
    ['todos', 'Todos', () => true]
];
let tab = 'aberto';

if (me) {
    UI.setupPage({ active: document.body.dataset.active, account: document.body.dataset.account });
    document.getElementById('main').innerHTML = `
        <div class="account-head">
            <div>
                <h1>Pedidos recebidos</h1>
                <p>Confirme, prepare e entregue os pedidos feitos nos seus anúncios.</p>
            </div>
        </div>
        <div class="toolbar"><div class="pill-tabs" id="tabs" role="tablist" aria-label="Filtrar pedidos"></div></div>
        <div id="list"></div>`;
    if (location.hash) {
        const o = FoodLoop.getOrdersForSeller().find((x) => `#${x.id}` === decodeURIComponent(location.hash));
        if (o && !TABS[0][2](o)) tab = 'todos';
    }
    render();
}

function render() {
    const orders = FoodLoop.getOrdersForSeller();
    document.getElementById('tabs').innerHTML = TABS.map(([k, label, fn]) => `
        <button type="button" class="pill-tab ${tab === k ? 'is-active' : ''}" role="tab" aria-selected="${tab === k}" data-t="${k}">${label} <span class="n">${orders.filter(fn).length}</span></button>`).join('');
    document.querySelectorAll('#tabs [data-t]').forEach((b) => b.addEventListener('click', () => { tab = b.dataset.t; render(); }));

    const fn = TABS.find(([k]) => k === tab)[2];
    const list = document.getElementById('list');
    const items = orders.filter(fn);
    list.innerHTML = items.length
        ? items.map((o) => OrderUI.box(o, 'seller')).join('')
        : UI.emptyState({ iconName: 'inbox', title: tab === 'aberto' ? 'Nenhum pedido em andamento' : 'Nenhum pedido aqui',
            text: 'Os pedidos feitos nos seus anúncios aparecem nesta página.' });
    OrderUI.bind(list, () => { render(); UI.updateBadges(); });
}
