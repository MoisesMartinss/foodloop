const me = FoodLoop.requireAuth();
const UI = window.FoodLoopUI;

const TABS = [
    ['aberto', 'Em andamento', (o) => ['pendente', 'confirmado', 'pronto'].includes(o.status)],
    ['concluido', 'Concluídos', (o) => o.status === 'concluido'],
    ['cancelado', 'Cancelados', (o) => o.status === 'cancelado'],
    ['todos', 'Todos', () => true]
];
let tab = 'todos';

if (me) {
    UI.setupPage({ active: document.body.dataset.active, account: document.body.dataset.account });
    document.getElementById('main').innerHTML = `
        <div class="account-head">
            <div>
                <h1>Minhas compras</h1>
                <p>Acompanhe seus pedidos e reservas de doação.</p>
            </div>
            <div class="actions"><a class="btn btn-secondary" href="../paginaInicial/paginaInicial.html">${UI.icon('compass')}Explorar alimentos</a></div>
        </div>
        <div class="toolbar"><div class="pill-tabs" id="tabs" role="tablist" aria-label="Filtrar pedidos"></div></div>
        <div id="list"></div>`;
    render();
}

function render() {
    const orders = FoodLoop.getOrdersForCurrentUser();
    document.getElementById('tabs').innerHTML = TABS.map(([k, label, fn]) => `
        <button type="button" class="pill-tab ${tab === k ? 'is-active' : ''}" role="tab" aria-selected="${tab === k}" data-t="${k}">${label} <span class="n">${orders.filter(fn).length}</span></button>`).join('');
    document.querySelectorAll('#tabs [data-t]').forEach((b) => b.addEventListener('click', () => { tab = b.dataset.t; render(); }));

    const fn = TABS.find(([k]) => k === tab)[2];
    const list = document.getElementById('list');
    const items = orders.filter(fn);
    list.innerHTML = items.length
        ? items.map((o) => OrderUI.box(o, 'buyer')).join('')
        : UI.emptyState({ iconName: 'bag', title: 'Nenhum pedido aqui',
            text: 'Quando você comprar ou reservar uma doação, o pedido aparece nesta página.',
            action: '<a class="btn btn-primary" href="../paginaInicial/paginaInicial.html">Explorar alimentos</a>' });
    OrderUI.bind(list, render);
}
