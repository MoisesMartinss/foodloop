const me = FoodLoop.requireAuth();
const UI = window.FoodLoopUI;

if (me) {
    UI.setupPage({ active: document.body.dataset.active, account: document.body.dataset.account });
    document.getElementById('main').innerHTML = `
        <div class="account-head">
            <div>
                <h1>Favoritos</h1>
                <p>Alimentos que você salvou para ver depois.</p>
            </div>
        </div>
        <div class="product-grid" id="grid"></div>`;
    render();
}

function render() {
    const grid = document.getElementById('grid');
    const items = FoodLoop.getFavorites()
        .sort((a, b) => Number(FoodLoop.isAvailable(b)) - Number(FoodLoop.isAvailable(a)));
    grid.innerHTML = '';
    if (!items.length) {
        grid.innerHTML = UI.emptyState({ iconName: 'heart', title: 'Nenhum favorito ainda',
            text: 'Toque no coração dos produtos na vitrine para salvá-los aqui.',
            action: '<a class="btn btn-primary" href="../paginaInicial/paginaInicial.html">Explorar alimentos</a>' });
        return;
    }
    items.forEach((p) => grid.appendChild(UI.productCard(p)));
    UI.bindFavorites(grid, (id, on) => { if (!on) render(); });
}
