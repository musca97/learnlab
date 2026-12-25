// Due aiuti per chi è alle prime armi: testo più grande e lettura a voce.
(() => {
  const CHIAVE = 'learnlab.testoGrande';
  // Due copie della barra, mai sopra il contenuto: in cima alla pagina e nella finestra di benvenuto.
  const barre = ['.main-area', '#welcomeModal'].map(dove => {
    const barra = document.createElement('div');
    barra.className = 'facile-bar';
    const posto = document.querySelector(dove);
    if (dove === '.main-area') posto.insertBefore(barra, document.getElementById('pageContent'));
    else posto.prepend(barra);
    return barra;
  });
  const crea = (testo, fai) => barre.map(barra => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = testo;
    b.onclick = fai;
    barra.append(b);
    return b;
  });
  let grande = false;
  try { grande = localStorage.getItem(CHIAVE) === '1'; } catch { }
  const applica = () => { document.body.style.zoom = grande ? '1.2' : ''; lenti.forEach(b => { b.textContent = grande ? 'A− Testo normale' : 'A+ Testo grande'; }); };
  const lenti = crea('', () => { grande = !grande; try { localStorage.setItem(CHIAVE, grande ? '1' : '0'); } catch { } applica(); });
  if ('speechSynthesis' in window) crea('🔊 Leggi', () => {
    if (speechSynthesis.speaking) return speechSynthesis.cancel();
    const zona = document.querySelector('#welcomeModal:not([hidden]) .welcome-card') || document.querySelector('.page-wrap') || document.body;
    const voce = new SpeechSynthesisUtterance(zona.innerText.replace(/\p{Extended_Pictographic}/gu, '').slice(0, 2500));
    voce.lang = 'it-IT';
    voce.rate = .9;
    speechSynthesis.speak(voce);
  });
  applica();
})();
