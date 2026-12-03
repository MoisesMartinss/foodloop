/* ==========================================================================
   FoodLoop — componentes de interface compartilhados
   - ícones SVG
   - cabeçalho, barra inferior (mobile) e rodapé
   - menu da conta, card de produto, selos, toast e diálogo
   Depende de shared/app.js (window.FoodLoop).
   ========================================================================== */
(function () {
    'use strict';

    const ICON_PATHS = {
        compass: '<circle cx="12" cy="12" r="10"/><path d="m16.24 7.76-2.12 6.36-6.36 2.12 2.12-6.36z"/>',
        plus: '<path d="M12 5v14M5 12h14"/>',
        cart: '<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>',
        user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
        logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
        pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
        truck: '<path d="M1 3h15v13H1zM16 8h4l3 3v5h-7z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>',
        calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
        heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
        gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
        tag: '<path d="M20.59 13.41 13.42 20.58a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82Z"/><circle cx="7" cy="7" r="1.5"/>',
        arrowLeft: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
        arrowRight: '<path d="M5 12h14M12 5l7 7-7 7"/>',
        check: '<path d="M20 6 9 17l-5-5"/>',
        checkCircle: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
        message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
        store: '<path d="M3 9 4.5 4h15L21 9"/><path d="M3 9h18v2a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0Z"/><path d="M5 13v8h14v-8M10 21v-5h4v5"/>',
        package: '<path d="M16.5 9.4 7.55 4.24"/><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="M3.27 6.96 12 12.01l8.73-5.05M12 22.08V12"/>',
        leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
        clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
        phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
        mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
        filter: '<path d="M22 3H2l8 9.46V19l4 2v-8.54z"/>',
        x: '<path d="M18 6 6 18M6 6l12 12"/>',
        trash: '<path d="M3 6h18M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>',
        image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
        upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
        building: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/>',
        receipt: '<path d="M4 2v20l3-2 3 2 3-2 3 2 3-2 3 2V2l-3 2-3-2-3 2-3-2-3 2Z"/><path d="M8 8h8M8 12h8M8 16h5"/>',
        search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
        send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
        sparkles: '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/>',
        lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
        wallet: '<path d="M20 12V8H6a2 2 0 0 1 0-4h12v4"/><path d="M4 6v12a2 2 0 0 0 2 2h14v-4"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/>',
        menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
        edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
        pause: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
        play: '<path d="m6 3 14 9-14 9Z"/>',
        grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
        inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11Z"/>',
        chart: '<path d="M3 3v18h18"/><path d="M7 16v-5M12 16V8M17 16v-8"/>',
        bag: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18M16 10a4 4 0 0 1-8 0"/>',
        settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/>',
        eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12Z"/><circle cx="12" cy="12" r="3"/>',
        chevronDown: '<path d="m6 9 6 6 6-6"/>',
        chevronRight: '<path d="m9 18 6-6-6-6"/>',
        minus: '<path d="M5 12h14"/>',
        alert: '<path d="m10.29 3.86-8.2 14.18A2 2 0 0 0 3.82 21h16.36a2 2 0 0 0 1.73-2.96l-8.2-14.18a2 2 0 0 0-3.42 0Z"/><path d="M12 9v4M12 17h.01"/>',
        layers: '<path d="m12 2 10 5-10 5L2 7Z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/>',
        external: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14 21 3"/>',
        coins: '<circle cx="8" cy="8" r="6"/><path d="M18.09 10.37A6 6 0 1 1 10.34 18M7 6h1v4M16.71 13.88l.7.71-2.82 2.82"/>'

    };

    function icon(name, extraClass = '') {
        const paths = ICON_PATHS[name] || '';
        return `<svg class="icon ${extraClass}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
    }

    const e = (v) => FoodLoop.escapeHtml(v);
    const BASE = '..';

    const UFS = ['AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'];

    function fillUfSelect(select, { placeholder = 'UF', selected = '' } = {}) {
        if (!select) return;
        select.innerHTML = `<option value="">${placeholder}</option>` +
            UFS.map((uf) => `<option value="${uf}" ${uf === selected ? 'selected' : ''}>${uf}</option>`).join('');
    }

    function fillCategorySelect(select, { placeholder = 'Selecione', selected = '' } = {}) {
        if (!select) return;
        select.innerHTML = `<option value="">${placeholder}</option>` +
            Object.entries(FoodLoop.CATEGORIES).map(([k, v]) => `<option value="${k}" ${k === selected ? 'selected' : ''}>${v}</option>`).join('');
    }

    function initials(name) {
        const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
        if (parts.length === 0) return '?';
        const first = parts[0][0];
        const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
        return (first + last).toUpperCase();
    }

    /** Avatar com foto (se houver) ou iniciais. `who` aceita usuário (fullName/avatar) ou perfil público (nome/foto). */
    function avatar(who, cls = '') {
        const name = who ? (who.fullName || who.nome) : '';
        const photo = who ? (who.avatar || who.foto) : '';
        if (photo) return `<span class="avatar ${cls}"><img src="${e(photo)}" alt=""></span>`;
        return `<span class="avatar ${cls}">${e(initials(name))}</span>`;
    }

    /* ---------- contadores ---------- */
    function counts() {
        const user = FoodLoop.getCurrentUser();
        if (!user) return { cart: 0, unread: 0, favorites: 0, pendingSales: 0, myProducts: 0 };
        return {
            cart: FoodLoop.getCartCount(),
            unread: FoodLoop.getUnreadCount(),
            favorites: FoodLoop.getFavoriteIds().length,
            pendingSales: FoodLoop.getOrdersForSeller().filter((o) => o.status === 'pendente').length,
            myProducts: FoodLoop.getProductsBySeller(user.id).length
        };
    }
    const badge = (n, cls = '') => `<span class="count-badge ${cls}" data-count="${n}">${n || ''}</span>`;

    function updateBadges() {
        const c = counts();
        document.querySelectorAll('[data-badge]').forEach((el) => {
            const n = c[el.dataset.badge] || 0;
            el.dataset.count = n;
            el.textContent = n || '';
        });
    }

    /* ---------- menu da conta ---------- */
    const ACCOUNT_MENU = [
        { group: 'Vendas e doações', items: [
            { key: 'painel', label: 'Painel', icon: 'grid', href: 'conta/painel.html' },
            { key: 'anuncios', label: 'Meus anúncios', icon: 'package', href: 'conta/anuncios.html', badge: 'myProducts', muted: true },
            { key: 'vendas', label: 'Pedidos recebidos', icon: 'inbox', href: 'conta/vendas.html', badge: 'pendingSales' }
        ] },
        { group: 'Compras', items: [
            { key: 'compras', label: 'Minhas compras', icon: 'bag', href: 'conta/compras.html' },
            { key: 'favoritos', label: 'Favoritos', icon: 'heart', href: 'conta/favoritos.html', badge: 'favorites', muted: true },
            { key: 'impacto', label: 'Meu impacto', icon: 'leaf', href: 'conta/impacto.html' }
        ] },
        { group: 'Conta', items: [
            { key: 'mensagens', label: 'Mensagens', icon: 'message', href: 'conta/mensagens.html', badge: 'unread' },
            { key: 'perfil', label: 'Editar perfil', icon: 'settings', href: 'conta/perfil.html' },
            { key: 'publico', label: 'Meu perfil público', icon: 'eye', href: 'perfilCliente/perfilCliente.html' }
        ] }
    ];

    function menuLinks(active, c, cls) {
        return ACCOUNT_MENU.map((g) => `
            <div class="${cls}-group">
                <p class="${cls}-title">${g.group}</p>
                ${g.items.map((it) => `
                    <a href="${BASE}/${it.href}" class="${cls}-link ${it.key === active ? 'is-active' : ''}" ${it.key === active ? 'aria-current="page"' : ''}>
                        ${icon(it.icon)}<span>${it.label}</span>
                        ${it.badge ? `<span class="count-badge ${it.muted ? 'muted' : ''}" data-badge="${it.badge}" data-count="${c[it.badge]}">${c[it.badge] || ''}</span>` : ''}
                    </a>`).join('')}
            </div>`).join('');
    }

    /* ---------- cabeçalho / rodapé ---------- */
    function renderHeader(active, accountKey) {
        const user = FoodLoop.getCurrentUser();
        const c = counts();
        const navLink = (key, href, iconName, label, badgeKey, extra = '') => `
            <a class="nav-link ${extra} ${active === key ? 'is-active' : ''}" href="${BASE}/${href}" title="${label}" ${active === key ? 'aria-current="page"' : ''}>
                ${icon(iconName)}<span class="label">${label}</span>
                ${badgeKey ? `<span class="count-badge" data-badge="${badgeKey}" data-count="${c[badgeKey]}">${c[badgeKey] || ''}</span>` : ''}
            </a>`;

        const header = document.createElement('header');
        header.className = 'site-header';
        header.innerHTML = `
            <div class="container">
                <a class="brand" href="${BASE}/paginaInicial/paginaInicial.html" aria-label="FoodLoop — página inicial">
                    <img src="${BASE}/fotos/logo-mark.png" alt="">
                    <span>Food<b>Loop</b></span>
                </a>
                <nav class="main-nav" aria-label="Principal">
                    ${navLink('explorar', 'paginaInicial/paginaInicial.html', 'compass', 'Explorar', null, 'hide-mobile')}
                    ${navLink('anunciar', 'cadastroProduto/cadastroProduto.html', 'plus', 'Anunciar', null, 'hide-mobile')}
                    <span class="nav-sep hide-mobile"></span>
                    ${navLink('favoritos', 'conta/favoritos.html', 'heart', 'Favoritos', null, 'icon-only hide-mobile')}
                    ${navLink('mensagens', 'conta/mensagens.html', 'message', 'Mensagens', 'unread', 'icon-only')}
                    ${navLink('carrinho', 'carrinhoCompra/carrinhoCompra.html', 'cart', 'Carrinho', 'cart', 'icon-only hide-mobile')}
                    ${user ? `
                    <div class="user-menu">
                        <button type="button" class="user-chip" id="userMenuButton" aria-haspopup="true" aria-expanded="false" aria-controls="userMenu">
                            ${avatar(user)}
                            <span class="hide-mobile">${e(user.fullName.split(' ')[0])}</span>
                            ${icon('chevronDown', 'chev hide-mobile')}
                        </button>
                        <div class="user-dropdown" id="userMenu" hidden>
                            <div class="ud-head">
                                ${avatar(user, 'avatar-md')}
                                <div><strong>${e(user.fullName)}</strong><span>${e(user.email)}</span>
                                <span class="badge ${user.accountType === 'pj' ? 'badge-donation' : 'badge-green'}">${user.accountType === 'pj' ? 'Empresa' : 'Pessoa física'}</span></div>
                            </div>
                            <div class="ud-links">${menuLinks(accountKey, c, 'ud')}</div>
                            <button type="button" class="ud-logout" data-logout>${icon('logout')}Sair</button>
                        </div>
                    </div>` : ''}
                </nav>
            </div>`;
        document.body.prepend(header);

        const bottom = document.createElement('nav');
        bottom.className = 'bottom-nav';
        bottom.setAttribute('aria-label', 'Navegação');
        const bn = (key, href, iconName, label, badgeKey, extra = '') => `
            <a href="${BASE}/${href}" class="${extra} ${active === key ? 'is-active' : ''}">${icon(iconName)}${label}
            ${badgeKey ? `<span class="count-badge" data-badge="${badgeKey}" data-count="${c[badgeKey]}">${c[badgeKey] || ''}</span>` : ''}</a>`;
        bottom.innerHTML =
            bn('explorar', 'paginaInicial/paginaInicial.html', 'compass', 'Explorar') +
            bn('favoritos', 'conta/favoritos.html', 'heart', 'Favoritos') +
            bn('anunciar', 'cadastroProduto/cadastroProduto.html', 'plus', 'Anunciar', null, 'is-primary') +
            bn('carrinho', 'carrinhoCompra/carrinhoCompra.html', 'cart', 'Carrinho', 'cart') +
            bn('conta', 'conta/painel.html', 'user', 'Conta', 'pendingSales');
        document.body.appendChild(bottom);
        document.body.classList.add('has-bottom-nav');

        // Menu do usuário
        const button = header.querySelector('#userMenuButton');
        const menu = header.querySelector('#userMenu');
        if (button && menu) {
            const close = () => { menu.hidden = true; button.setAttribute('aria-expanded', 'false'); };
            button.addEventListener('click', (ev) => {
                ev.stopPropagation();
                const open = menu.hidden;
                menu.hidden = !open;
                button.setAttribute('aria-expanded', String(open));
            });
            document.addEventListener('click', (ev) => { if (!menu.contains(ev.target)) close(); });
            document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') close(); });
        }
        document.querySelectorAll('[data-logout]').forEach((el) => el.addEventListener('click', () => {
            FoodLoop.logout();
            window.location.href = `${BASE}/telaLogin/index.html`;
        }));
    }

    function renderFooter() {
        const footer = document.createElement('footer');
        footer.className = 'site-footer';
        footer.innerHTML = `
            <div class="container">
                <p><strong>FoodLoop</strong> · Menos desperdício, mais comida na mesa.</p>
                <nav class="footer-links" aria-label="Rodapé">
                    <a href="${BASE}/paginaInicial/paginaInicial.html">Explorar</a>
                    <a href="${BASE}/cadastroProduto/cadastroProduto.html">Anunciar</a>
                    <a href="${BASE}/conta/painel.html">Minha conta</a>
                </nav>
                <p>© ${new Date().getFullYear()} FoodLoop — protótipo acadêmico</p>
            </div>`;
        const bottomNav = document.querySelector('.bottom-nav');
        document.body.insertBefore(footer, bottomNav || null);
    }

    /** Monta o menu lateral da área "Minha conta" dentro de #accountNav. */
    function renderAccountNav(key) {
        const nav = document.getElementById('accountNav');
        if (!nav) return;
        const user = FoodLoop.getCurrentUser();
        nav.innerHTML = `
            <div class="an-user">
                ${avatar(user, 'avatar-md')}
                <div><strong>${e(user.fullName)}</strong><span>${e(user.city)} - ${e(user.state)}</span></div>
            </div>
            <nav class="an-links" aria-label="Minha conta">${menuLinks(key, counts(), 'an')}</nav>`;
        const activeLink = nav.querySelector('.an-link.is-active');
        if (activeLink && window.matchMedia('(max-width: 900px)').matches) {
            activeLink.scrollIntoView({ block: 'nearest', inline: 'center' });
        }
    }

    /* ---------- toast e diálogo ---------- */
    function toast(message, iconName = 'checkCircle') {
        let region = document.querySelector('.toast-region');
        if (!region) {
            region = document.createElement('div');
            region.className = 'toast-region';
            region.setAttribute('role', 'status');
            region.setAttribute('aria-live', 'polite');
            document.body.appendChild(region);
        }
        const el = document.createElement('div');
        el.className = 'toast';
        el.innerHTML = `${icon(iconName)}<span>${e(message)}</span>`;
        region.appendChild(el);
        window.setTimeout(() => el.remove(), 2800);
    }

    /** Confirmação acessível (substitui window.confirm). Retorna Promise<boolean>. */
    function confirmDialog({ title, text = '', confirm = 'Confirmar', danger = false }) {
        return new Promise((resolve) => {
            const dlg = document.createElement('div');
            dlg.className = 'modal-backdrop';
            dlg.innerHTML = `
                <div class="modal" role="dialog" aria-modal="true" aria-labelledby="mdTitle">
                    <h2 id="mdTitle">${e(title)}</h2>
                    ${text ? `<p>${e(text)}</p>` : ''}
                    <div class="modal-actions">
                        <button type="button" class="btn btn-secondary" data-v="0">Voltar</button>
                        <button type="button" class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-v="1">${e(confirm)}</button>
                    </div>
                </div>`;
            document.body.appendChild(dlg);
            const done = (v) => { dlg.remove(); document.removeEventListener('keydown', onKey); resolve(v); };
            const onKey = (ev) => { if (ev.key === 'Escape') done(false); };
            document.addEventListener('keydown', onKey);
            dlg.addEventListener('click', (ev) => {
                if (ev.target === dlg) done(false);
                const b = ev.target.closest('[data-v]');
                if (b) done(b.dataset.v === '1');
            });
            dlg.querySelector('[data-v="1"]').focus();
        });
    }

    /* ---------- validade, preço e selos ---------- */
    function daysUntil(isoDate) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate || '')) return null;
        const [y, m, d] = isoDate.split('-').map(Number);
        const target = new Date(y, m - 1, d);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return Math.round((target - today) / 86400000);
    }

    function expiryBadge(isoDate) {
        const days = daysUntil(isoDate);
        if (days === null) return '';
        if (days < 0) return `<span class="badge badge-urgent">${icon('clock')}Vencido</span>`;
        if (days === 0) return `<span class="badge badge-urgent">${icon('clock')}Vence hoje</span>`;
        if (days <= 7) return `<span class="badge badge-urgent">${icon('clock')}Vence em ${days} ${days === 1 ? 'dia' : 'dias'}</span>`;
        return `<span class="badge">${icon('calendar')}Val. ${FoodLoop.formatDate(isoDate)}</span>`;
    }

    function priceHtml(product, big = false) {
        if (FoodLoop.isDonation(product)) return `<span class="price is-free ${big ? 'price-xl' : ''}">Grátis</span>`;
        const off = FoodLoop.discountPercent(product);
        return `<span class="price-wrap">
            ${off ? `<s class="price-old">${FoodLoop.formatCurrency(product.precoOriginal)}</s>` : ''}
            <span class="price ${big ? 'price-xl' : ''}">${FoodLoop.formatCurrency(product.preco)}</span>
        </span>`;
    }

    function typeBadge(product, extra = '') {
        return FoodLoop.isDonation(product)
            ? `<span class="badge badge-solid-donation ${extra}">${icon('heart')}Doação</span>`
            : `<span class="badge badge-solid-sale ${extra}">${icon('tag')}Venda</span>`;
    }

    const PRODUCT_STATUS = {
        ativo: ['Ativo', 'badge-green'], pausado: ['Pausado', ''], esgotado: ['Esgotado', 'badge-urgent'], vencido: ['Vencido', 'badge-urgent']
    };
    function statusBadge(product) {
        const [label, cls] = PRODUCT_STATUS[FoodLoop.getProductStatus(product)];
        return `<span class="badge ${cls}">${label}</span>`;
    }

    const ORDER_BADGE = { pendente: 'badge-donation', confirmado: 'badge-info', pronto: 'badge-info', concluido: 'badge-green', cancelado: 'badge-urgent' };
    function orderStatusBadge(status) {
        return `<span class="badge ${ORDER_BADGE[status] || ''}">${e(FoodLoop.ORDER_STATUS[status] || status)}</span>`;
    }

    function stockNote(product) {
        const st = FoodLoop.getProductStatus(product);
        if (st === 'esgotado') return `<span class="badge badge-urgent">${icon('package')}Esgotado</span>`;
        if (st === 'ativo' && product.estoque <= FoodLoop.LOW_STOCK) return `<span class="badge badge-urgent">${icon('alert')}Restam ${product.estoque}</span>`;
        return '';
    }

    function favButton(product) {
        const user = FoodLoop.getCurrentUser();
        if (!user || (product.vendedor && product.vendedor.id === user.id)) return '';
        const on = FoodLoop.isFavorite(product.id);
        return `<button type="button" class="fav-btn ${on ? 'is-on' : ''}" data-fav="${e(product.id)}" aria-pressed="${on}" aria-label="${on ? 'Remover dos' : 'Adicionar aos'} favoritos">${icon('heart')}</button>`;
    }

    /** Liga todos os botões de favorito dentro de `root`. */
    function bindFavorites(root = document, onChange) {
        root.querySelectorAll('[data-fav]').forEach((btn) => {
            if (btn.dataset.bound) return;
            btn.dataset.bound = '1';
            btn.addEventListener('click', (ev) => {
                ev.preventDefault();
                ev.stopPropagation();
                const on = FoodLoop.toggleFavorite(btn.dataset.fav);
                document.querySelectorAll(`[data-fav="${CSS.escape(btn.dataset.fav)}"]`).forEach((b) => {
                    b.classList.toggle('is-on', on);
                    b.setAttribute('aria-pressed', String(on));
                    b.setAttribute('aria-label', `${on ? 'Remover dos' : 'Adicionar aos'} favoritos`);
                });
                updateBadges();
                toast(on ? 'Adicionado aos favoritos' : 'Removido dos favoritos', 'heart');
                if (onChange) onChange(btn.dataset.fav, on);
            });
        });
    }

    function productCard(product, { showFav = true } = {}) {
        const url = `${BASE}/comprarProduto/comprarProduto.html?id=${encodeURIComponent(product.id)}`;
        const off = FoodLoop.discountPercent(product);
        const status = FoodLoop.getProductStatus(product);
        const card = document.createElement('article');
        card.className = `product-card ${status !== 'ativo' ? 'is-unavailable' : ''}`;
        card.innerHTML = `
            <div class="media">
                <img src="${e(product.imagem)}" alt="" loading="lazy" onerror="this.onerror=null;this.src='${BASE}/fotos/placeholder-produto.svg'">
                <div class="media-tags">${typeBadge(product)}${off ? `<span class="badge badge-off">-${off}%</span>` : ''}</div>
                ${showFav ? favButton(product) : ''}
                ${status !== 'ativo' ? `<span class="unavailable-tag">${PRODUCT_STATUS[status][0]}</span>` : ''}
            </div>
            <div class="body">
                <p class="cat-line">${e(FoodLoop.CATEGORIES[product.categoria] || 'Outros')}</p>
                <h3 class="title"><a href="${url}">${e(product.nome)}</a></h3>
                <p class="brand-line">${e(product.marca)} · por ${e(product.vendedor.nome)}</p>
                <div class="meta">
                    ${expiryBadge(product.validade)}
                    ${stockNote(product) || (product.delivery === 'sim' ? `<span class="badge badge-green">${icon('truck')}Entrega</span>` : `<span class="badge">${icon('store')}Retirada</span>`)}
                </div>
                <div class="footer">
                    ${priceHtml(product)}
                    <span class="location" title="${e(product.cidade)} - ${e(product.estado)}">${icon('pin')}<span>${e(product.cidade)} - ${e(product.estado)}</span></span>
                </div>
            </div>`;
        return card;
    }

    function emptyState({ iconName = 'search', title, text = '', action = '' }) {
        return `
            <div class="empty-state">
                <div class="empty-icon">${icon(iconName)}</div>
                <h3>${title}</h3>
                ${text ? `<p>${text}</p>` : ''}
                ${action}
            </div>`;
    }

    function hydrateIcons(root = document) {
        root.querySelectorAll('[data-icon]').forEach((el) => {
            el.outerHTML = icon(el.dataset.icon, el.className || '');
        });
    }

    function bindPasswordToggles() {
        document.querySelectorAll('.password-toggle').forEach((button) => {
            button.addEventListener('click', function () {
                const input = this.parentElement.querySelector('input');
                const show = input.type === 'password';
                input.type = show ? 'text' : 'password';
                this.textContent = show ? 'Ocultar' : 'Mostrar';
                this.setAttribute('aria-pressed', String(show));
            });
        });
    }

    function relativeTime(iso) {
        const diff = (Date.now() - new Date(iso).getTime()) / 1000;
        if (diff < 60) return 'agora';
        if (diff < 3600) return `há ${Math.floor(diff / 60)} min`;
        if (diff < 86400) return `há ${Math.floor(diff / 3600)} h`;
        if (diff < 172800) return 'ontem';
        return new Date(iso).toLocaleDateString('pt-BR');
    }

    /**
     * Prepara a página: ícones, cabeçalho, rodapé e (opcional) menu da área "Minha conta".
     * @param {{active?: string, auth?: boolean, account?: string}} opts
     */
    /** Mensagem exibida na próxima página carregada (útil antes de redirecionar). */
    function flash(message) {
        try { sessionStorage.setItem('foodloop_flash', message); } catch (err) { /* ignora */ }
    }

    function setupPage({ active = '', auth = true, account = '' } = {}) {
        hydrateIcons();
        bindPasswordToggles();
        try {
            const pending = sessionStorage.getItem('foodloop_flash');
            if (pending) { sessionStorage.removeItem('foodloop_flash'); window.setTimeout(() => toast(pending), 50); }
        } catch (err) { /* ignora */ }
        if (auth) {
            renderHeader(active || (account ? 'conta' : ''), account);
            renderFooter();
            if (account) renderAccountNav(account);
        }
    }

    window.FoodLoopUI = Object.freeze({
        icon, UFS, fillUfSelect, fillCategorySelect, initials, avatar, setupPage, updateBadges,
        updateCartBadges: updateBadges, toast, confirmDialog, daysUntil, expiryBadge, priceHtml, typeBadge,
        statusBadge, orderStatusBadge, stockNote, favButton, bindFavorites, productCard, emptyState,
        hydrateIcons, relativeTime, flash
    });
})();
