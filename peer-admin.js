'use strict';

let adminPeer = null;
const clientesPeer = new Set();
window.peerAdminId = null;

function statusPeer(texto, ativo = false) {
    const badge = document.getElementById('supabaseStatus');
    badge.className = 'status-supabase ' + (ativo ? 'online' : 'offline');
    badge.textContent = texto;
    document.getElementById('status').textContent = texto;
    document.getElementById('realtimeBadge').textContent = ativo ? 'PeerJS' : 'Desconectado';
}

function pararPeerAdmin() {
    for (const cliente of clientesPeer) cliente.close();
    clientesPeer.clear();
    if (adminPeer) adminPeer.destroy();
    adminPeer = null;
    window.peerAdminId = null;
}

function enviarCatalogoPeer() {
    for (const cliente of clientesPeer) {
        if (cliente.open) {
            try { cliente.send({ tipo: 'catalogo', produtos: db }); }
            catch { statusPeer('PeerJS: não foi possível enviar o catálogo.'); }
        }
    }
}

function iniciarConexaoSelecionada() {
    const modo = document.getElementById('connectionMode').value;
    pararPeerAdmin();
    if (realtimeSubscription) { realtimeSubscription.unsubscribe(); realtimeSubscription = null; }
    supabaseClient = null;
    if (modo === 'supabase') {
        if (supabaseConfig) testarSupabase();
        else statusPeer('Supabase: configure a URL e a chave pública.');
        return;
    }
    if (!salaAtual || salaAtual === 'local') { statusPeer('PeerJS: crie uma sala para gerar o link.'); return; }
    if (typeof Peer !== 'function' || !window.crypto?.randomUUID) { statusPeer('PeerJS indisponível. Use HTTPS e verifique a biblioteca.'); return; }
    try {
        const storageKey = 'gpx_peer_id_' + encodeURIComponent(salaAtual);
        let id = localStorage.getItem(storageKey);
        if (!id || !/^gestaopix-[a-f0-9-]{36}$/.test(id)) {
            id = 'gestaopix-' + crypto.randomUUID();
            localStorage.setItem(storageKey, id);
        }
        statusPeer('PeerJS: conectando ao servidor de sinalização…');
        const current = adminPeer = new Peer(id);
        current.on('open', peerId => {
            if (adminPeer !== current) return;
            window.peerAdminId = peerId;
            statusPeer('PeerJS pronto. Mantenha esta página aberta para atender clientes.', true);
        });
        current.on('connection', cliente => {
            if (adminPeer !== current || clientesPeer.size >= 50) { cliente.close(); return; }
            clientesPeer.add(cliente);
            cliente.on('open', () => {
                try { cliente.send({ tipo: 'catalogo', produtos: db }); }
                catch { statusPeer('PeerJS: não foi possível enviar o catálogo.'); }
            });
            cliente.on('close', () => clientesPeer.delete(cliente));
            cliente.on('error', () => clientesPeer.delete(cliente));
        });
        current.on('disconnected', () => {
            if (adminPeer !== current) return;
            window.peerAdminId = null;
            statusPeer('PeerJS desconectado; tentando reconectar…');
            if (!current.destroyed) current.reconnect();
        });
        current.on('error', err => {
            if (adminPeer !== current) return;
            window.peerAdminId = null;
            statusPeer(err.type === 'unavailable-id' ? 'PeerJS: esta sala já está aberta em outro dispositivo ou aba.' : 'PeerJS indisponível. Verifique a rede e tente novamente.');
        });
    } catch { statusPeer('Não foi possível iniciar o PeerJS neste navegador.'); }
}

const seletorConexao = document.getElementById('connectionMode');
seletorConexao.value = localStorage.getItem('gpx_connection_mode') === 'supabase' ? 'supabase' : 'peer';
seletorConexao.addEventListener('change', () => {
    localStorage.setItem('gpx_connection_mode', seletorConexao.value);
    iniciarConexaoSelecionada();
});
