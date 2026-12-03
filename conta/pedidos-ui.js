/* Componentes de pedido compartilhados por "Pedidos recebidos" e "Minhas compras". */
window.OrderUI = (function () {
    const UI = window.FoodLoopUI;
    const e = FoodLoop.escapeHtml;
    const money = FoodLoop.formatCurrency;

    const STEPS = [['pendente', 'Recebido'], ['confirmado', 'Confirmado'], ['pronto', 'Pronto'], ['concluido', 'Entregue']];
    const NEXT_LABEL = { pendente: 'Confirmar pedido', confirmado: 'Marcar como pronto', pronto: 'Marcar como entregue' };

    function steps(order) {
        if (order.status === 'cancelado') {
            const when = (order.history || []).find((h) => h.status === 'cancelado');
            return `<p class="cancel-note">${UI.icon('x')}Pedido cancelado${when ? ` em ${FoodLoop.formatDateTime(when.at)}` : ''}${when && when.by ? ` pelo ${when.by}` : ''}.</p>`;
        }
        const reached = STEPS.findIndex(([s]) => s === order.status);
        return `<div class="steps" aria-label="Andamento: ${e(FoodLoop.ORDER_STATUS[order.status])}">${STEPS.map(([, label], i) => `
            <div class="st ${i <= reached ? 'done' : ''}"><span class="dot">${i <= reached ? UI.icon('check') : ''}</span>${label}</div>`).join('')}</div>`;
    }

    /** role: 'seller' (pedidos recebidos) ou 'buyer' (minhas compras) */
    function box(order, role) {
        const other = role === 'seller'
            ? (FoodLoop.getPublicProfile(order.userId) || { id: order.userId, nome: order.customerName })
            : (FoodLoop.getPublicProfile(order.sellerId) || { id: order.sellerId, nome: order.sellerName || 'Anunciante' });
        const items = order.items.reduce((n, i) => n + i.quantity, 0);
        const open = !['concluido', 'cancelado'].includes(order.status);
        const next = FoodLoop.nextOrderStatus(order.status);
        const canMessage = Boolean(other.id);

        let actions = '';
        if (role === 'seller' && open) {
            actions += `<button type="button" class="btn btn-danger-ghost btn-sm" data-cancel>${UI.icon('x')}Cancelar</button>`;
            if (next) actions += `<button type="button" class="btn btn-primary btn-sm" data-next="${next}">${UI.icon('check')}${NEXT_LABEL[order.status]}</button>`;
        }
        if (role === 'buyer' && order.status === 'pendente') {
            actions += `<button type="button" class="btn btn-danger-ghost btn-sm" data-cancel>${UI.icon('x')}Cancelar pedido</button>`;
        }
        if (role === 'buyer' && !open) {
            actions += `<button type="button" class="btn btn-secondary btn-sm" data-again>${UI.icon('cart')}Pedir de novo</button>`;
        }
        if (canMessage) {
            actions = `<a class="btn btn-ghost btn-sm" href="mensagens.html?com=${encodeURIComponent(other.id)}">${UI.icon('message')}${role === 'seller' ? 'Falar com o cliente' : 'Falar com o anunciante'}</a>` + actions;
        }

        return `
            <article class="order-box" id="${e(order.id)}" data-order="${e(order.id)}">
                <header class="order-top">
                    <div class="who">${UI.avatar(other)}<div><strong>${e(other.nome)}</strong>
                        <span>${role === 'seller' ? 'Cliente' : 'Anunciante'} · Pedido ${e(order.id)} · ${FoodLoop.formatDateTime(order.createdAt)}</span></div></div>
                    ${UI.orderStatusBadge(order.status)}
                </header>
                <div class="order-body">
                    <div>
                        ${steps(order)}
                        <div class="order-lines">${order.items.map((i) => `
                            <div class="order-line"><img src="${e(i.imagem || '../fotos/placeholder-produto.svg')}" alt="" onerror="this.onerror=null;this.src='../fotos/placeholder-produto.svg'">
                            <span><span class="q">${i.quantity}×</span> ${e(i.name)}</span>
                            <span class="v">${i.tipo === 'doacao' ? 'Doação' : money(i.subtotal)}</span></div>`).join('')}</div>
                    </div>
                    <div class="order-meta">
                        <span>${UI.icon('pin')} <b>${e(order.address)}</b></span>
                        <span>Pagamento: <b>${e(order.paymentMethod)}</b></span>
                        <span>${items} ${items === 1 ? 'item' : 'itens'}</span>
                        <span class="order-total">${order.total > 0 ? money(order.total) : 'Grátis'}</span>
                    </div>
                </div>
                ${actions ? `<div class="order-actions">${actions}</div>` : ''}
            </article>`;
    }

    function bind(root, onChange) {
        root.querySelectorAll('[data-order]').forEach((el) => {
            const id = el.dataset.order;
            const nextBtn = el.querySelector('[data-next]');
            if (nextBtn) nextBtn.addEventListener('click', () => {
                try {
                    const o = FoodLoop.updateOrderStatus(id, nextBtn.dataset.next);
                    UI.toast(`Pedido ${o.id}: ${FoodLoop.ORDER_STATUS[o.status]}`);
                    onChange();
                } catch (err) { UI.toast(err.message, 'alert'); }
            });
            const cancel = el.querySelector('[data-cancel]');
            if (cancel) cancel.addEventListener('click', async () => {
                const ok = await UI.confirmDialog({ title: 'Cancelar este pedido?', text: 'Os itens voltam para o estoque do anunciante.', confirm: 'Cancelar pedido', danger: true });
                if (!ok) return;
                try { FoodLoop.updateOrderStatus(id, 'cancelado'); UI.toast('Pedido cancelado', 'x'); onChange(); }
                catch (err) { UI.toast(err.message, 'alert'); }
            });
            const again = el.querySelector('[data-again]');
            if (again) again.addEventListener('click', () => {
                const order = [...FoodLoop.getOrdersForCurrentUser()].find((o) => o.id === id);
                let added = 0;
                order.items.forEach((i) => { try { FoodLoop.addToCart(i.productId, i.quantity); added += 1; } catch (err) { /* indisponível */ } });
                UI.updateBadges();
                if (added) { UI.toast(`${added} ${added === 1 ? 'item adicionado' : 'itens adicionados'} ao carrinho`, 'cart'); }
                else UI.toast('Os itens deste pedido não estão mais disponíveis', 'alert');
            });
        });
        if (location.hash) {
            const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
            if (target) { target.classList.add('is-highlight'); target.scrollIntoView({ block: 'center' }); }
        }
    }

    return { box, bind };
})();
