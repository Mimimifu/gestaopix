'use strict';

let clientePeer = null;
let canalPeer = null;

function conectarSalaPeer(dados) {
    const status = document.getElementById('status');
    if (typeof dados.sala !== 'string' || dados.sala.length > 120 || typeof dados.peerId !== 'string' || !/^gestaopix-[a-f0-9-]{36}$/.test(dados.peerId)) {
        status.textContent = 'Link PeerJS inválido. Solicite um novo link ao lojista.';
        return;
    }
    salaAtual = dados.sala;
    document.getElementById('salaBadge').textContent = 'Sala: ' + salaAtual;
    document.getElementById('in-sala').value = salaAtual;
    document.getElementById('supabaseStatus').textContent = 'PeerJS: conectando';
    document.getElementById('realtimeBadge').textContent = 'PeerJS';
    db = [];
    render();
    updFilt();
    status.textContent = 'Conectando ao lojista. Confirme a chave PIX com ele antes de pagar.';
    if (typeof Peer !== 'function') { status.textContent = 'PeerJS indisponível neste navegador.'; return; }
    try {
        clientePeer = new Peer();
        clientePeer.on('open', () => {
            canalPeer = clientePeer.connect(dados.peerId, { reliable: true });
            canalPeer.on('open', () => { status.textContent = 'Conectado. Aguardando o catálogo; confirme a chave PIX com o lojista antes de pagar.'; });
            canalPeer.on('data', mensagem => {
                if (!mensagem || mensagem.tipo !== 'catalogo' || !Array.isArray(mensagem.produtos) || mensagem.produtos.length > 1000) return;
                db = mensagem.produtos.filter(p => p && typeof p === 'object' && typeof p.name === 'string' && p.name.length <= 500 && typeof p.id === 'string');
                render();
                updFilt();
                document.getElementById('supabaseStatus').className = 'status-supabase online';
                document.getElementById('supabaseStatus').textContent = 'PeerJS conectado';
                status.textContent = db.length + ' produtos recebidos. Confirme a chave PIX com o lojista antes de pagar.';
            });
            canalPeer.on('close', () => { status.textContent = 'Conexão encerrada. Solicite ao lojista que mantenha a página aberta.'; });
            canalPeer.on('error', () => { status.textContent = 'Não foi possível conectar. Verifique se o lojista está online.'; });
        });
        clientePeer.on('error', () => { status.textContent = 'PeerJS indisponível ou lojista offline. Tente novamente mais tarde.'; });
    } catch { status.textContent = 'Não foi possível iniciar o PeerJS neste navegador.'; }
}
