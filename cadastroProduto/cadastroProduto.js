const currentUser = FoodLoop.requireAuth();
const UI = window.FoodLoopUI;
const productForm = document.getElementById('cadastrarProdutoForm');
const formMessage = document.getElementById('formMessage');
const submitButton = document.getElementById('submitButton');
const fileInput = document.getElementById('foto');
const editId = new URLSearchParams(window.location.search).get('id');

let imageData = '';
let editing = null;

if (currentUser) {
    UI.setupPage({ active: editId ? '' : 'anunciar' });
    UI.fillUfSelect(document.getElementById('estado'), { placeholder: 'Selecione', selected: currentUser.state });
    UI.fillCategorySelect(document.getElementById('categoria'));
    document.getElementById('cidade').value = currentUser.city || '';
    document.getElementById('validade').min = new Date().toISOString().split('T')[0];

    if (editId) loadForEdit(editId);
    else if (new URLSearchParams(window.location.search).get('tipo') === 'doacao') {
        document.getElementById('tipoDoacao').checked = true;
    }

    bindImageEvents();
    productForm.addEventListener('input', updatePreview);
    productForm.addEventListener('change', updatePreview);
    productForm.addEventListener('submit', submitProduct);
    productForm.querySelectorAll('input[name="tipo"]').forEach((radio) => radio.addEventListener('change', updateType));
    updateType();
    updatePreview();
}

function loadForEdit(id) {
    const product = FoodLoop.getProductById(id);
    if (!product || product.vendedor.id !== currentUser.id) {
        document.querySelector('.announce-layout').outerHTML = UI.emptyState({
            iconName: 'lock', title: 'Anúncio indisponível para edição',
            text: 'Ele não existe mais ou pertence a outro usuário.',
            action: '<a class="btn btn-primary" href="../conta/anuncios.html">Ir para meus anúncios</a>'
        });
        throw new Error('stop');
    }
    editing = product;
    document.title = 'Editar anúncio · FoodLoop';
    document.getElementById('pageTitle').textContent = 'Editar anúncio';
    document.getElementById('pageSub').textContent = 'Atualize as informações, o estoque ou a foto do seu anúncio.';
    document.querySelector('.back-link').href = '../conta/anuncios.html';
    document.querySelector('.back-link').lastChild.textContent = 'Voltar para meus anúncios';
    document.getElementById('voltarButton').href = '../conta/anuncios.html';

    document.getElementById(product.tipo === 'doacao' ? 'tipoDoacao' : 'tipoVenda').checked = true;
    const set = (id2, v) => { document.getElementById(id2).value = v ?? ''; };
    set('nome', product.nome); set('marca', product.marca); set('categoria', product.categoria);
    set('validade', product.validade); set('estoque', product.estoque);
    set('preco', product.tipo === 'venda' ? product.preco : '');
    set('precoOriginal', product.precoOriginal || '');
    set('descricao', product.descricao); set('cidade', product.cidade); set('estado', product.estado);
    document.getElementById(product.delivery === 'sim' ? 'deliverySim' : 'deliveryNao').checked = true;
    if (product.imagem && !product.imagem.includes('placeholder-produto')) {
        imageData = product.imagem;
        const preview = document.getElementById('fotoPreview');
        preview.src = imageData;
        preview.hidden = false;
        document.getElementById('dzEmpty').hidden = true;
        document.getElementById('file-name').textContent = 'Foto atual';
        document.getElementById('removeFoto').hidden = false;
    }
}

function getType() {
    return productForm.querySelector('input[name="tipo"]:checked').value;
}

function updateType() {
    const donation = getType() === 'doacao';
    document.getElementById('precoField').hidden = donation;
    document.getElementById('precoOriginalField').hidden = donation;
    document.getElementById('tipoGroup').classList.toggle('is-donation', donation);
    document.getElementById('tipoHint').textContent = donation
        ? 'Obrigado por doar! O alimento aparecerá como “Grátis” e com o selo de doação.'
        : 'Defina um preço justo — informe o preço original para mostrar o desconto.';
    submitButton.querySelector('.txt').textContent = editing ? 'Salvar alterações' : (donation ? 'Publicar doação' : 'Publicar anúncio');
    submitButton.classList.toggle('btn-amber', donation);
}

/* ---------- Pré-visualização ---------- */
function formData() {
    const value = (id) => document.getElementById(id).value.trim();
    return {
        tipo: getType(),
        nome: value('nome'),
        marca: value('marca'),
        categoria: value('categoria'),
        validade: value('validade'),
        estoque: value('estoque') === '' ? NaN : Number(value('estoque')),
        preco: Number(value('preco')),
        precoOriginal: Number(value('precoOriginal') || 0),
        descricao: value('descricao'),
        cidade: value('cidade'),
        estado: value('estado'),
        delivery: productForm.querySelector('input[name="delivery"]:checked').value,
        imagem: imageData
    };
}

function updatePreview() {
    const d = formData();
    const donation = d.tipo === 'doacao';
    const off = !donation && d.precoOriginal > d.preco && d.preco > 0 ? Math.round((1 - d.preco / d.precoOriginal) * 100) : 0;
    document.getElementById('descontoHint').textContent = off ? `Desconto exibido: ${off}%` : 'Mostra o desconto no anúncio.';
    const draft = {
        id: 'preview',
        nome: d.nome || 'Nome do alimento',
        marca: d.marca || 'Marca',
        categoria: d.categoria || 'outros',
        tipo: donation ? 'doacao' : 'venda',
        preco: donation ? 0 : d.preco || 0,
        precoOriginal: donation ? 0 : d.precoOriginal,
        estoque: Number.isFinite(d.estoque) ? d.estoque : 1,
        status: 'ativo',
        cidade: d.cidade || 'Cidade',
        estado: d.estado || 'UF',
        validade: d.validade,
        delivery: d.delivery,
        imagem: imageData || '../fotos/placeholder-produto.svg',
        vendedor: { id: currentUser.id, nome: currentUser.fullName }
    };
    const container = document.getElementById('previewCard');
    container.innerHTML = '';
    container.appendChild(UI.productCard(draft, { showFav: false }));
}

/* ---------- Imagem ---------- */
function bindImageEvents() {
    const dropzone = document.getElementById('dropzone');
    fileInput.addEventListener('change', () => handleFile(fileInput.files[0]));
    ['dragenter', 'dragover'].forEach((type) => dropzone.addEventListener(type, (event) => {
        event.preventDefault();
        dropzone.classList.add('is-drag');
    }));
    ['dragleave', 'drop'].forEach((type) => dropzone.addEventListener(type, (event) => {
        event.preventDefault();
        dropzone.classList.remove('is-drag');
    }));
    dropzone.addEventListener('drop', (event) => {
        const file = event.dataTransfer.files[0];
        if (!file) return;
        const transfer = new DataTransfer();
        transfer.items.add(file);
        fileInput.files = transfer.files;
        handleFile(file);
    });
    document.getElementById('removeFoto').addEventListener('click', clearImage);
}

async function handleFile(file) {
    showMessage('', '');
    if (!file) { clearImage(); return; }
    try {
        imageData = await FoodLoop.readImageFile(file);
        const preview = document.getElementById('fotoPreview');
        preview.src = imageData;
        preview.hidden = false;
        document.getElementById('dzEmpty').hidden = true;
        document.getElementById('file-name').textContent = file.name;
        document.getElementById('removeFoto').hidden = false;
    } catch (error) {
        clearImage();
        showMessage(error.message, 'error');
    }
    updatePreview();
}

function clearImage() {
    imageData = '';
    fileInput.value = '';
    document.getElementById('fotoPreview').hidden = true;
    document.getElementById('dzEmpty').hidden = false;
    document.getElementById('file-name').textContent = 'Nenhum arquivo selecionado';
    document.getElementById('removeFoto').hidden = true;
    updatePreview();
}

/* ---------- Envio ---------- */
function submitProduct(event) {
    event.preventDefault();
    showMessage('', '');
    const data = formData();
    if (editing && !imageData) data.imagem = '../fotos/placeholder-produto.svg';

    submitButton.disabled = true;
    try {
        const product = editing ? FoodLoop.updateProduct(editing.id, data) : FoodLoop.addProduct(data);
        UI.flash(editing ? 'Anúncio atualizado' : 'Anúncio publicado!');
        window.location.href = editing
            ? '../conta/anuncios.html'
            : `../comprarProduto/comprarProduto.html?id=${encodeURIComponent(product.id)}`;
    } catch (err) {
        const quota = err && (err.name === 'QuotaExceededError' || /quota/i.test(err.message));
        showMessage(quota ? 'Sem espaço no navegador para salvar a imagem. Tente uma foto menor.' : err.message, 'error');
        submitButton.disabled = false;
    }
}

function showMessage(message, type) {
    formMessage.textContent = message;
    formMessage.className = `form-message ${type}`;
}
