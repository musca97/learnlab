/* Focused UX and game fixes layered over the original LearnLab screens. */
const learnLabPreviousBinder = window.learnLabEnhancedBindPageActions;
const learnLabFileTasks = [
  ['foto-vacanza.jpg', 'Immagini'], ['appunti-corso.txt', 'Studio'],
  ['fattura.pdf', 'Lavoro'], ['ricetta.docx', 'Personali'],
  ['lezione-03.pdf', 'Studio'], ['logo-progetto.png', 'Progetti'],
  ['biglietto-treno.pdf', 'Personali'], ['preventivo.xlsx', 'Lavoro']
];
const learnLabFolders = ['Studio', 'Immagini', 'Lavoro', 'Progetti', 'Personali'];
const learnLabShortcutQuestions = [
  { task: 'Aprire Esplora file', key: 'Win + E' },
  { task: 'Aprire Impostazioni', key: 'Win + I' },
  { task: 'Mostrare il desktop', key: 'Win + D' },
  { task: 'Annullare l’ultima azione', key: 'Ctrl + Z' },
  { task: 'Copiare un elemento selezionato', key: 'Ctrl + C' },
  { task: 'Incollare un elemento', key: 'Ctrl + V' },
  { task: 'Rinominare un file selezionato', key: 'F2' },
  { task: 'Cambiare finestra attiva', key: 'Alt + Tab' },
  { task: 'Bloccare il PC', key: 'Win + L' },
  { task: 'Aprire la ricerca', key: 'Win + S' }
];
let learnLabSortAnswered = false;
let learnLabShortcutAnswered = false;
let learnLabWordTarget = null;
let learnLabLastValidTyped = '';
let learnLabWordStart = 0;
let learnLabWordEnded = false;

pageNames.percorso = 'Corso completo';
pageNames.lezioni = 'Corso completo';
pageNames.dattilografia = 'Giochi';

dashboardView = function dashboardViewRefined() {
  const done = completedCount();
  const overall = pct(lessons.map(lesson => lesson.id));
  const variant = courseVariant();
  const rank = levelInfo(earnedXp());
  const upcoming = lessonOrder().find(lesson => !profile.completed.includes(lesson.id));
  const next = upcoming || lessons.find(lesson => lesson.id === profile.lastLesson) || lessons[0];
  const learnedMinutes = lessons.filter(lesson => profile.completed.includes(lesson.id)).reduce((sum, lesson) => sum + lesson.time, 0);
  const phaseCount = categories.filter(category => category.lessons.length && category.lessons.every(id => profile.completed.includes(id))).length;
  const missionCount = profile.missions?.length || 0;
  const isComplete = !upcoming;
  const soglie = [0, 250, 600, 950, 1250];
  const prossima = soglie.find(s => s > earnedXp());
  const base = [...soglie].reverse().find(s => s <= earnedXp());
  const livello = prossima ? Math.round((earnedXp() - base) / (prossima - base) * 100) : 100;
  const titolo = isComplete ? 'Hai finito tutto il corso!' : escapeHtml(next.title);
  const bottone = isComplete ? 'Ripassa una lezione' : done ? 'Continua la lezione' : 'Inizia la prima lezione';
  return `<section class="casa-fascia"><div class="casa-testo"><p class="casa-ciao">Ciao, ${escapeHtml(profile.name)}</p><p class="casa-quale">${isComplete ? 'Complimenti' : 'La tua prossima lezione'}</p><h1>${titolo}</h1><p class="casa-durata">${isComplete ? 'Puoi rileggere quello che vuoi, quando vuoi.' : `${next.time} minuti. ${escapeHtml(variant.desc)}`}</p><button class="primary-button casa-vai" data-lesson="${next.id}">${bottone} <span aria-hidden="true">→</span></button></div><img src="./manifesto.svg" alt="" width="600" height="400"><div class="casa-avanti"><div class="casa-conta"><b>${done}</b><span>di ${lessons.length} lezioni fatte</span><button class="casa-tutto" data-page="percorso">Apri tutto il corso</button></div><div class="casa-barra" role="img" aria-label="Corso completato al ${overall} per cento"><i style="width:${overall}%"></i></div></div></section>
    <nav class="casa-vie" aria-label="Fai pratica"><button data-page="laboratori"><svg viewBox="0 0 64 48" aria-hidden="true"><path d="M4 8h20l6 7h30v29H4z" fill="currentColor"/></svg><b>Laboratori pratici</b><small>Cartelle, file e copie di prova</small></button><button data-page="giochi"><svg viewBox="0 0 64 48" aria-hidden="true"><path fill="currentColor" d="M18 10h28a16 16 0 0 1 0 32c-6 0-8-6-12-6h-4c-4 0-6 6-12 6a16 16 0 0 1 0-32z"/></svg><b>Giochi</b><small>Parole, file e scorciatoie</small></button><button data-page="missioni"><svg viewBox="0 0 64 48" aria-hidden="true"><path fill="currentColor" d="M14 2h6v44h-6zM22 5h34l-9 11 9 11H22z"/></svg><b>Missioni</b><small>${missionCount} ${missionCount === 1 ? 'fatta' : 'fatte'}</small></button></nav>
    <section class="section-card casa-progresso"><div class="section-heading"><h3>Il tuo progresso</h3><span class="pill">${escapeHtml(rank[0])}</span></div><div class="refined-metrics"><div><b>${earnedXp()}</b><span>Punti (XP)</span></div><div><b>${overall}%</b><span>Del corso</span></div><div><b>${phaseCount}<small>/${categories.length}</small></b><span>Fasi concluse</span></div><div><b>${learnedMinutes}<small> min</small></b><span>Tempo di studio</span></div></div><p class="casa-livello">${escapeHtml(rank[1])} ${prossima ? `Al prossimo livello mancano ${prossima - earnedXp()} XP.` : ''}</p><div class="progress-track"><div class="progress-fill" style="width:${livello}%"></div></div></section>`;
};

journeyView = function courseViewRefined() {
  const query = (document.getElementById('searchInput')?.value || '').trim().toLocaleLowerCase('it');
  const ordered = lessonOrder().filter(lesson => !query || `${lesson.title} ${lesson.area} ${lesson.desc} ${lesson.level}`.toLocaleLowerCase('it').includes(query));
  const completePct = pct(lessons.map(lesson => lesson.id));
  const groups = categories.map((category, index) => {
    const items = ordered.filter(lesson => category.lessons.includes(lesson.id));
    if (!items.length) return '';
    const allInPhase = category.lessons.length && category.lessons.every(id => profile.completed.includes(id));
    const phaseDone = category.lessons.filter(id => profile.completed.includes(id)).length;
    const recommendedPhase = category.lessons.includes(nextLesson().id);
    return `<details class="course-phase" ${query || index === 0 || recommendedPhase ? 'open' : ''}><summary><span class="phase-badge">${allInPhase ? '✓' : String(index + 1).padStart(2, '0')}</span><span class="phase-title"><b>${escapeHtml(category.name)}</b><small>${escapeHtml(category.desc)}</small></span><span class="phase-progress">${phaseDone}/${category.lessons.length} · ${pct(category.lessons)}%</span><span class="phase-chevron">⌄</span></summary><div class="phase-lessons">${items.map(lesson => {
      const completed = profile.completed.includes(lesson.id);
      const recommended = lesson.id === nextLesson().id && !completed;
      return `<button class="course-lesson ${completed ? 'done' : ''}" data-lesson="${lesson.id}"><span class="course-lesson-state">${completed ? '✓' : recommended ? '→' : '○'}</span><span><b>${escapeHtml(lesson.title)}</b><small>${lesson.time} min · ${escapeHtml(lesson.level)}${recommended ? ' · Prossima consigliata' : ''}</small></span><span class="course-lesson-open">${completed ? 'Ripassa' : 'Apri'} →</span></button>`;
    }).join('')}</div></details>`;
  }).join('');
  return `<div class="welcome-row"><div><div class="eyebrow">DALL’INIZIO IN POI</div><h1 class="page-title">Corso completo</h1><p class="subhead">Le lezioni sono in ordine, divise in fasi. In ognuna c’è la spiegazione, qualche immagine, una prova e un ripasso.</p></div><span class="pill">${completedCount()} / ${lessons.length} completate</span></div><section class="course-summary-card"><div><span class="eyebrow">${escapeHtml(courseVariant().tag)} · ${escapeHtml(courseVariant().level)}</span><h2>${completePct}% del corso completato</h2><p>${escapeHtml(courseVariant().desc)}</p></div><div class="course-summary-stat"><b>${lessons.length}</b><span>lezioni</span></div><div class="course-summary-stat"><b>${categories.length}</b><span>fasi</span></div></section>${query ? `<div class="search-results"><b>Risultati per “${escapeHtml(query)}”</b><span>${ordered.length} lezioni</span></div>` : ''}<div class="course-curriculum">${groups || '<div class="empty-search">Non abbiamo trovato lezioni con queste parole.</div>'}</div>`;
};
lessonsView = journeyView;

lessonArt = function lessonArtRefined(lesson) {
  const visuals = {
    'desktop-map': [{ src: 'https://support.microsoft.com/en-us/windows/media/windows-11-taskbar-diagram.png', caption: 'Le aree principali della barra delle applicazioni di Windows 11', source: 'https://support.microsoft.com/en-us/windows/experience/personalization/customize-the-taskbar-in-windows' }],
    'windows-snap': [
      { src: 'https://support.microsoft.com/en-us/windows/media/snap-flyout.png', caption: 'Scelte di disposizione mostrate dal menu Snap', source: 'https://support.microsoft.com/en-us/windows/experience/snap-your-windows' },
      { src: 'https://support.microsoft.com/en-us/windows/media/snap-assist.png', caption: 'Snap Assist propone le finestre da affiancare', source: 'https://support.microsoft.com/en-us/windows/experience/snap-your-windows' }
    ],
    'create-folder': [{ src: 'https://support.microsoft.com/en-us/word/media/create-a-new-folder-from-file-explorer.png', caption: 'Creare una cartella da Esplora file', source: 'https://support.microsoft.com/en-us/word/create-a-new-folder' }],
    'rename-search': [{ src: 'https://support.microsoft.com/en-us/windows/media/file-explorer-context-menu-png.png', caption: 'Menu contestuale di Esplora file: da qui si raggiungono le azioni sul file selezionato', source: 'https://support.microsoft.com/en-us/windows/experience/fileexplorer/file-explorer-in-windows' }],
    'display': [{ src: 'https://support.microsoft.com/en-us/windows/media/settings-home.png', caption: 'Punto di partenza: da Impostazioni si apre Sistema, poi Schermo', source: 'https://support.microsoft.com/en-us/windows/experience/exploring-windows-settings' }],
    'accessibility-tools': [{ src: 'https://support.microsoft.com/en-us/accessibility/media/windows-11-accessibility-settings.png', caption: 'Impostazioni di Accessibilità di Windows: filtri colore', source: 'https://support.microsoft.com/en-us/accessibility/windows/use-color-filters-in-windows' }]
  };
  const screenshots = visuals[lesson.id] || [];
  const steps = (lesson.steps || [lesson.practice, lesson.question]).filter(Boolean).slice(0, 4);
  const screenshotMarkup = screenshots.map(image => `<figure class="official-visual"><img src="${image.src}" alt="${escapeHtml(image.caption)}" loading="lazy"><figcaption><b>Screenshot ufficiale Windows</b><span>${escapeHtml(image.caption)}</span><a href="${image.source}" target="_blank" rel="noreferrer">Fonte: Microsoft Support ↗</a></figcaption></figure>`).join('');
  const schemaMarkup = `<div class="lesson-action-schema"><div class="schema-heading"><span>✦</span><div><b>Immagina i passaggi</b><small>Schema didattico LearnLab, non uno screenshot</small></div></div><div class="schema-steps">${steps.map((step, index) => `<div><span>${String(index + 1).padStart(2, '0')}</span><b>${escapeHtml(step)}</b>${index < steps.length - 1 ? '<i>↓</i>' : ''}</div>`).join('')}</div></div>`;
  return `<div class="lesson-visual-grid ${screenshots.length ? 'has-official-screenshot' : ''}">${screenshotMarkup}${schemaMarkup}</div>`;
};

gamesView = function gamesViewRefined() {
  const games = [
    ['wordfall', '⌨️', 'Parole in caduta', 'Scrivi ogni parola prima che arrivi al suolo.', 'Dattilografia · 45 secondi'],
    ['filesort', '📁', 'Ordina i file', 'Metti ogni documento nella cartella giusta.', 'Organizzazione · 8 turni'],
    ['shortcut', '⚡', 'Caccia alle scorciatoie', 'A ogni azione i tasti giusti.', 'Tastiera · 8 turni']
  ];
  return `<div class="welcome-row"><div><div class="eyebrow">PER ALLENARTI</div><h1 class="page-title">Giochi</h1><p class="subhead">Tre giochi per fare pratica.</p></div></div><div class="game-selector refined-game-selector">${games.map(([id, icon, title, description, label]) => `<button class="game-card ${chosenGame === id ? 'selected' : ''}" data-game-open="${id}" aria-pressed="${chosenGame === id}"><span>${icon}</span><b>${title}</b><small>${description}</small><em>${label}</em></button>`).join('')}</div><section class="game-stage refined-game-stage" id="gameStage">${renderSelectedGame()}</section>`;
};

renderSelectedGame = function renderSelectedGameRefined() {
  if (chosenGame === 'filesort') return fileSortGame();
  if (chosenGame === 'shortcut') return shortcutGame();
  return wordfallMenu();
};

wordfallMenu = function wordfallMenuRefined() {
  return `<div class="game-stage-head"><div><span class="eyebrow">GIOCO 1 · DATTILOGRAFIA</span><h2>Parole in caduta</h2><p>Inizia a scrivere: una parola esplode appena la completi. Tre parole a terra fanno perdere la partita.</p></div><span class="game-emoji">⌨️ 💥</span></div><div class="game-how"><span>1 · Guarda le parole che scendono</span><span>2 · Digita le lettere; non serve Invio</span><span>3 · Evita che tocchino il suolo</span></div><button class="primary-button purple" id="startWordfall">Inizia la partita →</button><p class="game-helper">Record personale: ${profile.wordBest || 0} parole · ${profile.typingWpm || 0} parole/minuto</p>`;
};

fileSortGame = function fileSortGameRefined() {
  if (sortRound >= learnLabFileTasks.length) {
    const passed = sortScore >= 6;
    return `<div class="word-end"><div>${passed ? '🎉 📁 🎊' : '🧠 📁'}</div><h3>${sortScore} file corretti su ${learnLabFileTasks.length}</h3><p>${passed ? 'Con cartelle così i tuoi documenti li ritrovi.' : 'Ripassa il nome e il tipo di file, poi prova ancora.'}</p><button class="primary-button purple" id="resetSort">Rigioca</button></div>`;
  }
  const [name, folder] = learnLabFileTasks[sortRound];
  return `<div class="game-stage-head"><div><span class="eyebrow">GIOCO 2 · ORGANIZZA I FILE</span><h2>In quale cartella lo metteresti?</h2><p>Leggi il nome e scegli dove lo ritroveresti più facilmente.</p></div><span class="pill">Turno ${sortRound + 1} / ${learnLabFileTasks.length} · ${sortScore} corrette</span></div><div class="sort-item">📄 <b>${escapeHtml(name)}</b><span>${escapeHtml(name.split('.').pop().toUpperCase())}</span></div><div class="folder-choices">${learnLabFolders.map(item => `<button class="folder-choice" data-sort-folder="${item}" ${learnLabSortAnswered ? 'disabled' : ''}>📁<b>${item}</b></button>`).join('')}</div><p id="sortFeedback" class="quiz-feedback" aria-live="polite"></p><div class="game-control-row"><button class="secondary-button" id="resetSort">Ricomincia</button><button class="primary-button purple" id="nextSort" ${learnLabSortAnswered ? '' : 'hidden'}>Prossimo file →</button></div>`;
};

shortcutGame = function shortcutGameRefined() {
  if (shortcutRound >= shortcutSequence.length && shortcutSequence.length) {
    const passed = shortcutScore >= 6;
    return `<div class="word-end"><div>${passed ? '🎉 ⚡ 🎊' : '🧠 ⚡'}</div><h3>${shortcutScore} risposte corrette su ${shortcutSequence.length}</h3><p>${passed ? 'Bene, le scorciatoie le sai.' : 'Allenati ancora; puoi rivedere le scorciatoie nelle lezioni.'}</p><button class="primary-button purple" id="resetShortcut">Rigioca</button></div>`;
  }
  if (!shortcutSequence.length) shortcutSequence = shuffle(learnLabShortcutQuestions).slice(0, 8);
  const question = shortcutSequence[shortcutRound];
  const choices = shuffle([question.key, ...shuffle(learnLabShortcutQuestions.filter(item => item.key !== question.key)).slice(0, 2).map(item => item.key)]);
  return `<div class="game-stage-head"><div><span class="eyebrow">GIOCO 3 · TASTIERA</span><h2>Caccia alle scorciatoie</h2><p>Scegli i tasti giusti per fare quello che è scritto.</p></div><span class="pill">Turno ${shortcutRound + 1} / ${shortcutSequence.length} · ${shortcutScore} corrette</span></div><div class="shortcut-prompt">${escapeHtml(question.task)}</div><div class="answer-list">${choices.map((key, index) => `<button class="answer-option shortcut-choice" data-shortcut-answer="${key === question.key ? '1' : '0'}" ${learnLabShortcutAnswered ? 'disabled' : ''}><span class="option-mark">${String.fromCharCode(65 + index)}</span><kbd>${escapeHtml(key)}</kbd></button>`).join('')}</div><p id="shortcutFeedback" class="quiz-feedback" aria-live="polite"></p><div class="game-control-row"><button class="secondary-button" id="resetShortcut">Ricomincia</button><button class="primary-button purple" id="nextShortcut" ${learnLabShortcutAnswered ? '' : 'hidden'}>Prossima domanda →</button></div>`;
};

startWordfall = function startWordfallRefined() {
  const stage = document.getElementById('gameStage');
  if (!stage) return;
  if (wordTimer) clearInterval(wordTimer);
  wordItems = [];
  wordScore = 0;
  wordLives = 3;
  wordSeconds = 45;
  wordTyped = 0;
  learnLabWordTarget = null;
  learnLabLastValidTyped = '';
  learnLabWordStart = performance.now();
  learnLabWordEnded = false;
  wordLastSpawn = learnLabWordStart;
  wordLastFrame = learnLabWordStart;
  stage.innerHTML = `<div class="word-game-top"><div><span class="eyebrow">PAROLE IN CADUTA</span><h2>Scrivi per farle scoppiare!</h2></div><div class="word-stats"><span id="wordScore">⭐ 0 parole</span><span id="wordLives">❤️❤️❤️</span><span><b id="wordClock">45</b> s</span></div></div><div class="word-arena" id="wordArena" aria-label="Area di gioco"><div class="arena-ground">SUOLO · NON FAR ARRIVARE QUI LE PAROLE</div></div><label class="word-input-label" for="fallInput">Scrivi la parola evidenziata mentre scende</label><input id="fallInput" class="text-field falling-input" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Inizia a digitare…" aria-describedby="wordHelper"><p class="game-helper" id="wordHelper" aria-live="polite">La parola esplode quando completi l’ultima lettera. Non premere Invio.</p><button class="secondary-button" id="stopWordfall">Termina partita</button>`;
  const input = document.getElementById('fallInput');
  input.addEventListener('input', () => {
    const typed = input.value.toLocaleLowerCase('it');
    const helper = document.getElementById('wordHelper');
    if (!typed) {
      learnLabWordTarget = null;
      learnLabLastValidTyped = '';
      document.querySelectorAll('.falling-word').forEach(node => node.classList.remove('target-word'));
      return;
    }
    if (!learnLabWordTarget || !wordItems.includes(learnLabWordTarget)) {
      learnLabWordTarget = [...wordItems].filter(item => item.word.startsWith(typed)).sort((a, b) => b.top - a.top)[0] || null;
    }
    if (!learnLabWordTarget || !learnLabWordTarget.word.startsWith(typed)) {
      input.classList.add('input-miss');
      if (helper) helper.textContent = 'Questa parola non corrisponde: correggi o cancella le lettere e riprova.';
      setTimeout(() => input.classList.remove('input-miss'), 240);
      if (learnLabWordTarget && !learnLabWordTarget.word.startsWith(typed)) input.value = learnLabLastValidTyped;
      else { input.value = ''; learnLabWordTarget = null; learnLabLastValidTyped = ''; }
      return;
    }
    learnLabLastValidTyped = typed;
    wordItems.forEach(item => item.node.classList.toggle('target-word', item === learnLabWordTarget));
    learnLabWordTarget.node.innerHTML = `<span class="word-prefix">${escapeHtml(typed)}</span><span>${escapeHtml(learnLabWordTarget.word.slice(typed.length))}</span>`;
    if (typed === learnLabWordTarget.word) {
      const target = learnLabWordTarget;
      target.node.classList.add('word-pop');
      wordItems = wordItems.filter(item => item !== target);
      setTimeout(() => target.node.remove(), 220);
      wordScore += 1;
      wordTyped += typed.length;
      const score = document.getElementById('wordScore');
      if (score) score.textContent = `⭐ ${wordScore} ${wordScore === 1 ? 'parola' : 'parole'}`;
      if (helper) helper.textContent = '💥 Parola salvata! Continua con la prossima.';
      input.value = '';
      learnLabWordTarget = null;
      learnLabLastValidTyped = '';
    }
  });
  document.getElementById('stopWordfall').onclick = () => endWordfall('stop');
  input.focus();
  wordTimer = setInterval(tickWordfall, 40);
};

spawnFallingWord = function spawnFallingWordRefined(arena) {
  const bank = ['cartella', 'tastiera', 'finestra', 'documento', 'progetto', 'salvare', 'copiare', 'schermo', 'scorciatoia', 'download', 'sicurezza', 'password', 'immagini', 'studiare', 'computer', 'archivio', 'desktop', 'appunti', 'browser', 'impostazioni'];
  const active = new Set(wordItems.map(item => item.word));
  const choices = bank.filter(word => !active.has(word));
  const word = choices[Math.floor(Math.random() * choices.length)] || bank[Math.floor(Math.random() * bank.length)];
  const node = document.createElement('span');
  node.className = 'falling-word';
  node.textContent = word;
  node.style.left = `${5 + Math.random() * 75}%`;
  arena.appendChild(node);
  const elapsed = Math.max(0, (performance.now() - learnLabWordStart) / 1000);
  wordItems.push({ word, node, top: 2, speed: 5.2 + Math.min(elapsed / 16, 3.2) + Math.random() * 1.1 });
};

tickWordfall = function tickWordfallRefined() {
  if (learnLabWordEnded) return;
  const now = performance.now();
  const dt = Math.min((now - wordLastFrame) / 1000, 0.1);
  wordLastFrame = now;
  const arena = document.getElementById('wordArena');
  if (!arena) { clearInterval(wordTimer); wordTimer = null; return; }
  const elapsed = (now - learnLabWordStart) / 1000;
  const spawnDelay = Math.max(660, 1500 - elapsed * 16);
  if (now - wordLastSpawn >= spawnDelay && wordItems.length < 3) {
    spawnFallingWord(arena);
    wordLastSpawn = now;
  }
  const missed = [];
  wordItems.forEach(item => {
    item.top += item.speed * dt;
    item.node.style.top = `${item.top}%`;
    if (item.top >= 84) missed.push(item);
  });
  missed.forEach(item => {
    item.node.remove();
    wordItems = wordItems.filter(other => other !== item);
    if (learnLabWordTarget === item) { learnLabWordTarget = null; learnLabLastValidTyped = ''; const input = document.getElementById('fallInput'); if (input) input.value = ''; }
    wordLives -= 1;
    const lives = document.getElementById('wordLives');
    if (lives) lives.textContent = '❤️'.repeat(Math.max(wordLives, 0)) + '🖤'.repeat(3 - Math.max(wordLives, 0));
  });
  wordSeconds = Math.max(0, 45 - elapsed);
  const clock = document.getElementById('wordClock');
  if (clock) clock.textContent = Math.ceil(wordSeconds);
  if (wordSeconds <= 0 || wordLives <= 0) endWordfall(wordLives <= 0 ? 'floor' : 'time');
};

endWordfall = function endWordfallRefined(reason = 'time') {
  if (learnLabWordEnded) return;
  learnLabWordEnded = true;
  if (wordTimer) clearInterval(wordTimer);
  wordTimer = null;
  const elapsed = Math.max(1, (performance.now() - learnLabWordStart) / 1000);
  const wpm = Math.round(wordScore * 60 / elapsed);
  profile.typingWpm = Math.max(profile.typingWpm || 0, wpm);
  profile.wordBest = Math.max(profile.wordBest || 0, wordScore);
  save();
  const arena = document.getElementById('wordArena');
  if (!arena) return;
  const success = reason === 'time';
  if (wordScore >= 5 && awardGameXp('wordfall', 10)) { showToast('+10 XP per questa partita!'); launchConfetti(); }
  arena.innerHTML = `<div class="word-end"><div>${success ? '🎉 🥳 🎊' : reason === 'floor' ? '💥 😵‍💫' : '⌨️ 🧠'}</div><h3>${reason === 'floor' ? 'Tre parole hanno raggiunto il suolo.' : reason === 'stop' ? 'Partita conclusa.' : 'Tempo scaduto!'}</h3><p>Hai salvato <b>${wordScore}</b> parole · ritmo massimo <b>${wpm}</b> parole/minuto</p><button class="primary-button purple" id="playAgain">Rigioca</button></div>`;
  const input = document.getElementById('fallInput');
  if (input) input.disabled = true;
  document.getElementById('playAgain').onclick = startWordfall;
  updateProfileBits();
};

answerSort = function answerSortRefined(folder) {
  if (learnLabSortAnswered || sortRound >= learnLabFileTasks.length) return;
  const [name, expected] = learnLabFileTasks[sortRound];
  const feedback = document.getElementById('sortFeedback');
  learnLabSortAnswered = true;
  if (folder === expected) {
    sortScore += 1;
    feedback.textContent = `Esatto: ${name} è facile da ritrovare in “${expected}”.`;
    feedback.style.color = 'var(--ok)';
  } else {
    feedback.textContent = `Quasi: per ${name}, “${expected}” è la cartella più adatta.`;
    feedback.style.color = 'var(--bad)';
  }
  document.querySelectorAll('[data-sort-folder]').forEach(button => { button.disabled = true; });
  const next = document.getElementById('nextSort');
  if (next) next.hidden = false;
  const scorePill = document.querySelector('#gameStage .game-stage-head .pill');
  if (scorePill) scorePill.textContent = `Turno ${sortRound + 1} / ${learnLabFileTasks.length} · ${sortScore} corrette`;
};

answerShortcut = function answerShortcutRefined(right) {
  if (learnLabShortcutAnswered || shortcutRound >= shortcutSequence.length) return;
  learnLabShortcutAnswered = true;
  const feedback = document.getElementById('shortcutFeedback');
  if (right) {
    shortcutScore += 1;
    feedback.textContent = 'Giusto: hai abbinato l’azione alla scorciatoia. ✨';
    feedback.style.color = 'var(--ok)';
  } else {
    const expected = shortcutSequence[shortcutRound].key;
    feedback.textContent = `La combinazione corretta è ${expected}. Tienila a mente per la prossima volta.`;
    feedback.style.color = 'var(--bad)';
  }
  document.querySelectorAll('[data-shortcut-answer]').forEach(button => { button.disabled = true; });
  const next = document.getElementById('nextShortcut');
  if (next) next.hidden = false;
  const scorePill = document.querySelector('#gameStage .game-stage-head .pill');
  if (scorePill) scorePill.textContent = `Turno ${shortcutRound + 1} / ${shortcutSequence.length} · ${shortcutScore} corrette`;
};

renderPage = function renderPageRefined() {
  if (!profile) return;
  if (activePage === 'lezioni') activePage = 'percorso';
  if (activePage === 'dattilografia') { activePage = 'giochi'; chosenGame = 'wordfall'; }
  if (wordTimer && (activePage !== 'giochi' || chosenGame !== 'wordfall')) { clearInterval(wordTimer); wordTimer = null; wordItems = []; }
  updateProfileBits();
  document.querySelectorAll('.nav-item').forEach(item => item.classList.toggle('active', item.dataset.page === activePage));
  document.getElementById('crumbTitle').textContent = pageNames[activePage] || 'Dashboard';
  const root = document.getElementById('pageContent');
  if (activePage === 'dashboard') root.innerHTML = dashboardView();
  else if (activePage === 'percorso') root.innerHTML = journeyView();
  else if (activePage === 'lezione') root.innerHTML = lessonView();
  else if (activePage === 'missioni') root.innerHTML = missionsView();
  else if (activePage === 'statistiche') root.innerHTML = statsView();
  else if (activePage === 'giochi') root.innerHTML = gamesView();
  else if (activePage === 'laboratori') root.innerHTML = practiceView();
  else root.innerHTML = profileView();
  bindPageActions();
};

bindPageActions = function bindPageActionsRefined() {
  if (learnLabPreviousBinder) learnLabPreviousBinder();
  document.querySelectorAll('[data-page]').forEach(element => {
    element.onclick = () => {
      activePage = element.dataset.page === 'lezioni' ? 'percorso' : element.dataset.page === 'dattilografia' ? 'giochi' : element.dataset.page;
      if (element.dataset.page === 'dattilografia') chosenGame = 'wordfall';
      activeLesson = null;
      document.getElementById('sidebar').classList.remove('open');
      renderPage();
    };
  });
  document.querySelectorAll('[data-game-open]').forEach(element => {
    element.onclick = () => {
      chosenGame = element.dataset.gameOpen;
      sortRound = 0; sortScore = 0; shortcutRound = 0; shortcutScore = 0; shortcutSequence = [];
      learnLabSortAnswered = false; learnLabShortcutAnswered = false;
      renderPage();
    };
  });
  document.querySelectorAll('[data-sort-folder]').forEach(element => { element.onclick = () => answerSort(element.dataset.sortFolder); });
  document.querySelectorAll('[data-shortcut-answer]').forEach(element => { element.onclick = () => answerShortcut(element.dataset.shortcutAnswer === '1'); });
  const start = document.getElementById('startWordfall');
  if (start) start.onclick = startWordfall;
  const playAgain = document.getElementById('playAgain');
  if (playAgain) playAgain.onclick = startWordfall;
  const stop = document.getElementById('stopWordfall');
  if (stop) stop.onclick = () => endWordfall('stop');
  const resetSort = document.getElementById('resetSort');
  if (resetSort) resetSort.onclick = () => { sortRound = 0; sortScore = 0; learnLabSortAnswered = false; renderPage(); };
  const nextSort = document.getElementById('nextSort');
  if (nextSort) nextSort.onclick = () => { sortRound += 1; learnLabSortAnswered = false; if (sortRound >= learnLabFileTasks.length && sortScore >= 6 && awardGameXp('filesort', 15)) { launchConfetti(); showToast('+15 XP per questa partita!'); } renderPage(); };
  const resetShortcut = document.getElementById('resetShortcut');
  if (resetShortcut) resetShortcut.onclick = () => { shortcutRound = 0; shortcutScore = 0; shortcutSequence = []; learnLabShortcutAnswered = false; renderPage(); };
  const nextShortcut = document.getElementById('nextShortcut');
  if (nextShortcut) nextShortcut.onclick = () => { shortcutRound += 1; learnLabShortcutAnswered = false; if (shortcutRound >= shortcutSequence.length && shortcutScore >= 6 && awardGameXp('shortcut', 15)) { launchConfetti(); showToast('+15 XP per questa partita!'); } renderPage(); };
  document.querySelectorAll('.official-visual img').forEach(image => {
    image.onerror = () => {
      image.hidden = true;
      const note = document.createElement('span');
      note.className = 'image-load-note';
      note.textContent = 'L’immagine adesso non si carica. I passaggi li trovi nella guida Microsoft.';
      image.parentElement.insertBefore(note, image.nextSibling);
    };
  });
};

// Copia dei progressi: si scarica e si ricarica dal profilo. Di un file si tiene solo quello che ha la forma giusta.
function puliziaCopia(copia) {
  const d = copia && copia.app === 'LearnLab' && copia.dati;
  if (!d || typeof d !== 'object' || typeof d.name !== 'string' || !d.name.trim() || !Array.isArray(d.completed)) return null;
  const num = (x, max) => Number.isFinite(x) && x >= 0 && x <= max ? Math.round(x) : 0;
  const codici = l => [...new Set((Array.isArray(l) ? l : []).filter(x => typeof x === 'string' && /^[\w-]{1,60}$/.test(x)))].slice(0, 500);
  const voci = (o, valore) => Object.fromEntries(Object.entries(o && typeof o === 'object' && !Array.isArray(o) ? o : {}).filter(([k]) => /^[\w-]{1,60}$/.test(k)).slice(0, 500).map(([k, v]) => [k, valore(v)]).filter(([, v]) => v));
  const quando = x => typeof x === 'string' && /^\d{4}-\d\d-\d\d[\dT:.Z+-]{0,20}$/.test(x) ? x : null;
  return { name: d.name.trim().slice(0, 32), answers: questionData.map((q, i) => Array.isArray(d.answers) && Number.isInteger(d.answers[i]) && q.options[d.answers[i]] ? d.answers[i] : 0),
    completed: codici(d.completed), xp: num(d.xp, 1e7), missions: codici(d.missions), minutes: num(d.minutes, 1e7), lastLesson: lessons.some(l => l.id === d.lastLesson) ? d.lastLesson : 'computer', date: quando(d.date), typingWpm: num(d.typingWpm, 500), startedAt: quando(d.startedAt) || new Date().toISOString(),
    wordBest: num(d.wordBest, 1e6), wordBestVersion: 2, gameRewards: voci(d.gameRewards, quando), practiceSteps: voci(d.practiceSteps, v => v === true),
    reflections: voci(d.reflections, v => v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([k, x]) => /^\w{1,30}$/.test(k) && typeof x === 'string').slice(0, 10).map(([k, x]) => [k, x.slice(0, 4000)])) : null) };
}
const learnLabBinderCopia = bindPageActions;
bindPageActions = function bindPageActionsCopia() {
  learnLabBinderCopia();
  const posto = document.getElementById('contoPosto'), riquadro = posto && window.ContoLab ? ContoLab.riquadro() : null;
  if (riquadro) posto.append(riquadro);
  const scarica = document.querySelector('[data-copia="scarica"]'), ricarica = document.querySelector('[data-copia="ricarica"]'), file = document.getElementById('fileCopia');
  if (!scarica) return;
  scarica.onclick = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'LearnLab', dati: profile })], { type: 'application/json' }));
    a.download = 'learnlab-copia.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3000);
    showToast('Copia salvata nella cartella Download.');
  };
  ricarica.onclick = () => file.click();
  file.onchange = async () => {
    const scelto = file.files[0]; file.value = ''; if (!scelto) return;
    let nuovo = null; try { nuovo = puliziaCopia(JSON.parse(await scelto.text())); } catch { }
    if (!nuovo) return showToast('Questo file non è una copia di LearnLab: non ho cambiato niente.');
    if (!confirm('Metto i progressi della copia al posto di quelli che ci sono adesso?')) return;
    profile = nuovo; profile.variant = recommend(); profile.level = profile.variant.level; save(); renderPage(); showToast('Copia ricaricata.');
  };
};

const learnLabSearch = document.getElementById('searchInput');
learnLabSearch.addEventListener('input', event => {
  if (!event.target.value.trim() && (activePage === 'percorso' || activePage === 'lezioni')) {
    activePage = 'percorso';
    renderPage();
  }
});

if (profile && profile.wordBestVersion !== 2) {
  profile.wordBest = Math.round((profile.wordBest || 0) / 10);
  profile.wordBestVersion = 2;
  save();
}
if (profile) renderPage();
