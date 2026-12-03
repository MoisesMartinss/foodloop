/* ==========================================================================
   FoodLoop — regras de negócio e dados
   Protótipo: os dados ficam no armazenamento do navegador (localStorage).
   ========================================================================== */
(function () {
    'use strict';

    const STORAGE_KEYS = {
        users: 'foodloop_users_v1',
        session: 'foodloop_session_v1',
        products: 'foodloop_products_v1',
        cart: 'foodloop_cart_v1',
        orders: 'foodloop_orders_v1',
        messages: 'foodloop_messages_v1',
        favorites: 'foodloop_favorites_v1',
        seedVersion: 'foodloop_seed_version'
    };

    const SEED_VERSION = 4;
    const MAX_PER_ITEM = 10;
    const LOW_STOCK = 2;

    const CATEGORIES = {
        graos: 'Grãos e cereais',
        laticinios: 'Laticínios',
        padaria: 'Padaria e massas',
        bebidas: 'Bebidas',
        enlatados: 'Enlatados e conservas',
        hortifruti: 'Hortifrúti embalado',
        doces: 'Doces e snacks',
        outros: 'Outros'
    };

    const ORDER_STATUS = {
        pendente: 'Aguardando confirmação',
        confirmado: 'Confirmado',
        pronto: 'Pronto para retirada',
        concluido: 'Concluído',
        cancelado: 'Cancelado'
    };
    const ORDER_FLOW = ['pendente', 'confirmado', 'pronto', 'concluido'];

    /* ---------- utilidades de data ---------- */
    function isoDate(date) {
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${date.getFullYear()}-${month}-${day}`;
    }
    function daysFromToday(days) {
        const date = new Date();
        date.setDate(date.getDate() + days);
        return isoDate(date);
    }
    function hoursAgo(hours) {
        return new Date(Date.now() - hours * 3600000).toISOString();
    }
    function todayIso() {
        return isoDate(new Date());
    }

    /* ---------- dados de demonstração ---------- */
    const DEMO_MERCADO = 'usuario-demo-mercado';
    const DEMO_COMPRADOR = 'usuario-demo-moises';
    const LEGACY_DEMO_IDS = ['usuario-demo-ana'];

    const mercadoSeller = {
        id: DEMO_MERCADO, nome: 'Mercado Bom Preço', cidade: 'Goiânia', estado: 'GO',
        telefone: '(62) 3333-4444', foto: ''
    };
    const seller = (id, nome, cidade, estado, telefone) => ({ id, nome, cidade, estado, telefone, foto: '' });

    function seedProducts() {
        return [
            { id: 'produto-1', nome: 'Arroz Integral', marca: 'Marca A', categoria: 'graos', tipo: 'venda', preco: 20, precoOriginal: 28,
              estoque: 8, status: 'ativo', cidade: 'São Paulo', estado: 'SP', delivery: 'sim', validade: daysFromToday(40),
              descricao: 'Pacote de 1 kg, lacrado. Estoque de loja com validade próxima.',
              imagem: '../fotos/arrozIntegral.jpg', vendedor: seller('vendedor-1', 'João Silva', 'São Paulo', 'SP', '(11) 99999-9999'), createdAt: hoursAgo(240) },
            { id: 'produto-2', nome: 'Feijão Preto', marca: 'Marca B', categoria: 'graos', tipo: 'venda', preco: 15, precoOriginal: 22,
              estoque: 5, status: 'ativo', cidade: 'Rio de Janeiro', estado: 'RJ', delivery: 'não', validade: daysFromToday(5),
              descricao: 'Pacote de 1 kg. Retirada no centro.',
              imagem: '../fotos/feijaoPreto.jpg', vendedor: seller('vendedor-2', 'Maria Oliveira', 'Rio de Janeiro', 'RJ', '(21) 88888-8888'), createdAt: hoursAgo(200) },
            { id: 'produto-3', nome: 'Açúcar Mascavo', marca: 'Marca C', categoria: 'doces', tipo: 'venda', preco: 12, precoOriginal: 16,
              estoque: 12, status: 'ativo', cidade: 'Belo Horizonte', estado: 'MG', delivery: 'sim', validade: daysFromToday(75),
              descricao: 'Pacote de 1 kg, embalagem original.',
              imagem: '../fotos/acucarMascavo.jpg', vendedor: seller('vendedor-3', 'Carlos Pereira', 'Belo Horizonte', 'MG', '(31) 77777-7777'), createdAt: hoursAgo(180) },
            { id: 'produto-4', nome: 'Cesta com Arroz e Feijão', marca: 'Diversas', categoria: 'graos', tipo: 'doacao', preco: 0,
              estoque: 4, status: 'ativo', cidade: 'Goiânia', estado: 'GO', delivery: 'não', validade: daysFromToday(3),
              descricao: 'Cesta com 1 kg de arroz e 1 kg de feijão. Retirada no mercado, de segunda a sábado.',
              imagem: '../fotos/feijaoPreto.jpg', vendedor: mercadoSeller, createdAt: hoursAgo(150) },
            { id: 'produto-5', nome: 'Arroz Integral 1kg', marca: 'Marca A', categoria: 'graos', tipo: 'doacao', preco: 0,
              estoque: 6, status: 'ativo', cidade: 'São Paulo', estado: 'SP', delivery: 'sim', validade: daysFromToday(12),
              descricao: 'Doação de excedente da despensa.',
              imagem: '../fotos/arrozIntegral.jpg', vendedor: seller('vendedor-1', 'João Silva', 'São Paulo', 'SP', '(11) 99999-9999'), createdAt: hoursAgo(120) },
            { id: 'produto-6', nome: 'Açúcar Mascavo 1kg', marca: 'Marca C', categoria: 'doces', tipo: 'venda', preco: 7.9, precoOriginal: 13.9,
              estoque: 2, status: 'ativo', cidade: 'Goiânia', estado: 'GO', delivery: 'sim', validade: daysFromToday(9),
              descricao: 'Últimas unidades do lote. Entregamos em Goiânia.',
              imagem: '../fotos/acucarMascavo.jpg', vendedor: mercadoSeller, createdAt: hoursAgo(100) },
            { id: 'produto-7', nome: 'Arroz Integral – fardo com 5', marca: 'Marca A', categoria: 'graos', tipo: 'venda', preco: 45, precoOriginal: 70,
              estoque: 0, status: 'ativo', cidade: 'Goiânia', estado: 'GO', delivery: 'sim', validade: daysFromToday(20),
              descricao: 'Fardo com 5 pacotes de 1 kg.',
              imagem: '../fotos/arrozIntegral.jpg', vendedor: mercadoSeller, createdAt: hoursAgo(90) },
            { id: 'produto-8', nome: 'Biscoitos sortidos', marca: 'Marca D', categoria: 'doces', tipo: 'venda', preco: 4.5, precoOriginal: 7.5,
              estoque: 10, status: 'pausado', cidade: 'Goiânia', estado: 'GO', delivery: 'não', validade: daysFromToday(30),
              descricao: 'Pacotes de 400 g.',
              imagem: '../fotos/placeholder-produto.svg', vendedor: mercadoSeller, createdAt: hoursAgo(60) }
        ];
    }

    const seedUsers = [
        { id: DEMO_MERCADO, accountType: 'pj', fullName: 'Mercado Bom Preço', email: 'mercado@foodloop.demo',
          salt: 'WzAbFBoAbdCHrRVwwlek1g==', passwordHash: 'ocrzKO/8IrubTz6kErb3uOczMXUilJTOo8IjfMRSNeM=',
          phone: '(62) 3333-4444', cpfCnpj: '11222333000181', city: 'Goiânia', state: 'GO', birthdate: '',
          bio: 'Mercado de bairro em Goiânia. Retiradas de segunda a sábado, das 8h às 20h.', avatar: '', demo: true, createdAt: hoursAgo(720) },
        { id: DEMO_COMPRADOR, accountType: 'pf', fullName: 'Moisés Martins', email: 'moises@foodloop.demo',
          salt: '/G2aAkyi6TKKTnt3Q0SNiA==', passwordHash: 'INn1myPP2GMfPJbzjoGQq9TDxepGxJMzVvYCCJBvd/8=',
          phone: '(62) 98888-7777', cpfCnpj: '12345678909', city: 'Goiânia', state: 'GO', birthdate: '1995-05-10',
          bio: '', avatar: '', demo: true, createdAt: hoursAgo(700) }
    ];

    function demoItem(productId, name, tipo, unitPrice, originalPrice, quantity, imagem) {
        return { productId, name, tipo, unitPrice, originalPrice, quantity, subtotal: unitPrice * quantity, imagem };
    }
    function demoOrder(id, hours, status, paymentMethod, items) {
        const createdAt = hoursAgo(hours);
        const history = [];
        for (const s of ORDER_FLOW) {
            history.push({ status: s, at: createdAt });
            if (s === status) break;
        }
        return {
            id, userId: DEMO_COMPRADOR, customerName: 'Moisés Martins', sellerId: DEMO_MERCADO, sellerName: 'Mercado Bom Preço',
            address: 'Rua 10, 250, Setor Oeste, Goiânia - GO', paymentMethod, items,
            total: items.reduce((sum, item) => sum + item.subtotal, 0), status, history, createdAt
        };
    }
    function seedOrders() {
        return [
            demoOrder('FL-DEMO01', 140, 'concluido', 'Pix', [demoItem('produto-6', 'Açúcar Mascavo 1kg', 'venda', 7.9, 13.9, 2, '../fotos/acucarMascavo.jpg')]),
            demoOrder('FL-DEMO02', 72, 'concluido', 'Doação', [demoItem('produto-4', 'Cesta com Arroz e Feijão', 'doacao', 0, 0, 1, '../fotos/feijaoPreto.jpg')]),
            demoOrder('FL-DEMO03', 26, 'pronto', 'Cartão na entrega', [demoItem('produto-7', 'Arroz Integral – fardo com 5', 'venda', 45, 70, 1, '../fotos/arrozIntegral.jpg')]),
            demoOrder('FL-DEMO04', 2, 'pendente', 'Dinheiro', [demoItem('produto-6', 'Açúcar Mascavo 1kg', 'venda', 7.9, 13.9, 1, '../fotos/acucarMascavo.jpg')])
        ];
    }
    function seedMessages() {
        const m = (id, from, to, hours, text, read) => ({
            id, fromUserId: from, fromName: from === DEMO_COMPRADOR ? 'Moisés Martins' : 'Mercado Bom Preço',
            toUserId: to, toName: to === DEMO_COMPRADOR ? 'Moisés Martins' : 'Mercado Bom Preço',
            productId: 'produto-4', text, createdAt: hoursAgo(hours), read
        });
        return [
            m('mensagem-demo-1', DEMO_COMPRADOR, DEMO_MERCADO, 74, 'Olá! A cesta de arroz e feijão ainda está disponível para retirada hoje?', true),
            m('mensagem-demo-2', DEMO_MERCADO, DEMO_COMPRADOR, 73.8, 'Olá, Moisés! Está sim. Pode retirar até as 20h, é só informar o número do pedido no caixa.', true),
            m('mensagem-demo-3', DEMO_COMPRADOR, DEMO_MERCADO, 73.5, 'Perfeito, obrigado! Passo aí no fim da tarde.', true),
            m('mensagem-demo-4', DEMO_COMPRADOR, DEMO_MERCADO, 1.5, 'Boa tarde! Vocês ainda terão o fardo de arroz integral na semana que vem?', false)
        ];
    }

    /* ---------- armazenamento ---------- */
    function readJson(storage, key, fallback) {
        try {
            const value = storage.getItem(key);
            return value === null ? fallback : JSON.parse(value);
        } catch (error) {
            console.error(`Não foi possível ler ${key}:`, error);
            return fallback;
        }
    }
    function writeJson(storage, key, value) {
        storage.setItem(key, JSON.stringify(value));
    }

    function createId(prefix) {
        if (window.crypto && typeof window.crypto.randomUUID === 'function') {
            return `${prefix}-${window.crypto.randomUUID()}`;
        }
        return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
    }

    /* ---------- senhas ---------- */
    function bytesToBase64(bytes) {
        let binary = '';
        bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
        return window.btoa(binary);
    }
    function base64ToBytes(value) {
        const binary = window.atob(value);
        return Uint8Array.from(binary, (character) => character.charCodeAt(0));
    }
    async function hashPassword(password, saltBase64) {
        if (!window.crypto || !window.crypto.subtle) {
            throw new Error('Este navegador não oferece os recursos de segurança necessários.');
        }
        const encoder = new TextEncoder();
        const key = await window.crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
        const bits = await window.crypto.subtle.deriveBits(
            { name: 'PBKDF2', salt: base64ToBytes(saltBase64), iterations: 120000, hash: 'SHA-256' }, key, 256);
        return bytesToBase64(new Uint8Array(bits));
    }
    function createSalt() {
        const bytes = new Uint8Array(16);
        window.crypto.getRandomValues(bytes);
        return bytesToBase64(bytes);
    }

    /* ---------- inicialização e migração ---------- */
    function normalizeProduct(product) {
        return {
            categoria: 'outros', status: 'ativo', estoque: 10, descricao: '', precoOriginal: 0,
            tipo: product.tipo === 'doacao' ? 'doacao' : 'venda',
            ...product
        };
    }
    function normalizeOrder(order) {
        const legacy = { Confirmado: 'confirmado' };
        const status = ORDER_STATUS[order.status] ? order.status : (legacy[order.status] || 'confirmado');
        return { history: [{ status, at: order.createdAt }], ...order, status };
    }
    function normalizeMessage(message) {
        if (message.toUserId) return { read: true, ...message };
        return {
            id: message.id, fromUserId: message.fromUserId, fromName: message.fromName,
            toUserId: message.toSellerId, toName: message.toSellerName, productId: message.productId || '',
            text: message.text, createdAt: message.createdAt, read: false
        };
    }

    function initialize() {
        const version = Number(localStorage.getItem(STORAGE_KEYS.seedVersion) || 0);
        const fresh = localStorage.getItem(STORAGE_KEYS.products) === null;

        if (fresh || version < SEED_VERSION) {
            // Produtos: substitui os de exemplo e completa os campos novos dos produtos dos usuários.
            const seeds = seedProducts();
            const seedIds = new Set(seeds.map((p) => p.id));
            const userProducts = readJson(localStorage, STORAGE_KEYS.products, [])
                .filter((p) => !seedIds.has(p.id)).map(normalizeProduct);
            writeJson(localStorage, STORAGE_KEYS.products, [...seeds, ...userProducts]);

            // Usuários de demonstração (remove os de versões anteriores antes de recriar).
            const users = readJson(localStorage, STORAGE_KEYS.users, [])
                .filter((u) => !LEGACY_DEMO_IDS.includes(u.id))
                .map((u) => ({ bio: '', avatar: '', ...u }));
            seedUsers.forEach((demo) => {
                if (!users.some((u) => u.id === demo.id || u.email === demo.email)) users.push(demo);
            });
            writeJson(localStorage, STORAGE_KEYS.users, users);

            // Pedidos e mensagens: migra o formato antigo e adiciona os de demonstração.
            const orders = readJson(localStorage, STORAGE_KEYS.orders, [])
                .filter((o) => !String(o.id).startsWith('FL-DEMO') && !LEGACY_DEMO_IDS.includes(o.userId))
                .map(normalizeOrder);
            seedOrders().forEach((o) => { if (!orders.some((x) => x.id === o.id)) orders.push(o); });
            writeJson(localStorage, STORAGE_KEYS.orders, orders);

            const messages = readJson(localStorage, STORAGE_KEYS.messages, [])
                .filter((m) => !String(m.id).startsWith('mensagem-demo-') && !LEGACY_DEMO_IDS.includes(m.fromUserId) && !LEGACY_DEMO_IDS.includes(m.toUserId))
                .map(normalizeMessage);
            seedMessages().forEach((m) => { if (!messages.some((x) => x.id === m.id)) messages.push(m); });
            writeJson(localStorage, STORAGE_KEYS.messages, messages);

            const favorites = readJson(localStorage, STORAGE_KEYS.favorites, {});
            LEGACY_DEMO_IDS.forEach((id) => { delete favorites[id]; });
            if (!favorites[DEMO_COMPRADOR]) favorites[DEMO_COMPRADOR] = ['produto-1', 'produto-6'];
            writeJson(localStorage, STORAGE_KEYS.favorites, favorites);

            localStorage.setItem(STORAGE_KEYS.seedVersion, String(SEED_VERSION));
        }
        if (localStorage.getItem(STORAGE_KEYS.cart) === null) writeJson(localStorage, STORAGE_KEYS.cart, {});
    }

    /* ---------- usuários e sessão ---------- */
    function getUsers() {
        return readJson(localStorage, STORAGE_KEYS.users, []);
    }
    function saveUsers(users) {
        writeJson(localStorage, STORAGE_KEYS.users, users);
    }
    function publicUser(user) {
        if (!user) return null;
        const { passwordHash, salt, ...safeUser } = user;
        return safeUser;
    }

    async function registerUser(data) {
        const users = getUsers();
        const normalizedEmail = data.email.trim().toLowerCase();
        if (users.some((user) => user.email === normalizedEmail)) {
            throw new Error('Já existe uma conta cadastrada com este e-mail.');
        }
        const salt = createSalt();
        const user = {
            id: createId('usuario'),
            accountType: data.accountType === 'pj' ? 'pj' : 'pf',
            fullName: data.fullName.trim(),
            email: normalizedEmail,
            passwordHash: await hashPassword(data.password, salt),
            salt,
            phone: data.phone.trim(),
            cpfCnpj: data.cpfCnpj.replace(/\D/g, ''),
            city: data.city.trim(),
            state: data.state.trim().toUpperCase(),
            birthdate: data.birthdate || '',
            bio: '',
            avatar: '',
            createdAt: new Date().toISOString()
        };
        users.push(user);
        saveUsers(users);
        writeJson(sessionStorage, STORAGE_KEYS.session, { userId: user.id });
        return publicUser(user);
    }

    async function login(email, password) {
        const normalizedEmail = email.trim().toLowerCase();
        const user = getUsers().find((candidate) => candidate.email === normalizedEmail);
        if (!user) return null;
        const passwordHash = await hashPassword(password, user.salt);
        if (passwordHash !== user.passwordHash) return null;
        writeJson(sessionStorage, STORAGE_KEYS.session, { userId: user.id });
        return publicUser(user);
    }

    function logout() {
        sessionStorage.removeItem(STORAGE_KEYS.session);
    }

    function getCurrentUser() {
        const session = readJson(sessionStorage, STORAGE_KEYS.session, null);
        if (!session) return null;
        return publicUser(getUsers().find((user) => user.id === session.userId));
    }

    function requireAuth() {
        const user = getCurrentUser();
        if (!user) {
            window.location.replace('../telaLogin/index.html');
            return null;
        }
        return user;
    }

    function requireUser() {
        const user = getCurrentUser();
        if (!user) throw new Error('Faça login para continuar.');
        return user;
    }

    function updateProfile(data) {
        const me = requireUser();
        const users = getUsers();
        const user = users.find((u) => u.id === me.id);
        const fullName = String(data.fullName || '').trim();
        if (fullName.length < 3) throw new Error('Informe um nome válido.');
        const phoneDigits = String(data.phone || '').replace(/\D/g, '');
        if (phoneDigits.length < 10 || phoneDigits.length > 11) throw new Error('Informe um telefone válido com DDD.');
        if (!String(data.city || '').trim()) throw new Error('Informe a cidade.');
        if (!/^[A-Za-z]{2}$/.test(String(data.state || '').trim())) throw new Error('Selecione o estado.');

        user.fullName = fullName;
        user.phone = String(data.phone).trim();
        user.city = String(data.city).trim();
        user.state = String(data.state).trim().toUpperCase();
        user.bio = String(data.bio || '').trim().slice(0, 300);
        if (data.avatar !== undefined) user.avatar = data.avatar;
        saveUsers(users);

        // Mantém os dados do anunciante atualizados nos anúncios.
        const products = getProducts().map((p) => (p.vendedor && p.vendedor.id === user.id
            ? { ...p, vendedor: { ...p.vendedor, nome: user.fullName, cidade: user.city, estado: user.state, telefone: user.phone, foto: user.avatar || '' } }
            : p));
        saveProducts(products);
        return publicUser(user);
    }

    async function changePassword(currentPassword, newPassword) {
        const me = requireUser();
        const users = getUsers();
        const user = users.find((u) => u.id === me.id);
        if (await hashPassword(currentPassword, user.salt) !== user.passwordHash) {
            throw new Error('A senha atual está incorreta.');
        }
        if (String(newPassword).length < 6) throw new Error('A nova senha deve ter pelo menos 6 caracteres.');
        user.salt = createSalt();
        user.passwordHash = await hashPassword(newPassword, user.salt);
        saveUsers(users);
    }

    /** Dados públicos de um usuário ou anunciante (inclui anunciantes de exemplo). */
    function getPublicProfile(id) {
        const user = getUsers().find((u) => u.id === id);
        if (user) {
            return { id: user.id, nome: user.fullName, cidade: user.city, estado: user.state, telefone: user.phone,
                foto: user.avatar || '', bio: user.bio || '', accountType: user.accountType, isUser: true, createdAt: user.createdAt };
        }
        const product = getProducts().find((p) => p.vendedor && p.vendedor.id === id);
        return product ? { ...product.vendedor, bio: '', isUser: false } : null;
    }

    function findSellerByName(name) {
        if (!name) return null;
        for (const product of getProducts()) {
            if (product.vendedor && product.vendedor.nome === name) return getPublicProfile(product.vendedor.id);
        }
        return null;
    }

    /* ---------- produtos ---------- */
    function getProducts() {
        return readJson(localStorage, STORAGE_KEYS.products, []).map(normalizeProduct);
    }
    function saveProducts(products) {
        writeJson(localStorage, STORAGE_KEYS.products, products);
    }
    function getProductById(id) {
        return getProducts().find((product) => String(product.id) === String(id));
    }
    function getProductsBySeller(sellerId) {
        return getProducts().filter((product) => product.vendedor && product.vendedor.id === sellerId);
    }
    function isDonation(product) {
        return Boolean(product) && product.tipo === 'doacao';
    }
    function isExpired(product) {
        return Boolean(product && product.validade) && product.validade < todayIso();
    }
    /** ativo | pausado | esgotado | vencido */
    function getProductStatus(product) {
        if (isExpired(product)) return 'vencido';
        if (product.status === 'pausado') return 'pausado';
        if (Number(product.estoque) <= 0) return 'esgotado';
        return 'ativo';
    }
    function isAvailable(product) {
        return getProductStatus(product) === 'ativo';
    }
    function discountPercent(product) {
        if (isDonation(product) || !product.precoOriginal || product.precoOriginal <= product.preco) return 0;
        return Math.round((1 - product.preco / product.precoOriginal) * 100);
    }

    function validateProductData(data) {
        if (String(data.nome || '').trim().length < 2) throw new Error('Informe o nome do alimento.');
        if (!String(data.marca || '').trim()) throw new Error('Informe a marca.');
        if (!CATEGORIES[data.categoria]) throw new Error('Selecione a categoria.');
        if (!data.validade) throw new Error('Informe a data de validade.');
        if (data.validade < todayIso()) throw new Error('Não é possível anunciar um alimento vencido.');
        const estoque = Number(data.estoque);
        if (!Number.isInteger(estoque) || estoque < 0 || estoque > 999) throw new Error('Informe a quantidade em estoque (0 a 999).');
        if (data.tipo !== 'doacao') {
            if (!Number.isFinite(Number(data.preco)) || Number(data.preco) <= 0) throw new Error('Informe um preço maior que zero.');
            if (data.precoOriginal && Number(data.precoOriginal) <= Number(data.preco)) {
                throw new Error('O preço original deve ser maior que o preço de venda.');
            }
        }
        if (!String(data.cidade || '').trim()) throw new Error('Informe a cidade.');
        if (!data.estado) throw new Error('Selecione o estado.');
    }

    function productFields(data) {
        const donation = data.tipo === 'doacao';
        return {
            nome: data.nome.trim(),
            marca: data.marca.trim(),
            categoria: data.categoria,
            descricao: String(data.descricao || '').trim().slice(0, 400),
            cidade: data.cidade.trim(),
            estado: data.estado.trim().toUpperCase(),
            validade: data.validade,
            delivery: data.delivery,
            tipo: donation ? 'doacao' : 'venda',
            preco: donation ? 0 : Number(data.preco),
            precoOriginal: donation ? 0 : Number(data.precoOriginal || 0),
            estoque: Number(data.estoque)
        };
    }

    function addProduct(data) {
        const user = requireUser();
        validateProductData(data);
        const product = {
            id: createId('produto'),
            ...productFields(data),
            status: 'ativo',
            imagem: data.imagem || '../fotos/placeholder-produto.svg',
            vendedor: { id: user.id, nome: user.fullName, cidade: user.city, estado: user.state, telefone: user.phone, foto: user.avatar || '' },
            createdAt: new Date().toISOString()
        };
        const products = getProducts();
        products.push(product);
        saveProducts(products);
        return product;
    }

    function ownProduct(id) {
        const user = requireUser();
        const products = getProducts();
        const product = products.find((p) => p.id === id);
        if (!product) throw new Error('Anúncio não encontrado.');
        if (!product.vendedor || product.vendedor.id !== user.id) throw new Error('Você só pode alterar os seus anúncios.');
        return { products, product };
    }

    function updateProduct(id, data) {
        validateProductData(data);
        const { products, product } = ownProduct(id);
        Object.assign(product, productFields(data), { updatedAt: new Date().toISOString() });
        if (data.imagem) product.imagem = data.imagem;
        saveProducts(products);
        return product;
    }

    function setProductStatus(id, status) {
        const { products, product } = ownProduct(id);
        product.status = status === 'pausado' ? 'pausado' : 'ativo';
        saveProducts(products);
        return product;
    }

    function setStock(id, quantity) {
        const { products, product } = ownProduct(id);
        product.estoque = Math.max(0, Math.min(999, Math.round(Number(quantity) || 0)));
        saveProducts(products);
        return product;
    }

    function deleteProduct(id) {
        const { products } = ownProduct(id);
        saveProducts(products.filter((p) => p.id !== id));
    }

    function readImageFile(file) {
        return new Promise((resolve, reject) => {
            if (!file) { resolve(''); return; }
            if (!file.type.startsWith('image/')) { reject(new Error('Selecione um arquivo de imagem válido.')); return; }
            if (file.size > 1024 * 1024) { reject(new Error('A imagem deve ter no máximo 1 MB.')); return; }
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = () => reject(new Error('Não foi possível ler a imagem.'));
            reader.readAsDataURL(file);
        });
    }

    /* ---------- favoritos ---------- */
    function getFavoriteIds() {
        const user = getCurrentUser();
        if (!user) return [];
        return readJson(localStorage, STORAGE_KEYS.favorites, {})[user.id] || [];
    }
    function isFavorite(productId) {
        return getFavoriteIds().includes(String(productId));
    }
    function toggleFavorite(productId) {
        const user = requireUser();
        const all = readJson(localStorage, STORAGE_KEYS.favorites, {});
        const list = all[user.id] || [];
        const id = String(productId);
        all[user.id] = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
        writeJson(localStorage, STORAGE_KEYS.favorites, all);
        return all[user.id].includes(id);
    }
    function getFavorites() {
        const ids = getFavoriteIds();
        return getProducts().filter((p) => ids.includes(String(p.id)));
    }

    /* ---------- carrinho ---------- */
    function getCart() {
        const user = getCurrentUser();
        if (!user) return [];
        const carts = readJson(localStorage, STORAGE_KEYS.cart, {});
        if (Array.isArray(carts)) return carts;
        return carts[user.id] || [];
    }
    function saveCart(cart) {
        const user = requireUser();
        const storedCarts = readJson(localStorage, STORAGE_KEYS.cart, {});
        const carts = Array.isArray(storedCarts) ? {} : storedCarts;
        carts[user.id] = cart;
        writeJson(localStorage, STORAGE_KEYS.cart, carts);
    }
    function maxQuantity(product) {
        return Math.max(0, Math.min(MAX_PER_ITEM, Number(product.estoque) || 0));
    }
    function addToCart(productId, quantity = 1) {
        const user = requireUser();
        const product = getProductById(productId);
        if (!product) throw new Error('Produto não encontrado.');
        if (product.vendedor && product.vendedor.id === user.id) throw new Error('Você não pode comprar o seu próprio anúncio.');
        if (!isAvailable(product)) throw new Error('Este produto não está disponível no momento.');
        const cart = getCart();
        const existing = cart.find((item) => String(item.productId) === String(productId));
        const limit = maxQuantity(product);
        if (existing) {
            existing.quantity = Math.min(limit, existing.quantity + quantity);
        } else {
            cart.push({ productId: String(productId), quantity: Math.max(1, Math.min(limit, quantity)) });
        }
        saveCart(cart);
    }
    function updateCartItem(productId, quantity) {
        const cart = getCart();
        const item = cart.find((candidate) => String(candidate.productId) === String(productId));
        const product = getProductById(productId);
        if (!item || !product) return;
        item.quantity = Math.max(1, Math.min(Math.max(1, maxQuantity(product)), Number(quantity) || 1));
        saveCart(cart);
    }
    function removeFromCart(productId) {
        saveCart(getCart().filter((item) => String(item.productId) !== String(productId)));
    }
    function clearCart() {
        saveCart([]);
    }
    function getCartDetails() {
        return getCart().map((item) => {
            const product = getProductById(item.productId);
            if (!product) return null;
            const available = isAvailable(product);
            const quantity = Math.min(item.quantity, Math.max(1, maxQuantity(product)));
            return { ...item, quantity, product, available, maxQuantity: maxQuantity(product), subtotal: product.preco * quantity };
        }).filter(Boolean);
    }
    function getCartCount() {
        return getCart().reduce((total, item) => total + item.quantity, 0);
    }

    /* ---------- pedidos ---------- */
    function getAllOrders() {
        return readJson(localStorage, STORAGE_KEYS.orders, []).map(normalizeOrder);
    }
    function saveOrders(orders) {
        writeJson(localStorage, STORAGE_KEYS.orders, orders);
    }
    function sortByDateDesc(list) {
        return list.slice().sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    }

    /** Cria um pedido por anunciante e dá baixa no estoque. Retorna a lista de pedidos. */
    function createOrder(data) {
        const user = requireUser();
        const items = getCartDetails();
        if (items.length === 0) throw new Error('O carrinho está vazio.');
        const unavailable = items.find((item) => !item.available || item.quantity > item.product.estoque);
        if (unavailable) throw new Error(`"${unavailable.product.nome}" não tem estoque suficiente. Ajuste o carrinho.`);
        if (String(data.address || '').trim().length < 5) throw new Error('Informe o endereço de entrega ou retirada.');

        const groups = new Map();
        items.forEach((item) => {
            const sellerId = item.product.vendedor.id;
            if (!groups.has(sellerId)) groups.set(sellerId, []);
            groups.get(sellerId).push(item);
        });

        const now = new Date().toISOString();
        const base = Date.now().toString(36).toUpperCase();
        const orders = getAllOrders();
        const products = getProducts();
        const created = [];
        let index = 0;

        groups.forEach((groupItems, sellerId) => {
            index += 1;
            const onlyDonations = groupItems.every((i) => isDonation(i.product));
            const order = {
                id: `FL-${base}${groups.size > 1 ? '-' + index : ''}`,
                userId: user.id,
                customerName: user.fullName,
                sellerId,
                sellerName: groupItems[0].product.vendedor.nome,
                address: data.address.trim(),
                paymentMethod: onlyDonations ? 'Doação' : data.paymentMethod,
                items: groupItems.map((i) => ({
                    productId: i.product.id, name: i.product.nome, tipo: i.product.tipo,
                    unitPrice: i.product.preco, originalPrice: i.product.precoOriginal || 0,
                    quantity: i.quantity, subtotal: i.subtotal, imagem: i.product.imagem
                })),
                total: groupItems.reduce((sum, i) => sum + i.subtotal, 0),
                status: 'pendente',
                history: [{ status: 'pendente', at: now }],
                createdAt: now
            };
            if (!onlyDonations && !order.paymentMethod) throw new Error('Escolha uma forma de pagamento.');
            groupItems.forEach((i) => {
                const p = products.find((x) => x.id === i.product.id);
                if (p) p.estoque = Math.max(0, Number(p.estoque) - i.quantity);
            });
            orders.push(order);
            created.push(order);
        });

        saveProducts(products);
        saveOrders(orders);
        clearCart();
        return created;
    }

    function getOrdersForCurrentUser() {
        const user = getCurrentUser();
        if (!user) return [];
        return sortByDateDesc(getAllOrders().filter((order) => order.userId === user.id));
    }
    function getOrdersForSeller() {
        const user = getCurrentUser();
        if (!user) return [];
        return sortByDateDesc(getAllOrders().filter((order) => order.sellerId === user.id));
    }

    /** O anunciante avança o status ou cancela; o comprador só cancela enquanto aguarda confirmação. */
    function updateOrderStatus(orderId, status) {
        const user = requireUser();
        const orders = getAllOrders();
        const order = orders.find((o) => o.id === orderId);
        if (!order) throw new Error('Pedido não encontrado.');
        if (!ORDER_STATUS[status]) throw new Error('Status inválido.');
        const isSeller = order.sellerId === user.id;
        const isBuyer = order.userId === user.id;
        if (!isSeller && !isBuyer) throw new Error('Você não tem permissão para alterar este pedido.');
        if (['concluido', 'cancelado'].includes(order.status)) throw new Error('Este pedido já foi encerrado.');
        if (isBuyer && !isSeller && !(status === 'cancelado' && order.status === 'pendente')) {
            throw new Error('Só é possível cancelar enquanto o pedido aguarda confirmação.');
        }

        if (status === 'cancelado') {
            const products = getProducts();
            order.items.forEach((item) => {
                const p = products.find((x) => x.id === item.productId);
                if (p) p.estoque = Number(p.estoque) + item.quantity;
            });
            saveProducts(products);
        }
        order.status = status;
        order.history = [...(order.history || []), { status, at: new Date().toISOString(), by: isSeller ? 'anunciante' : 'comprador' }];
        saveOrders(orders);
        return order;
    }
    function nextOrderStatus(status) {
        const i = ORDER_FLOW.indexOf(status);
        return i >= 0 && i < ORDER_FLOW.length - 1 ? ORDER_FLOW[i + 1] : null;
    }

    /* ---------- mensagens ---------- */
    function getAllMessages() {
        return readJson(localStorage, STORAGE_KEYS.messages, []).map(normalizeMessage);
    }
    function sendMessage(to, text, productId = '') {
        const user = requireUser();
        const target = typeof to === 'string' ? getPublicProfile(to) : to;
        if (!target || !target.id) throw new Error('Destinatário não encontrado.');
        if (target.id === user.id) throw new Error('Você não pode enviar mensagem para si mesmo.');
        const clean = String(text || '').trim();
        if (!clean) throw new Error('Digite uma mensagem.');
        const messages = getAllMessages();
        const message = {
            id: createId('mensagem'), fromUserId: user.id, fromName: user.fullName,
            toUserId: target.id, toName: target.nome, productId: productId || '',
            text: clean.slice(0, 500), createdAt: new Date().toISOString(), read: false
        };
        messages.push(message);
        writeJson(localStorage, STORAGE_KEYS.messages, messages);
        return message;
    }
    function getConversations() {
        const user = getCurrentUser();
        if (!user) return [];
        const map = new Map();
        getAllMessages().forEach((m) => {
            if (m.fromUserId !== user.id && m.toUserId !== user.id) return;
            const mine = m.fromUserId === user.id;
            const otherId = mine ? m.toUserId : m.fromUserId;
            const otherName = mine ? m.toName : m.fromName;
            const conv = map.get(otherId) || { otherId, otherName, last: null, unread: 0, count: 0 };
            conv.count += 1;
            if (!mine && !m.read) conv.unread += 1;
            if (!conv.last || m.createdAt > conv.last.createdAt) conv.last = m;
            map.set(otherId, conv);
        });
        return [...map.values()].sort((a, b) => b.last.createdAt.localeCompare(a.last.createdAt));
    }
    function getThread(otherId) {
        const user = getCurrentUser();
        if (!user) return [];
        return getAllMessages()
            .filter((m) => (m.fromUserId === user.id && m.toUserId === otherId) || (m.fromUserId === otherId && m.toUserId === user.id))
            .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    }
    function markThreadRead(otherId) {
        const user = getCurrentUser();
        if (!user) return;
        const messages = getAllMessages();
        let changed = false;
        messages.forEach((m) => {
            if (m.fromUserId === otherId && m.toUserId === user.id && !m.read) { m.read = true; changed = true; }
        });
        if (changed) writeJson(localStorage, STORAGE_KEYS.messages, messages);
    }
    function getUnreadCount() {
        return getConversations().reduce((sum, c) => sum + c.unread, 0);
    }

    /* ---------- estatísticas ---------- */
    function getSellerStats(days = 7) {
        const user = getCurrentUser();
        const orders = getOrdersForSeller();
        const valid = orders.filter((o) => o.status !== 'cancelado');
        const products = user ? getProductsBySeller(user.id) : [];
        const byStatus = { ativo: 0, pausado: 0, esgotado: 0, vencido: 0 };
        products.forEach((p) => { byStatus[getProductStatus(p)] += 1; });

        const series = [];
        for (let i = days - 1; i >= 0; i -= 1) {
            const day = daysFromToday(-i);
            let vendas = 0; let doacoes = 0;
            valid.forEach((o) => {
                if (isoDate(new Date(o.createdAt)) !== day) return;
                o.items.forEach((it) => { if (it.tipo === 'doacao') doacoes += it.quantity; else vendas += it.quantity; });
            });
            series.push({ day, vendas, doacoes });
        }

        let revenue = 0; let itemsSold = 0; let itemsDonated = 0; let savedValue = 0;
        valid.forEach((o) => o.items.forEach((it) => {
            if (it.tipo === 'doacao') itemsDonated += it.quantity;
            else { itemsSold += it.quantity; revenue += it.subtotal; }
        }));
        valid.forEach((o) => o.items.forEach((it) => { savedValue += (it.originalPrice || it.unitPrice) * it.quantity; }));

        return {
            revenue, itemsSold, itemsDonated, itemsSaved: itemsSold + itemsDonated, savedValue,
            ordersTotal: valid.length,
            ordersOpen: orders.filter((o) => ['pendente', 'confirmado', 'pronto'].includes(o.status)).length,
            ordersPending: orders.filter((o) => o.status === 'pendente').length,
            products: products.length, byStatus,
            lowStock: products.filter((p) => getProductStatus(p) === 'ativo' && p.estoque <= LOW_STOCK),
            expiringSoon: products.filter((p) => {
                if (isExpired(p)) return false;
                const diff = (new Date(p.validade + 'T00:00:00') - new Date(todayIso() + 'T00:00:00')) / 86400000;
                return diff <= 7;
            }),
            series
        };
    }

    function getBuyerImpact() {
        const orders = getOrdersForCurrentUser().filter((o) => o.status !== 'cancelado');
        let items = 0; let spent = 0; let economy = 0; let donationsReceived = 0;
        orders.forEach((o) => o.items.forEach((it) => {
            items += it.quantity;
            if (it.tipo === 'doacao') donationsReceived += it.quantity;
            else {
                spent += it.subtotal;
                if (it.originalPrice > it.unitPrice) economy += (it.originalPrice - it.unitPrice) * it.quantity;
            }
        }));
        return { orders: orders.length, items, spent, economy, donationsReceived };
    }

    /* ---------- formatação ---------- */
    function formatCurrency(value) {
        return Number(value).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    }
    function formatDate(isoDateValue) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDateValue || '')) return isoDateValue || '';
        const [year, month, day] = isoDateValue.split('-');
        return `${day}/${month}/${year}`;
    }
    function formatDateTime(iso) {
        const d = new Date(iso);
        if (Number.isNaN(d.getTime())) return '';
        return d.toLocaleDateString('pt-BR') + ' às ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    }
    function escapeHtml(value) {
        return String(value ?? '')
            .replaceAll('&', '&amp;')
            .replaceAll('<', '&lt;')
            .replaceAll('>', '&gt;')
            .replaceAll('"', '&quot;')
            .replaceAll("'", '&#039;');
    }

    initialize();

    window.FoodLoop = Object.freeze({
        CATEGORIES, ORDER_STATUS, MAX_PER_ITEM, LOW_STOCK,
        registerUser, login, logout, getCurrentUser, requireAuth, updateProfile, changePassword,
        getPublicProfile, findSellerByName,
        getProducts, getProductById, getProductsBySeller, isDonation, isExpired, isAvailable, getProductStatus,
        discountPercent, addProduct, updateProduct, setProductStatus, setStock, deleteProduct, readImageFile,
        getFavoriteIds, isFavorite, toggleFavorite, getFavorites,
        getCart, getCartCount, addToCart, updateCartItem, removeFromCart, clearCart, getCartDetails,
        createOrder, getOrdersForCurrentUser, getOrdersForSeller, updateOrderStatus, nextOrderStatus,
        sendMessage, getConversations, getThread, markThreadRead, getUnreadCount,
        getSellerStats, getBuyerImpact,
        formatCurrency, formatDate, formatDateTime, escapeHtml
    });
})();
