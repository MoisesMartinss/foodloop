const currentUser = FoodLoop.requireAuth();
const UI = window.FoodLoopUI;
const e = FoodLoop.escapeHtml;

if (currentUser) {
    const params = new URLSearchParams(window.location.search);
    let profile = null;
    if (params.get('id')) profile = FoodLoop.getPublicProfile(params.get('id'));
    else if (params.get('vendedor')) profile = FoodLoop.findSellerByName(params.get('vendedor'));
    else profile = FoodLoop.getPublicProfile(currentUser.id);

    const isOwn = profile && profile.id === currentUser.id;
    UI.setupPage({ active: isOwn ? 'conta' : 'explorar', account: '' });

    const container = document.querySelector('.perfil-container');
    if (!profile) {
        container.innerHTML = UI.emptyState({
            iconName: 'user', title: 'Perfil não encontrado', text: 'Talvez este anunciante não tenha mais anúncios.',
            action: '<a class="btn btn-primary" href="../paginaInicial/paginaInicial.html">Voltar para a vitrine</a>'
        });
    } else {
        render(container, profile, isOwn);
    }
}

function render(container, profile, isOwn) {
    document.title = `${profile.nome} · FoodLoop`;
    const all = FoodLoop.getProductsBySeller(profile.id);
    const available = all.filter(FoodLoop.isAvailable);
    const donations = available.filter(FoodLoop.isDonation).length;
    const isCompany = profile.accountType === 'pj';

    container.innerHTML = `
        <a class="back-link" href="javascript:history.back()">${UI.icon('arrowLeft')}Voltar</a>

        <section class="card profile-head">
            <div class="profile-cover"></div>
            <div class="profile-body">
                ${UI.avatar(profile, 'avatar-lg')}
                <div class="profile-id">
                    <h1>${e(profile.nome)}</h1>
                    <div class="badges">
                        ${profile.accountType ? `<span class="badge badge-green">${UI.icon(isCompany ? 'building' : 'user')}${isCompany ? 'Empresa' : 'Pessoa física'}</span>` : ''}
                        <span class="badge">${UI.icon('pin')}${e(profile.cidade)} - ${e(profile.estado)}</span>
                        ${all.some(FoodLoop.isDonation) ? `<span class="badge badge-donation">${UI.icon('heart')}Doador</span>` : ''}
                    </div>
                </div>
                <div class="profile-actions">
                    ${isOwn
                        ? `<a class="btn btn-secondary" href="../conta/perfil.html">${UI.icon('edit')}Editar perfil</a>
                           <a class="btn btn-primary" href="../conta/painel.html">${UI.icon('grid')}Ir para o painel</a>`
                        : `<a class="btn btn-primary" href="../conta/mensagens.html?com=${encodeURIComponent(profile.id)}">${UI.icon('message')}Enviar mensagem</a>`}
                </div>
            </div>
        </section>

        <div class="profile-grid">
            <aside>
                <div class="stats-row">
                    <div><strong>${available.length}</strong><span>disponíveis</span></div>
                    <div><strong>${available.length - donations}</strong><span>à venda</span></div>
                    <div><strong>${donations}</strong><span>doações</span></div>
                </div>
                <div class="card side-card">
                    <h2>Sobre</h2>
                    <p class="bio">${profile.bio ? e(profile.bio) : '<span class="muted">Nenhuma descrição informada.</span>'}</p>
                    <ul class="info-list">
                        <li><span class="ic">${UI.icon('phone')}</span><div><span class="k">Telefone</span><span class="v">${e(profile.telefone || '—')}</span></div></li>
                        <li><span class="ic">${UI.icon('pin')}</span><div><span class="k">Cidade</span><span class="v">${e(profile.cidade)} - ${e(profile.estado)}</span></div></li>
                        ${profile.createdAt ? `<li><span class="ic">${UI.icon('calendar')}</span><div><span class="k">No FoodLoop desde</span><span class="v">${new Date(profile.createdAt).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}</span></div></li>` : ''}
                    </ul>
                </div>
            </aside>

            <section>
                <div class="tabs"><span class="tab is-active">${UI.icon('package')}Anúncios disponíveis <span class="count">${available.length}</span></span></div>
                <div id="grid"></div>
            </section>
        </div>`;

    const grid = container.querySelector('#grid');
    if (!available.length) {
        grid.innerHTML = UI.emptyState({
            iconName: 'package', title: 'Nenhum anúncio disponível',
            text: isOwn ? 'Seus anúncios ativos e com estoque aparecem aqui.' : 'Este anunciante não tem alimentos disponíveis no momento.',
            action: isOwn ? '<a class="btn btn-primary" href="../cadastroProduto/cadastroProduto.html">Novo anúncio</a>' : ''
        });
        return;
    }
    grid.className = 'product-grid';
    available.forEach((p) => grid.appendChild(UI.productCard(p)));
    UI.bindFavorites(grid);
}
