const me = FoodLoop.requireAuth();
const UI = window.FoodLoopUI;
const e = FoodLoop.escapeHtml;

let avatarData = null; // null = sem alteração; '' = remover

if (me) {
    UI.setupPage({ active: document.body.dataset.active, account: document.body.dataset.account });
    render();
}

function maskDoc(digits, pj) {
    if (pj) return digits.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5');
    return digits.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3-$4');
}
function maskPhone(value) {
    const d = value.replace(/\D/g, '').slice(0, 11);
    if (d.length <= 2) return d.length ? `(${d}` : '';
    if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

function render() {
    const user = FoodLoop.getCurrentUser();
    const pj = user.accountType === 'pj';
    document.getElementById('main').innerHTML = `
        <div class="account-head">
            <div>
                <h1>Editar perfil</h1>
                <p>Essas informações aparecem no seu perfil público e nos seus anúncios.</p>
            </div>
            <div class="actions"><a class="btn btn-secondary" href="../perfilCliente/perfilCliente.html?id=${encodeURIComponent(user.id)}">${UI.icon('eye')}Ver perfil público</a></div>
        </div>

        <form class="section-card" id="profileForm" novalidate>
            <h2>${UI.icon('user')}Dados do perfil</h2>
            <div class="avatar-edit">
                <span id="avatarPreview">${UI.avatar(user, 'avatar-xl')}</span>
                <div class="stack-sm">
                    <label class="btn btn-secondary btn-sm" for="avatarFile">${UI.icon('upload')}Trocar foto</label>
                    <input type="file" id="avatarFile" accept="image/*" class="sr-only">
                    <button type="button" class="btn btn-ghost btn-sm" id="removeAvatar" ${user.avatar ? '' : 'hidden'}>${UI.icon('trash')}Remover foto</button>
                    <span class="hint">JPG ou PNG de até 1 MB.</span>
                </div>
            </div>

            <div class="form-grid" style="margin-top:20px">
                <div class="field span-2">
                    <label for="fullName">${pj ? 'Nome da empresa' : 'Nome completo'}</label>
                    <input id="fullName" value="${e(user.fullName)}" maxlength="80" required>
                </div>
                <div class="field">
                    <label for="email">E-mail</label>
                    <input id="email" value="${e(user.email)}" disabled>
                    <span class="hint">O e-mail de acesso não pode ser alterado.</span>
                </div>
                <div class="field">
                    <label for="doc">${pj ? 'CNPJ' : 'CPF'}</label>
                    <input id="doc" value="${e(maskDoc(user.cpfCnpj || '', pj))}" disabled>
                </div>
                <div class="field">
                    <label for="phone">Telefone (com DDD)</label>
                    <input id="phone" value="${e(user.phone)}" inputmode="numeric" required>
                </div>
                <div class="field">
                    <label for="city">Cidade</label>
                    <input id="city" value="${e(user.city)}" required>
                </div>
                <div class="field">
                    <label for="state">Estado</label>
                    <select id="state" required></select>
                </div>
                <div class="field span-2">
                    <label for="bio">${pj ? 'Sobre a empresa e horários de retirada' : 'Sobre você'}</label>
                    <textarea id="bio" maxlength="300" placeholder="${pj ? 'Ex.: Mercado de bairro. Retiradas de segunda a sábado, das 8h às 20h.' : 'Conte um pouco sobre você (opcional).'}">${e(user.bio || '')}</textarea>
                    <span class="hint"><span id="bioCount">${(user.bio || '').length}</span>/300</span>
                </div>
            </div>
            <p id="profileMsg" class="form-message" role="alert"></p>
            <div class="form-actions-row"><button type="submit" class="btn btn-primary">${UI.icon('check')}Salvar alterações</button></div>
        </form>

        <form class="section-card" id="passForm" novalidate>
            <h2>${UI.icon('lock')}Alterar senha</h2>
            <div class="form-grid">
                <div class="field span-2">
                    <label for="current">Senha atual</label>
                    <div class="password-wrap"><input type="password" id="current" autocomplete="current-password"><button type="button" class="password-toggle" aria-label="Mostrar senha" aria-pressed="false">Mostrar</button></div>
                </div>
                <div class="field">
                    <label for="newPass">Nova senha</label>
                    <input type="password" id="newPass" autocomplete="new-password" placeholder="Mín. 6 caracteres">
                </div>
                <div class="field">
                    <label for="confirmPass">Confirme a nova senha</label>
                    <input type="password" id="confirmPass" autocomplete="new-password">
                </div>
            </div>
            <p id="passMsg" class="form-message" role="alert"></p>
            <div class="form-actions-row"><button type="submit" class="btn btn-secondary">${UI.icon('lock')}Alterar senha</button></div>
        </form>

        <section class="section-card danger-zone">
            <h2>${UI.icon('logout')}Sessão</h2>
            <p class="muted">Conta criada em ${new Date(user.createdAt).toLocaleDateString('pt-BR')}. Tipo de conta: <b>${pj ? 'Empresa' : 'Pessoa física'}</b>.</p>
            <button type="button" class="btn btn-danger-ghost" data-logout>${UI.icon('logout')}Sair desta conta</button>
        </section>`;

    UI.fillUfSelect(document.getElementById('state'), { placeholder: 'Selecione', selected: user.state });
    document.querySelectorAll('.password-toggle').forEach((b) => b.addEventListener('click', () => {
        const input = b.parentElement.querySelector('input');
        const show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        b.textContent = show ? 'Ocultar' : 'Mostrar';
    }));
    document.querySelector('[data-logout]').addEventListener('click', () => { FoodLoop.logout(); location.href = '../telaLogin/index.html'; });

    const phone = document.getElementById('phone');
    phone.addEventListener('input', () => { phone.value = maskPhone(phone.value); });
    const bio = document.getElementById('bio');
    bio.addEventListener('input', () => { document.getElementById('bioCount').textContent = bio.value.length; });

    document.getElementById('avatarFile').addEventListener('change', async (ev) => {
        const msg = document.getElementById('profileMsg');
        try {
            avatarData = await FoodLoop.readImageFile(ev.target.files[0]);
            document.getElementById('avatarPreview').innerHTML = `<span class="avatar avatar-xl"><img src="${avatarData}" alt=""></span>`;
            document.getElementById('removeAvatar').hidden = false;
            msg.textContent = 'Foto carregada. Clique em "Salvar alterações" para aplicar.';
            msg.className = 'form-message success';
        } catch (err) { msg.textContent = err.message; msg.className = 'form-message error'; }
    });
    document.getElementById('removeAvatar').addEventListener('click', () => {
        avatarData = '';
        document.getElementById('avatarPreview').innerHTML = UI.avatar({ fullName: document.getElementById('fullName').value }, 'avatar-xl');
        document.getElementById('removeAvatar').hidden = true;
    });

    document.getElementById('profileForm').addEventListener('submit', (ev) => {
        ev.preventDefault();
        const msg = document.getElementById('profileMsg');
        try {
            const data = {
                fullName: document.getElementById('fullName').value, phone: phone.value,
                city: document.getElementById('city').value, state: document.getElementById('state').value, bio: bio.value
            };
            if (avatarData !== null) data.avatar = avatarData;
            FoodLoop.updateProfile(data);
            avatarData = null;
            UI.flash('Perfil atualizado');
            location.reload();
        } catch (err) {
            const quota = err && (err.name === 'QuotaExceededError' || /quota/i.test(err.message));
            msg.textContent = quota ? 'Sem espaço no navegador para salvar a foto. Tente uma imagem menor.' : err.message;
            msg.className = 'form-message error';
        }
    });

    document.getElementById('passForm').addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const msg = document.getElementById('passMsg');
        const current = document.getElementById('current').value;
        const next = document.getElementById('newPass').value;
        const confirm = document.getElementById('confirmPass').value;
        msg.className = 'form-message';
        msg.textContent = '';
        if (!current) { msg.textContent = 'Informe a senha atual.'; msg.className = 'form-message error'; return; }
        if (next !== confirm) { msg.textContent = 'As novas senhas não correspondem.'; msg.className = 'form-message error'; return; }
        try {
            await FoodLoop.changePassword(current, next);
            ev.target.reset();
            msg.textContent = 'Senha alterada com sucesso.';
            msg.className = 'form-message success';
        } catch (err) { msg.textContent = err.message; msg.className = 'form-message error'; }
    });
}
