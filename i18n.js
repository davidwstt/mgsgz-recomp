// mgsv-nx (2026-12-15; mgsgz-nx 2026-12-16: Ground Zeroes' texts): English / Português (Brasil) for the page's own texts. Each element marked data-i18n keeps its
// English HTML; PT below replaces it. The choice is kept in this browser (localStorage); the first visit follows the
// browser's language. The installer's messages while it works stay in English.
const PT = {
  h1: 'instalador web',
  chip_menu: 'Menu Gráficos',
  chip_alpha: 'Alpha inicial',
  chip_disc: 'Um disco',
  chip_local: '100% no seu navegador',
  lead: 'Monta o pacote do <strong>Nintendo Switch</strong> de <strong data-game="title"></strong> a partir da sua própria ' +
    'cópia. Tudo roda <strong>neste navegador</strong>: nada é enviado.',
  by: 'Por <a href="https://www.youtube.com/@Davidwstt" target="_blank" rel="noopener" style="color:#f0cb6a;font-weight:700;' +
    'text-decoration:none">▶ Davidwstt</a> no YouTube — se inscreva e ative o 🔔',
  already_h: 'Já instalou uma versão antiga? É só atualizar',
  already_p: 'Se você já criou um pacote com este instalador, <strong>não</strong> precisa dos discos de novo. Baixe só os ' +
    'arquivos novos (programa, shaders e configuração):',
  already_btn: 'Baixar a atualização (mgsgz-nx-update.zip)',
  already_ol: '<li>Extraia o zip na <strong>raiz do cartão SD</strong> e aceite <strong>substituir</strong> os arquivos.</li>' +
    '<li><strong>Mantenha</strong> a pasta <code>switch/mgsgz-nx/game_root</code>: os arquivos do jogo não mudam.</li>' +
    '<li>As configurações gráficas voltam ao padrão (Recomendado): ajuste de novo no menu Gráficos do jogo.</li>',
  already_first: 'Primeira vez? Pule este quadro e siga os passos abaixo.',
  s1_h: 'Escolha o seu jogo',
  s1_one: 'Escolher a imagem do disco (.iso)',
  s1_note: 'Selecione o <code>.iso</code> do seu Metal Gear Solid V: Ground Zeroes de Xbox 360 (um disco só). O instalador ' +
    'confere se é o jogo certo (title ID <code>4B4E085C</code>) e se o <code>Default.xex</code> é o suportado.',
  s2_h: 'Adicione as DLCs (opcional)',
  s2_pk: 'Escolher pacotes',
  s2_fd: 'Escolher uma pasta de pacotes',
  lsfg_h: 'Imagem mais lisa (opcional)',
  lsfg_p: 'O jogo pode completar os buracos com quadros gerados, e a tela fica mais perto dos 30. Para isso você precisa da ' +
    '<strong>sua própria cópia do Lossless Scaling</strong> (um programa pago da Steam). Não tem? Pule este passo: o jogo ' +
    'funciona igual, só com os quadros reais.',
  lsfg_ol: '<li>Na Steam, clique com o botão direito no <strong>Lossless Scaling</strong> → Propriedades → Betas e escolha ' +
    '<strong>lsfg-vk</strong>. Espere baixar.</li>' +
    '<li>Botão direito de novo → Gerenciar → Explorar arquivos locais. O arquivo <code>Lossless.dll</code> está lá.</li>' +
    '<li>Escolha esse arquivo aqui. Ele fica no seu computador e não entra no zip.</li>',
  lsfg_btn: 'Escolher o Lossless.dll',
  lsfg_rm: 'Tirar',
  s3_h: 'Crie o pacote',
  s3_note: 'O programa do Switch e os shaders do jogo são baixados e juntados no zip com os arquivos do seu jogo — tudo fica ' +
    'neste navegador, nada é enviado. O zip vai sendo baixado enquanto é montado.<br><strong>Antes de começar:</strong> uns 3 GB livres ' +
    'no disco onde vai salvar; use o Chrome ou o Edge num computador (não no celular, nem em janela anônima); deixe esta aba aberta ' +
    'e na frente, e o computador na tomada, até aparecer "Finished" (alguns minutos).',
  s4_h: 'Copie para o Switch',
  s4_ol: '<li>Se você tem uma versão antiga e vai fazer o pacote completo, apague antes a pasta ' +
    '<code>switch/<span data-game="package"></span>/game_root</code>: um arquivo desempacotado que sobrar lá é usado no lugar ' +
    'do empacotado.</li>' +
    '<li>Extraia o zip na raiz do cartão SD: ele cria <code>switch/<span data-game="package"></span>/</code>.</li>' +
    '<li>No <strong>Sphaira</strong>, ache o jogo, aperte X para abrir as Opções e escolha <strong>Install Forwarder</strong>. ' +
    'Confira se o <strong>Address Space</strong> está em <strong>39-bit</strong>, escolha <strong>Create Forwarder</strong> e ' +
    'abra o jogo pela tela inicial.</li>' +
    '<li>Abra com a <strong>RAM cheia</strong>: use o Title Takeover (segure <strong>R</strong> ao abrir qualquer jogo e inicie ' +
    'o Ground Zeroes pelo menu Homebrew) ou um forwarder — o modo applet não tem memória suficiente.</li>',
  menu_h: 'Abra o menu dentro do jogo (gráficos / debug)',
  menu_p: 'Com o jogo aberto, aperte <strong>estes seis botões ao mesmo tempo</strong> e solte:',
  menu_ol: '<li><code>L</code> e <code>R</code> trocam de aba. As opções de imagem ficam em <strong>Gráficos</strong>.</li>' +
    '<li>Para cima e para baixo escolhem a linha. Esquerda e direita mudam a opção.</li>' +
    '<li><code>+</code> fecha o menu e salva.</li>',
  menu_tip: 'Não abriu? Segure <code>L</code> e <code>R</code> primeiro e depois aperte os outros quatro com o polegar deitado em cima deles.',
  help_h: '❓ Problemas? / Erros comuns',
  help_p: '<strong>Versão que funciona:</strong> o disco de Xbox 360 (PAL / NTSC-U) — o <code>Default.xex</code> precisa ' +
    'ter o SHA-256 <code>623a7321…0cc983</code> (21.610.496 bytes). Se o seu for diferente, é outra versão/dump e ainda não ' +
    'funciona aqui.',
  help_ul: '<li><strong>"different version / not supported":</strong> seu dump é de outra versão/região. Copie o SHA-256 ' +
    'mostrado e mande pra gente.</li>' +
    '<li><strong>"not Ground Zeroes":</strong> a imagem é de outro jogo (o <em>The Phantom Pain</em> tem <a href="https://davidwstt.github.io/mgsv-recomp/">o instalador dele</a>).</li>' +
    '<li><strong>Falta arquivo / cópia incompleta:</strong> use o <code>.iso</code> <strong>completo</strong>, não arquivos ' +
    'copiados de dentro dele.</li>' +
    '<li><strong>Qualquer outro erro:</strong> clique em <strong>Copiar log</strong> e cole numa issue do GitHub.</li>',
  help_copy: '📋 Copiar log para relatar',
  help_issue: 'Abrir uma issue no GitHub',
  foot1: 'Por <a href="https://www.youtube.com/@Davidwstt" target="_blank" rel="noopener" style="color:#f0cb6a;' +
    'text-decoration:none"><strong>Davidwstt</strong></a> no YouTube · projeto de fã, sem fins lucrativos, não afiliado à Konami.',
};

const EN = {};
const marked = [...document.querySelectorAll('[data-i18n]')];
for (const el of marked) EN[el.dataset.i18n] = el.innerHTML;
const game = fetch('./game.json', { cache: 'no-cache' }).then((r) => r.json()).catch(() => ({}));

async function setLang(lang) {
  const table = lang === 'pt' ? PT : EN;
  for (const el of marked) {
    const html = table[el.dataset.i18n];
    if (html !== undefined) el.innerHTML = html;
  }
  // the game's names inside the swapped texts, as app.js fills them
  const g = await game;
  for (const el of document.querySelectorAll('[data-game]')) if (g[el.dataset.game]) el.textContent = g[el.dataset.game];
  // the texts app.js writes, only while they are still the first ones (a choice made stays as app.js wrote it)
  const pairs = [['Nothing chosen yet.', 'Nada escolhido ainda.'], ['None.', 'Nenhum.'],
    ['Not added. The game works without it.', 'Não adicionado. O jogo funciona sem ele.']];
  for (const id of ['chosen', 'dlc-chosen', 'update-chosen', 'lsfg-state']) {
    const el = document.getElementById(id);
    for (const [en, pt] of pairs) {
      if (el && (el.textContent === en || el.textContent === pt)) el.textContent = lang === 'pt' ? pt : en;
    }
  }
  const create = document.getElementById('create');
  if (create && g.package) {
    const now = create.textContent;
    if (now === `Create ${g.package}.zip` || now === `Criar ${g.package}.zip` || now === 'Create the zip') {
      create.textContent = lang === 'pt' ? `Criar ${g.package}.zip` : `Create ${g.package}.zip`;
    }
  }
  document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';
  for (const b of document.querySelectorAll('.lang button')) b.classList.toggle('on', b.dataset.lang === lang);
  try { localStorage.setItem('mgsgz-lang', lang); } catch {}
}

for (const b of document.querySelectorAll('.lang button')) b.addEventListener('click', () => setLang(b.dataset.lang));
// app.js labels the Create button once game.json is in: in Portuguese, follow it
const createButton = document.getElementById('create');
if (createButton) {
  new MutationObserver(() => {
    const m = /^Create (.+\.zip)$/.exec(createButton.textContent);
    if (m && document.documentElement.lang === 'pt-BR') createButton.textContent = `Criar ${m[1]}`;
  }).observe(createButton, { childList: true, characterData: true, subtree: true });
}
let saved = null;
try { saved = localStorage.getItem('mgsgz-lang'); } catch {}
setLang(saved || ((navigator.language || '').toLowerCase().startsWith('pt') ? 'pt' : 'en'));
