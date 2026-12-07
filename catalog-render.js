'use strict';

function imagemCatalogo(valor) {
    if (typeof valor !== 'string' || valor.length > 5000000) return null;
    if (/^data:image\/(png|jpeg|gif|webp);base64,[a-z0-9+/=]+$/i.test(valor)) return valor;
    try {
        const url = new URL(valor, location.href);
        return ['https:', 'http:'].includes(url.protocol) ? url.href : null;
    } catch { return null; }
}

render = function () {
    const list = document.getElementById('list');
    const q = document.getElementById('srch').value.toLowerCase();
    const filtro = document.getElementById('filt').value;
    const produtos = db.filter(p => p && String(p.name || '').toLowerCase().includes(q) && (filtro === 'Tudo' || p.cat === filtro));
    list.replaceChildren();
    if (!produtos.length) {
        const empty = document.createElement('p');
        empty.textContent = 'Nenhum produto disponível.';
        list.append(empty);
        return;
    }
    for (const p of produtos) {
        const card = document.createElement('article');
        card.className = 'card';
        const imagem = imagemCatalogo(p.img);
        if (imagem) {
            const img = document.createElement('img');
            img.src = imagem;
            img.alt = '';
            img.onerror = () => img.remove();
            card.append(img);
        }
        const categoria = document.createElement('small');
        categoria.style.cssText = 'font-weight:bold;color:var(--primary)';
        categoria.textContent = String(p.cat || 'Geral');
        const nome = document.createElement('strong');
        nome.textContent = String(p.name || 'Produto');
        const preco = document.createElement('span');
        preco.style.cssText = 'color:var(--primary);font-weight:bold';
        const valor = Number(p.price);
        preco.textContent = 'R$ ' + (Number.isFinite(valor) ? valor : 0).toFixed(2);
        const comprar = document.createElement('button');
        comprar.className = 'btn-p';
        comprar.textContent = 'Comprar';
        comprar.onclick = () => openPay(p.id);
        card.append(categoria, nome, preco, comprar);
        if (typeof openEdit === 'function') {
            const actions = document.createElement('div');
            actions.style.cssText = 'display:flex;gap:4px;margin-top:5px';
            const edit = document.createElement('button');
            edit.className = 'btn-s';
            edit.textContent = 'Editar';
            edit.onclick = () => openEdit(p.id);
            const remove = document.createElement('button');
            remove.className = 'btn-s';
            remove.textContent = 'Excluir';
            remove.onclick = () => del(p.id);
            actions.append(edit, remove);
            card.append(actions);
        }
        list.append(card);
    }
};

updFilt = function () {
    const select = document.getElementById('filt');
    const current = select.value;
    const categories = ['Tudo', ...new Set(db.map(p => p && p.cat).filter(c => typeof c === 'string' && c && c !== 'Tudo'))];
    select.replaceChildren(...categories.map(c => new Option(c, c)));
    if (categories.includes(current)) select.value = current;
};

const traducoes = {
    'Idioma': ['Language', '語言'],
    'Novo Produto': ['New product', '新增商品'],
    'Criar Sala': ['Create room', '建立房間'],
    'Entrar na Sala': ['Join room', '加入房間'],
    'Importar': ['Import', '匯入'],
    'Exportar': ['Export', '匯出'],
    'Auditoria': ['Audit', '稽核'],
    'Tema': ['Theme', '主題'],
    'Lado': ['Side', '位置'],
    'Como Usar': ['How to use', '使用說明'],
    'Apoiar': ['Support', '支持'],
    'Buscar...': ['Search...', '搜尋...'],
    'Tudo': ['All', '全部'],
    'Comprar': ['Buy', '購買'],
    'Editar': ['Edit', '編輯'],
    'Excluir': ['Delete', '刪除'],
    'Nenhum produto disponível.': ['No products available.', '目前沒有商品。'],
    'Copiar Link da Sala': ['Copy room link', '複製房間連結'],
    'Conexão': ['Connection', '連線方式'],
    'PeerJS (padrão)': ['PeerJS (default)', 'PeerJS（預設）'],
    'Desconectado': ['Disconnected', '未連線'],
    '👤 Cliente': ['👤 Customer', '👤 顧客'],
    '🛍️ Cliente': ['🛍️ Customer', '🛍️ 顧客'],
    '🏠 Sala: nenhuma': ['🏠 Room: none', '🏠 房間：無'],
    '📡 Local': ['📡 Local', '📡 本機'],
    'Modo local': ['Local mode', '本機模式'],
    'Entre em uma sala para ver os produtos.': ['Join a room to see products.', '加入房間以查看商品。'],
    '💬 Suporte': ['💬 Support', '💬 支援'],
    'Mensagem...': ['Message...', '訊息...'],
    '📦 Produto': ['📦 Product', '📦 商品'],
    'Nome do produto': ['Product name', '商品名稱'],
    'Categoria': ['Category', '分類'],
    'Preço (R$)': ['Price (R$)', '價格（R$）'],
    'Sua chave PIX': ['Your PIX key', '您的 PIX 金鑰'],
    '💾 Salvar': ['💾 Save', '💾 儲存'],
    'Sair': ['Exit', '離開'],
    'Fechar': ['Close', '關閉'],
    'Chave PIX': ['PIX key', 'PIX 金鑰'],
    'Produto:': ['Product:', '商品：'],
    '☁️ Configurar Supabase': ['☁️ Configure Supabase', '☁️ 設定 Supabase'],
    'Configuração': ['Configuration', '設定'],
    'Informe a URL e a chave pública anon ou publishable do seu próprio projeto. Elas serão incluídas no link. Nunca use a chave secreta ou service_role.': ['Enter the URL and public anon or publishable key from your own project. They will be included in the link. Never use a secret or service_role key.', '請輸入您自己專案的網址和公開 anon 或 publishable 金鑰。這些資訊會包含在連結中。切勿使用秘密金鑰或 service_role 金鑰。'],
    'URL (ex: https://xxx.supabase.co)': ['URL (e.g. https://xxx.supabase.co)', '網址（例如 https://xxx.supabase.co）'],
    'Chave anon (ex: eyJ...)': ['Anon key (e.g. eyJ...)', 'Anon 金鑰（例如 eyJ...）'],
    '💾 Salvar e Conectar': ['💾 Save and connect', '💾 儲存並連線'],
    '🔌 Testar': ['🔌 Test', '🔌 測試'],
    '⛔ Desconectar': ['⛔ Disconnect', '⛔ 中斷連線'],
    '🔗 Link da Sala': ['🔗 Room link', '🔗 房間連結'],
    '📋 Copiar Link': ['📋 Copy link', '📋 複製連結'],
    'Carregando...': ['Loading...', '載入中...'],
    'Compartilhe somente com seus clientes. No modo PeerJS, mantenha o administrador aberto. A conexão usa um serviço público de sinalização e pode expor metadados de rede; ela pode falhar em algumas redes. O link dá acesso ao catálogo e não autentica o lojista; confirme a chave PIX antes de pagar. O chat existente funciona somente com Supabase.': ['Share only with your customers. In PeerJS mode, keep the admin page open. The connection uses a public signaling service and may expose network metadata; it may fail on some networks. The link gives access to the catalog and does not authenticate the seller; confirm the PIX key before paying. Chat only works with Supabase.', '請只與您的顧客分享。在 PeerJS 模式下，請保持管理頁面開啟。連線使用公開的訊令服務，可能會暴露網路中繼資料，也可能在某些網路中失敗。連結可存取商品目錄，但不會驗證賣家身分；付款前請確認 PIX 金鑰。聊天功能僅適用於 Supabase。'],
    'Guia GestãoPIX': ['GestãoPIX guide', 'GestãoPIX 使用指南'],
    '1. Crie uma Sala': ['1. Create a room', '1. 建立房間'],
    'Use o botão 📡 para criar uma sala no Supabase, coloque o nome e solicite que o cliente entre na mesma sala.': ['Use the create room button, choose a name and share the room link with your customer.', '使用建立房間按鈕，選擇名稱並與顧客分享房間連結。'],
    '2. Crie seu Catálogo': ['2. Create your catalog', '2. 建立商品目錄'],
    'Use o botão ➕ para cadastrar seus produtos, fotos, preços e sua chave PIX. Tudo fica salvo no seu celular.': ['Use the new product button to add products, photos, prices and your PIX key. Your catalog is saved on this device.', '使用新增商品按鈕，加入商品、圖片、價格和 PIX 金鑰。商品目錄會儲存在此裝置上。'],
    '3. Exportar (Sua Loja no Arquivo)': ['3. Export your store', '3. 匯出商店'],
    'Clique em 📤 Exportar. O sistema gera um arquivo .json. Esse arquivo é a sua loja. Mande ele pelo WhatsApp ou E-mail para o seu cliente.': ['Export your catalog as a JSON file to back up or share.', '將商品目錄匯出為 JSON 檔案，以便備份或分享。'],
    '4. Importar (O Cliente vê)': ['4. Import a catalog', '4. 匯入商品目錄'],
    'O cliente abre o site e clica em 📥 Importar. Ao selecionar o seu arquivo, ele verá seus produtos e o botão de comprar.': ['Import a JSON catalog file in the admin page.', '在管理頁面匯入 JSON 商品目錄檔案。'],
    '5. Venda Direta': ['5. Direct sales', '5. 直接銷售'],
    'O cliente clica em comprar, copia sua chave e te paga. Sem intermediários, sem taxas, sem demora.': ['The customer selects a product, copies the PIX key and pays you directly.', '顧客選擇商品、複製 PIX 金鑰並直接付款給您。'],
    'Entendi, vamos vender!': ['Got it, let’s sell!', '瞭解，開始銷售！'],
    '🌐 Entrar na Sala': ['🌐 Join room', '🌐 加入房間'],
    'Digite o código ou ID da sala fornecido pelo lojista': ['Enter the room code or ID provided by the seller', '輸入賣家提供的房間代碼或 ID'],
    'Código da Sala ou ID (ex: loja1)': ['Room code or ID (e.g. shop1)', '房間代碼或 ID（例如 shop1）'],
    '🔗 Conectar': ['🔗 Connect', '🔗 連線'],
    'Cancelar': ['Cancel', '取消'],
    '📖 Como Usar': ['📖 How to use', '📖 使用說明'],
    '1. Entrar na Sala': ['1. Join a room', '1. 加入房間'],
    'Use 🌐 e digite o código fornecido pelo lojista.': ['Use the join room button and enter the code provided by the seller.', '使用加入房間按鈕，輸入賣家提供的代碼。'],
    '2. Ver Produtos': ['2. Browse products', '2. 瀏覽商品'],
    'Navegue pelo catálogo e veja os produtos.': ['Browse the catalog to see products.', '瀏覽商品目錄以查看商品。'],
    '3. Comprar': ['3. Buy', '3. 購買'],
    'Clique em 🛒 Comprar, copie a chave PIX e pague.': ['Select Buy, copy the PIX key and pay.', '選擇「購買」，複製 PIX 金鑰並付款。'],
    '4. Chat': ['4. Chat', '4. 聊天'],
    'Use 💬 para conversar com o lojista.': ['Use chat to talk to the seller when using Supabase.', '使用 Supabase 時，可透過聊天聯絡賣家。'],
    'Entendi!': ['Got it!', '瞭解！'],
    '❤️ Apoiar': ['❤️ Support', '❤️ 支持'],
    'PeerJS: crie uma sala para gerar o link.': ['PeerJS: create a room to generate a link.', 'PeerJS：請先建立房間以產生連結。'],
    'PeerJS: conectando ao servidor de sinalização…': ['PeerJS: connecting to the signaling server…', 'PeerJS：正在連線至訊令伺服器…'],
    'PeerJS pronto. Mantenha esta página aberta para atender clientes.': ['PeerJS ready. Keep this page open to serve customers.', 'PeerJS 已就緒。請保持此頁面開啟以服務顧客。'],
    'PeerJS conectado': ['PeerJS connected', 'PeerJS 已連線'],
    'PeerJS: conectando': ['PeerJS: connecting', 'PeerJS：連線中'],
    'Supabase: configure a URL e a chave pública.': ['Supabase: configure the URL and public key.', 'Supabase：請設定網址和公開金鑰。'],
    'PeerJS indisponível. Use HTTPS e verifique a biblioteca.': ['PeerJS unavailable. Use HTTPS and check the library.', 'PeerJS 無法使用。請使用 HTTPS 並檢查程式庫。'],
    'PeerJS desconectado; tentando reconectar…': ['PeerJS disconnected; reconnecting…', 'PeerJS 已中斷連線；正在重新連線…'],
    'PeerJS indisponível. Verifique a rede e tente novamente.': ['PeerJS unavailable. Check your network and try again.', 'PeerJS 無法使用。請檢查網路後再試。'],
    'PeerJS: esta sala já está aberta em outro dispositivo ou aba.': ['PeerJS: this room is already open on another device or tab.', 'PeerJS：此房間已在其他裝置或分頁中開啟。'],
    'Conectando ao lojista. Confirme a chave PIX com ele antes de pagar.': ['Connecting to the seller. Confirm their PIX key before paying.', '正在連線至賣家。付款前請先確認 PIX 金鑰。'],
    'Conectado. Aguardando o catálogo; confirme a chave PIX com o lojista antes de pagar.': ['Connected. Waiting for the catalog; confirm the PIX key with the seller before paying.', '已連線。正在等待商品目錄；付款前請與賣家確認 PIX 金鑰。'],
    'Conexão encerrada. Solicite ao lojista que mantenha a página aberta.': ['Connection closed. Ask the seller to keep the page open.', '連線已結束。請賣家保持頁面開啟。'],
    'Não foi possível conectar. Verifique se o lojista está online.': ['Could not connect. Check whether the seller is online.', '無法連線。請確認賣家是否在線上。'],
    'PeerJS indisponível ou lojista offline. Tente novamente mais tarde.': ['PeerJS unavailable or seller offline. Try again later.', 'PeerJS 無法使用或賣家不在線上。請稍後再試。']
};

let idiomaAtual = ['pt', 'en', 'zh'].includes(localStorage.getItem('gestaopix-lang')) ? localStorage.getItem('gestaopix-lang') : 'pt';
const textosOriginais = new WeakMap();

function traduzirTexto(texto) {
    if (idiomaAtual === 'pt') return texto;
    const indice = idiomaAtual === 'en' ? 0 : 1;
    if (traducoes[texto]) return traducoes[texto][indice];
    const recebidos = texto.match(/^(\d+) produtos recebidos\. Confirme a chave PIX com o lojista antes de pagar\.$/);
    if (recebidos) return idiomaAtual === 'en' ? `${recebidos[1]} products received. Confirm the PIX key with the seller before paying.` : `已收到 ${recebidos[1]} 項商品。付款前請與賣家確認 PIX 金鑰。`;
    return texto;
}

function atualizarIdioma() {
    document.documentElement.lang = { pt: 'pt-BR', en: 'en', zh: 'zh-Hant' }[idiomaAtual];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
        const node = walker.currentNode;
        const parent = node.parentElement;
        if (!parent || parent.closest('script, style, #msgs, #codigoGerado, #p-n, #p-x, #salaBadge')) continue;
        if (parent.closest('#list') && !parent.closest('button') && parent.tagName !== 'P') continue;
        if (parent.tagName === 'OPTION' && parent.value !== 'Tudo' && parent.parentElement.id === 'filt') continue;
        const anterior = textosOriginais.get(node);
        const original = anterior && node.nodeValue === anterior.renderizado ? anterior.original : node.nodeValue;
        const chave = original.trim();
        const texto = traduzirTexto(chave);
        const renderizado = chave ? original.replace(chave, texto) : original;
        textosOriginais.set(node, { original, renderizado });
        if (node.nodeValue !== renderizado) node.nodeValue = renderizado;
    }
    document.querySelectorAll('input[placeholder]').forEach(input => {
        if (!input.dataset.placeholderOriginal) input.dataset.placeholderOriginal = input.placeholder;
        input.placeholder = traduzirTexto(input.dataset.placeholderOriginal);
    });
    document.querySelectorAll('aside button').forEach(button => {
        const label = button.querySelector('.txt');
        if (label) button.setAttribute('aria-label', label.textContent.trim());
    });
    document.querySelectorAll('[data-language]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.language === idiomaAtual)));
}

function setLang(idioma) {
    if (!['pt', 'en', 'zh'].includes(idioma)) return;
    idiomaAtual = idioma;
    localStorage.setItem('gestaopix-lang', idioma);
    atualizarIdioma();
    closeM();
}

const observadorIdioma = new MutationObserver(atualizarIdioma);
observadorIdioma.observe(document.body, { childList: true, characterData: true, subtree: true });
atualizarIdioma();
