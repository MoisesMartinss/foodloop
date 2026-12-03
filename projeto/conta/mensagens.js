const me = FoodLoop.requireAuth();
const UI = window.FoodLoopUI;
const e = FoodLoop.escapeHtml;

const params = new URLSearchParams(location.search);
const state = { current: params.get('com') || '', productId: params.get('produto') || '', q: '' };

if (me) {
    UI.setupPage({ active: document.body.dataset.active, account: document.body.dataset.account });
    document.getElementById('main').innerHTML = `
        <div class="account-head">
            <div>
                <h1>Mensagens</h1>
                <p>Converse com compradores e anunciantes para combinar entrega ou retirada.</p>
            </div>
        </div>
        <div class="chat" id="chat">
            <div class="chat-list">
                <div class="search input-icon">${UI.icon('search')}<label for="q" class="sr-only">Buscar conversa</label><input id="q" type="search" class="input" placeholder="Buscar conversa"></div>
                <div id="convs"></div>
            </div>
            <div class="chat-thread" id="thread"></div>
        </div>`;
    document.getElementById('q').addEventListener('input', (ev) => { state.q = ev.target.value.trim().toLowerCase(); renderList(); });
    if (state.current === me.id) state.current = '';
    renderAll();
    window.addEventListener('storage', renderAll); // atualiza se outra aba enviar mensagem
}

function renderAll() {
    renderThread();
    renderList();
    UI.updateBadges();
}

function renderList() {
    let convs = FoodLoop.getConversations();
    if (state.current && !convs.some((c) => c.otherId === state.current)) {
        const p = FoodLoop.getPublicProfile(state.current);
        if (p) convs = [{ otherId: p.id, otherName: p.nome, last: null, unread: 0, draft: true }, ...convs];
    }
    if (state.q) convs = convs.filter((c) => c.otherName.toLowerCase().includes(state.q));

    const box = document.getElementById('convs');
    if (!convs.length) {
        box.innerHTML = `<p class="muted" style="padding:16px">${state.q ? 'Nenhuma conversa encontrada.' : 'Nenhuma conversa ainda. Abra um produto e toque em "Mensagem" para falar com o anunciante.'}</p>`;
        return;
    }
    box.innerHTML = convs.map((c) => {
        const profile = FoodLoop.getPublicProfile(c.otherId) || { nome: c.otherName };
        const last = c.last ? `${c.last.fromUserId === me.id ? 'Você: ' : ''}${c.last.text}` : 'Nova conversa';
        return `
            <button type="button" class="conv ${c.otherId === state.current ? 'is-active' : ''} ${c.unread ? 'unread' : ''}" data-id="${e(c.otherId)}">
                ${UI.avatar(profile, 'avatar-md')}
                <span class="txt">
                    <span class="top"><strong>${e(c.otherName)}</strong>${c.last ? `<time>${UI.relativeTime(c.last.createdAt)}</time>` : ''}</span>
                    <span class="last">${e(last)}</span>
                </span>
                ${c.unread ? `<span class="count-badge" data-count="${c.unread}">${c.unread}</span>` : ''}
            </button>`;
    }).join('');
    box.querySelectorAll('.conv').forEach((b) => b.addEventListener('click', () => {
        state.current = b.dataset.id;
        state.productId = '';
        history.replaceState(null, '', `?com=${encodeURIComponent(state.current)}`);
        renderAll();
    }));
}

function renderThread() {
    const chat = document.getElementById('chat');
    const box = document.getElementById('thread');
    chat.classList.toggle('has-thread', Boolean(state.current));
    if (!state.current) {
        box.innerHTML = `<div class="thread-empty"><div>${UI.icon('message')}<p>Selecione uma conversa.</p></div></div>`;
        return;
    }
    const other = FoodLoop.getPublicProfile(state.current);
    if (!other) {
        box.innerHTML = `<div class="thread-empty"><p>Conversa não encontrada.</p></div>`;
        return;
    }
    FoodLoop.markThreadRead(other.id);
    const msgs = FoodLoop.getThread(other.id);
    const product = state.productId ? FoodLoop.getProductById(state.productId) : null;

    let lastDay = '';
    const body = msgs.map((m) => {
        const day = new Date(m.createdAt).toLocaleDateString('pt-BR');
        const sep = day !== lastDay ? `<span class="day-sep">${day}</span>` : '';
        lastDay = day;
        const ref = m.productId ? FoodLoop.getProductById(m.productId) : null;
        return `${sep}<div class="bubble ${m.fromUserId === me.id ? 'me' : ''}">${ref && m === msgs.find((x) => x.productId === m.productId) ? `<span class="ref">Sobre: ${e(ref.nome)}</span>` : ''}${e(m.text)}<time>${new Date(m.createdAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</time></div>`;
    }).join('');

    box.innerHTML = `
        <div class="thread-head">
            <button type="button" class="icon-btn thread-back" id="back" aria-label="Voltar para as conversas">${UI.icon('arrowLeft')}</button>
            ${UI.avatar(other, 'avatar-md')}
            <div class="who"><strong>${e(other.nome)}</strong>
                <a href="../perfilCliente/perfilCliente.html?id=${encodeURIComponent(other.id)}">Ver perfil</a>
                ${other.isUser ? '' : '<span class="muted"> · anunciante de exemplo, não responde</span>'}</div>
        </div>
        <div class="thread-body" id="tbody">
            ${product ? `<div class="day-sep">Sobre: ${e(product.nome)}</div>` : ''}
            ${body || '<p class="muted" style="align-self:center">Envie a primeira mensagem.</p>'}
        </div>
        <form class="thread-form" id="form">
            <label for="msg" class="sr-only">Mensagem</label>
            <textarea id="msg" rows="1" maxlength="500" placeholder="Escreva uma mensagem… (Enter envia)">${product && !msgs.length ? e(`Olá! O produto "${product.nome}" ainda está disponível?`) : ''}</textarea>
            <button type="submit" class="btn btn-primary" aria-label="Enviar">${UI.icon('send')}</button>
        </form>`;

    const tbody = document.getElementById('tbody');
    tbody.scrollTop = tbody.scrollHeight;
    document.getElementById('back').addEventListener('click', () => {
        state.current = '';
        history.replaceState(null, '', location.pathname);
        renderAll();
    });
    const form = document.getElementById('form');
    const ta = document.getElementById('msg');
    ta.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' && !ev.shiftKey) { ev.preventDefault(); form.requestSubmit(); }
    });
    form.addEventListener('submit', (ev) => {
        ev.preventDefault();
        try {
            FoodLoop.sendMessage(other, ta.value, state.productId);
            state.productId = '';
            renderAll();
            document.getElementById('msg').focus();
        } catch (err) { UI.toast(err.message, 'alert'); }
    });
}
