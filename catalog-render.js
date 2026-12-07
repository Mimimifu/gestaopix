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

document.querySelectorAll('aside button').forEach(button => {
    const label = button.querySelector('.txt');
    if (label) button.setAttribute('aria-label', label.textContent.trim());
});
