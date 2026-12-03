const me = FoodLoop.requireAuth();
const UI = window.FoodLoopUI;
const e = FoodLoop.escapeHtml;

const FILTERS = [
    ['todos', 'Todos'], ['ativo', 'Ativos'], ['pausado', 'Pausados'], ['esgotado', 'Esgotados'], ['vencido', 'Vencidos']
];
const state = { filter: new URLSearchParams(location.search).get('f') || 'todos', q: '' };

if (me) {
    UI.setupPage({ active: document.body.dataset.active, account: document.body.dataset.account });
    document.getElementById('main').innerHTML = `
        <div class="account-head">
            <div>
                <h1>Meus anúncios</h1>
                <p>Edite, pause, ajuste o estoque ou exclua seus anúncios.</p>
            </div>
            <div class="actions"><a class="btn btn-primary" href="../cadastroProduto/cadastroProduto.html">${UI.icon('plus')}Novo anúncio</a></div>
        </div>
        <div class="toolbar">
            <div class="pill-tabs" id="tabs" role="tablist" aria-label="Filtrar por situação"></div>
            <div class="input-icon toolbar-search">
                ${UI.icon('search')}
                <label for="q" class="sr-only">Buscar nos meus anúncios</label>
                <input type="search" id="q" class="input" placeholder="Buscar anúncio">
            </div>
        </div>
        <div class="row-list" id="list"></div>`;
    document.getElementById('q').addEventListener('input', (ev) => { state.q = ev.target.value.trim().toLowerCase(); render(); });
    render();
}

function render() {
    const all = FoodLoop.getProductsBySeller(me.id)
        .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    const count = (f) => (f === 'todos' ? all.length : all.filter((p) => FoodLoop.getProductStatus(p) === f).length);

    document.getElementById('tabs').innerHTML = FILTERS.map(([f, label]) => `
        <button type="button" class="pill-tab ${state.filter === f ? 'is-active' : ''}" role="tab" aria-selected="${state.filter === f}" data-f="${f}">
            ${label} <span class="n">${count(f)}</span></button>`).join('');
    document.querySelectorAll('#tabs [data-f]').forEach((b) => b.addEventListener('click', () => {
        state.filter = b.dataset.f;
        history.replaceState(null, '', `?f=${state.filter}`);
        render();
    }));

    const items = all.filter((p) =>
        (state.filter === 'todos' || FoodLoop.getProductStatus(p) === state.filter) &&
        (!state.q || p.nome.toLowerCase().includes(state.q) || p.marca.toLowerCase().includes(state.q)));

    const list = document.getElementById('list');
    if (!all.length) {
        list.innerHTML = UI.emptyState({ iconName: 'package', title: 'Você ainda não anunciou nada',
            text: 'Tem algum alimento embalado sobrando? Venda ou doe para alguém perto de você.',
            action: '<a class="btn btn-primary" href="../cadastroProduto/cadastroProduto.html">Criar primeiro anúncio</a>' });
        return;
    }
    if (!items.length) {
        list.innerHTML = UI.emptyState({ iconName: 'search', title: 'Nenhum anúncio neste filtro' });
        return;
    }

    list.innerHTML = items.map(row).join('');
    bind(list);
}

function row(p) {
    const st = FoodLoop.getProductStatus(p);
    const url = `../comprarProduto/comprarProduto.html?id=${encodeURIComponent(p.id)}`;
    const id = e(p.id);
    return `
        <article class="row-item ${st !== 'ativo' ? 'is-muted' : ''}" data-id="${id}">
            <a class="thumb" href="${url}"><img src="${e(p.imagem)}" alt="" onerror="this.onerror=null;this.src='../fotos/placeholder-produto.svg'"></a>
            <div class="info">
                <h3><a href="${url}">${e(p.nome)}</a></h3>
                <span class="sub">${e(FoodLoop.CATEGORIES[p.categoria] || 'Outros')} · ${FoodLoop.isDonation(p) ? 'Grátis' : FoodLoop.formatCurrency(p.preco)} · ${e(p.cidade)} - ${e(p.estado)}</span>
                <div class="badges">${UI.statusBadge(p)}${UI.typeBadge(p)}${UI.expiryBadge(p.validade)}</div>
            </div>
            <div class="side">
                <div class="stock-ctl">
                    <span>Estoque</span>
                    <div class="qty-stepper">
                        <button type="button" data-act="minus" aria-label="Diminuir estoque de ${e(p.nome)}" ${p.estoque <= 0 ? 'disabled' : ''}>−</button>
                        <input type="number" min="0" max="999" value="${p.estoque}" data-act="stock" aria-label="Estoque de ${e(p.nome)}">
                        <button type="button" data-act="plus" aria-label="Aumentar estoque de ${e(p.nome)}">+</button>
                    </div>
                </div>
                <div class="side-actions">
                    <a class="btn btn-secondary btn-sm" href="../cadastroProduto/cadastroProduto.html?id=${encodeURIComponent(p.id)}">${UI.icon('edit')}Editar</a>
                    ${st === 'vencido' ? '' : (p.status === 'pausado'
                        ? `<button type="button" class="btn btn-secondary btn-sm" data-act="resume">${UI.icon('play')}Reativar</button>`
                        : `<button type="button" class="btn btn-secondary btn-sm" data-act="pause">${UI.icon('pause')}Pausar</button>`)}
                    <button type="button" class="btn btn-danger-ghost btn-sm" data-act="delete" aria-label="Excluir ${e(p.nome)}">${UI.icon('trash')}</button>
                </div>
            </div>
        </article>`;
}

function bind(list) {
    list.querySelectorAll('.row-item').forEach((el) => {
        const id = el.dataset.id;
        const input = el.querySelector('[data-act="stock"]');
        const save = (v) => {
            try {
                const p = FoodLoop.setStock(id, v);
                UI.toast(p.estoque === 0 ? 'Anúncio marcado como esgotado' : `Estoque atualizado: ${p.estoque}`, 'package');
                render();
            } catch (err) { UI.toast(err.message, 'alert'); }
        };
        el.querySelector('[data-act="minus"]').addEventListener('click', () => save(Number(input.value) - 1));
        el.querySelector('[data-act="plus"]').addEventListener('click', () => save(Number(input.value) + 1));
        input.addEventListener('change', () => save(input.value));

        const pause = el.querySelector('[data-act="pause"]');
        if (pause) pause.addEventListener('click', () => { FoodLoop.setProductStatus(id, 'pausado'); UI.toast('Anúncio pausado: não aparece mais na vitrine', 'pause'); render(); });
        const resume = el.querySelector('[data-act="resume"]');
        if (resume) resume.addEventListener('click', () => { FoodLoop.setProductStatus(id, 'ativo'); UI.toast('Anúncio reativado'); render(); });

        el.querySelector('[data-act="delete"]').addEventListener('click', async () => {
            const ok = await UI.confirmDialog({ title: 'Excluir anúncio?', text: 'Ele sai da vitrine e dos carrinhos. Pedidos já feitos continuam no histórico.', confirm: 'Excluir', danger: true });
            if (!ok) return;
            FoodLoop.deleteProduct(id);
            UI.updateBadges();
            UI.toast('Anúncio excluído', 'trash');
            render();
        });
    });
}
