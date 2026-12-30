(() => {
  const R = window.REGLAGES;
  const parRoue = R.parRoue > 1 && R.parRoue < R.gages.length ? R.parRoue : 0; // 0 : roue fixe, avec tous les gages
  const part = 360 / (parRoue || R.gages.length);
  const $ = (id) => document.getElementById(id);
  const scene = $('scene'), svg = $('roue'), flamme = $('flamme');
  const essai = new URLSearchParams(location.search).has('essai');
  const COULEURS = [['#F2541B', '#1B0B30'], ['#7A35D6', '#FFF3DF'], ['#FFB224', '#1B0B30'], ['#3A1A66', '#FFF3DF']];
  // Le vote change la roue sur place : la liste en cours est gardée en mémoire, et repart de gages.js si celui-ci change.
  const MEMOIRE_VOTE = 'roue-vote', avecVote = !parRoue && R.voteTous > 0 && R.reserve?.length > 1;
  const base = JSON.stringify([R.gages, R.reserve]);
  let etatVote = { base, gages: [...R.gages], reserve: [...(R.reserve || [])], compte: 0 };
  if (avecVote && !essai) {
    try { const e = JSON.parse(localStorage.getItem(MEMOIRE_VOTE)); if (e?.base === base) etatVote = e; } catch { /* mémoire illisible : on repart de gages.js */ }
  }
  const garderVote = () => { if (avecVote && !essai) localStorage.setItem(MEMOIRE_VOTE, JSON.stringify(etatVote)); };
  const gages = etatVote.gages;

  // Roue différente à chaque tour : on distribue un paquet mélangé, rien ne revient tant qu'il n'est pas fini.
  // Le paquet est gardé en mémoire : actualiser la page ne fait pas revenir les gages déjà passés.
  const MEMOIRE_PAQUET = 'roue-paquet';
  let paquet = [], main = [], servie = false;
  function distribuer() {
    if (paquet.length < parRoue) {
      const neuf = R.gages.map((_, i) => i).filter((i) => !paquet.includes(i));
      for (let i = neuf.length - 1; i > 0; i--) { const j = auHasard(i + 1); [neuf[i], neuf[j]] = [neuf[j], neuf[i]]; }
      // ceux de la roue précédente passent à la fin du nouveau paquet
      paquet.push(...neuf.filter((i) => !main.includes(i)), ...neuf.filter((i) => main.includes(i)));
    }
    main = paquet.splice(0, parRoue);
    gages.splice(0, gages.length, ...main.map((i) => R.gages[i]));
    dernier = -1;
    servie = false;
  }
  let angle = 0, tourne = false, dernier = -1, minuterie = 0, audio = null, courant = null;

  function element(nom, attributs, texte) {
    const e = document.createElementNS('http://www.w3.org/2000/svg', nom);
    for (const k in attributs) e.setAttribute(k, attributs[k]);
    if (texte) e.textContent = texte;
    return e;
  }
  function point(degres, rayon) {
    const a = (degres - 90) * Math.PI / 180;
    return `${rayon * Math.cos(a)} ${rayon * Math.sin(a)}`;
  }

  // La part i est centrée sur l'angle i * part (0 = en haut, sens des aiguilles d'une montre).
  const disque = element('g', {});
  function dessiner() {
    disque.replaceChildren(element('circle', { r: 490, fill: '#1B0B30' }));
    gages.forEach((g, i) => {
      const c = i === gages.length - 1 && i % 4 === 0 ? 2 : i % 4; // jamais deux voisines de la même couleur
      const a = i * part;
      disque.append(element('path', {
        d: `M0 0L${point(a - part / 2, 462)}A462 462 0 0 1 ${point(a + part / 2, 462)}Z`,
        fill: COULEURS[c][0], stroke: '#1B0B30', 'stroke-width': 6,
      }));
      const t = element('text', { x: 435, y: 0, transform: `rotate(${a - 90})`, fill: COULEURS[c][1] }, g.roue);
      disque.append(t);
    });
    disque.append(element('circle', { r: 84, fill: '#FFF3DF', stroke: '#1B0B30', 'stroke-width': 14 }));
    disque.append(element('path', { d: 'M-34 40V-42H8a27 27 0 0 1 0 54H-12V40Z M-12 -22V-8H6a7 7 0 0 0 0-14Z', fill: '#7A35D6', 'fill-rule': 'evenodd' }));
    // Un texte trop long est resserré au lieu de passer sur le moyeu.
    for (const t of disque.querySelectorAll('text')) {
      if (t.getComputedTextLength() > 325) { t.setAttribute('textLength', 325); t.setAttribute('lengthAdjust', 'spacingAndGlyphs'); }
    }
  }
  svg.append(disque);
  if (parRoue) {
    if (!essai) {
      try { const e = JSON.parse(localStorage.getItem(MEMOIRE_PAQUET)); if (e?.base === base && Array.isArray(e.paquet) && Array.isArray(e.main)) ({ paquet, main } = e); } catch { /* mémoire illisible : paquet neuf */ }
    }
    distribuer();
  }
  dessiner();

  function bip(frequence, duree, volume) {
    if (!R.son) return;
    audio ??= new AudioContext();
    const o = audio.createOscillator(), v = audio.createGain(), t = audio.currentTime;
    o.type = 'triangle'; o.frequency.value = frequence;
    v.gain.setValueAtTime(volume, t); v.gain.exponentialRampToValueAtTime(0.001, t + duree);
    o.connect(v).connect(audio.destination); o.start(t); o.stop(t + duree);
  }

  function auHasard(n) { // tirage équitable entre 0 et n - 1
    const max = Math.floor(2 ** 32 / n) * n, b = new Uint32Array(1);
    do crypto.getRandomValues(b); while (b[0] >= max);
    return b[0] % n;
  }

  function partEnHaut(a) { return Math.round((((-a % 360) + 360) % 360) / part) % gages.length; }

  function lancer(nom) {
    if (tourne) return;
    tourne = true;
    clearTimeout(minuterie);
    $('lancer').disabled = true;
    $('resultat').classList.remove('montre');
    if (parRoue) {
      if (servie) { distribuer(); dessiner(); }
      servie = true;
      if (!essai) localStorage.setItem(MEMOIRE_PAQUET, JSON.stringify({ base, paquet, main }));
    }
    const attente = scene.classList.contains('visible') ? 0 : 700;
    scene.classList.add('visible');

    let choix;
    do choix = auHasard(gages.length); while (choix === dernier && gages.length > 1);
    dernier = choix;
    const debut = angle;
    const cible = -choix * part + (Math.random() - 0.5) * part * 0.7;
    const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const total = ((cible - debut) % 360 + 360) % 360 + 360 * (calme ? 0 : 6);
    const duree = (calme ? 1.5 : R.dureeTour) * 1000;
    let depart = null, cran = Math.floor(debut / part + 0.5), coup = 0;

    requestAnimationFrame(function image(t) {
      depart ??= t + attente;
      const p = Math.min(Math.max((t - depart) / duree, 0), 1);
      angle = debut + total * (1 - (1 - p) ** 4);
      disque.setAttribute('transform', `rotate(${angle})`);
      const c = Math.floor(angle / part + 0.5);
      if (c !== cran) { cran = c; coup = -16; bip(900, 0.04, 0.12); }
      coup *= 0.85;
      flamme.style.setProperty('--coup', `${coup}deg`);
      if (p < 1) requestAnimationFrame(image); else arrivee(partEnHaut(angle), nom);
    });
  }

  function arrivee(i, nom) {
    $('gage').textContent = gages[i].gage;
    $('auteur').textContent = nom ? `Roue lancée par ${nom}` : '';
    courant = null;
    $('temps').textContent = '';
    if (gages[i].minutes) {
      demarrerMinuteur(gages[i]); courant = minuteurs.at(-1); actualiser();
      attendreJusqua(Math.max(prochain, courant.fin)); // un gage plus long que la pause la rallonge
    }
    $('resultat').classList.add('montre');
    [523, 659, 784, 1047].forEach((f, k) => setTimeout(() => bip(f, 0.35, 0.18), k * 110));
    flamme.style.setProperty('--coup', '0deg');
    tourne = false;
    $('lancer').disabled = false;
    etatVote.compte++;
    garderVote();
    minuterie = setTimeout(cacher, R.dureeResultat * 1000);
  }

  // Comptes à rebours : un par gage qui a une durée, plusieurs peuvent tourner ensemble.
  let minuteurs = [];
  function format(ms) {
    const s = Math.ceil(ms / 1000);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }
  function demarrerMinuteur(g) {
    const boite = document.createElement('div'), temps = document.createElement('b'), texte = document.createElement('span');
    boite.className = 'minuteur';
    texte.textContent = g.gage;
    boite.append(temps, texte);
    $('minuteurs').append(boite);
    minuteurs.push({ boite, temps, fin: Date.now() + g.minutes * 60000, fini: false });
  }
  function actualiser() {
    for (const m of minuteurs) {
      const reste = m.fin - Date.now();
      if (reste > 0) m.temps.textContent = format(reste);
      else if (!m.fini) {
        m.fini = true;
        m.temps.textContent = 'Fini !';
        m.boite.classList.add('fin');
        [784, 784, 1047].forEach((f, k) => setTimeout(() => bip(f, 0.3, 0.18), k * 180));
      }
    }
    if (courant) $('temps').textContent = courant.temps.textContent;
    minuteurs = minuteurs.filter((m) => m.fin - Date.now() > -8000 || m.boite.remove());
  }
  function arreterMinuteurs() {
    minuteurs.forEach((m) => m.boite.remove());
    minuteurs = [];
    courant = null;
    attendreJusqua(Math.min(prochain, finPause));
    $('temps').textContent = '';
  }
  setInterval(actualiser, 250);

  // Pause entre deux lancers : le temps restant reste affiché en petit ; un !roue trop tôt le fait grossir un instant.
  const pause = (essai ? 40 / 60 : R.pause) * 60000;
  // La fin de l'attente est gardée en mémoire : actualiser la page ne remet pas la roue à disposition.
  const MEMOIRE = 'roue-prochain', pourTous = R.viewers !== false;
  const PRETE = pourTous ? `La roue est prête, tape ${R.commande} dans le chat !` : 'La roue est prête, demande à un modo de la lancer !';
  let prochain = essai ? 0 : Math.min(Number(localStorage.getItem(MEMOIRE)) || 0, Date.now() + pause), avis = null, compteur = null, finPause = prochain;
  function attendreJusqua(t) {
    prochain = t;
    if (!essai) localStorage.setItem(MEMOIRE, prochain);
  }
  // Un seul gage à la fois : personne ne relance avant la fin, même le streamer (« !roue stop » arrête le gage).
  const gageEnCours = () => $('resultat').classList.contains('montre') || minuteurs.some((m) => m.fin > Date.now());
  function demander(nom, sansAttente) {
    if (tourne || vote) return;
    if (sansAttente || Date.now() >= prochain) {
      if (gageEnCours()) { annoncer('Finis d’abord le défi en cours !'); return; }
      finPause = Date.now() + pause;
      attendreJusqua(finPause);
      avis?.remove();
      lancer(nom);
      demarrerCompteur();
      return;
    }
    afficherAttente();
  }
  function afficherAttente() {
    if (compteur) {
      const c = compteur;
      c.classList.add('insiste');
      setTimeout(() => c.classList.remove('insiste'), 3000);
    } else annoncer(PRETE);
  }
  function annoncer(texte) {
    avis?.remove();
    const boite = avis = document.createElement('div');
    avis.className = 'minuteur';
    avis.append(texte);
    $('minuteurs').append(avis);
    setTimeout(() => boite.remove(), 6000);
  }
  function demarrerCompteur() {
    compteur?.remove();
    if (!pause) return;
    const temps = document.createElement('b');
    compteur = document.createElement('div');
    compteur.className = 'minuteur attente';
    compteur.append('Prochaine roue dans', temps);
    $('minuteurs').append(compteur);
    actualiserCompteur();
  }
  function actualiserCompteur() {
    if (!compteur) return;
    const reste = prochain - Date.now();
    if (reste > 0) { compteur.querySelector('b').textContent = format(reste); return; }
    compteur.remove();
    compteur = null;
    annoncer(PRETE);
  }
  setInterval(actualiserCompteur, 250);
  if (prochain > Date.now()) demarrerCompteur();

  function cacher() {
    if (tourne) return;
    clearTimeout(minuterie);
    scene.classList.remove('visible');
    $('resultat').classList.remove('montre');
    if (etatVote.compte >= R.voteTous) ouvrirVote();
  }

  // Vote : toutes les R.voteTous roues, un gage tiré au hasard est remplacé par celui que le chat choisit dans la réserve.
  let vote = null;
  function ouvrirVote() {
    if (!avecVote || vote || tourne || scene.classList.contains('visible')) return;
    const reste = etatVote.reserve.map((_, i) => i), choix = [];
    while (choix.length < 3 && reste.length) choix.push(reste.splice(auHasard(reste.length), 1)[0]);
    const boite = document.createElement('section'), titre = document.createElement('h2'), liste = document.createElement('ol'), pied = document.createElement('p');
    boite.id = 'vote';
    const sort = auHasard(gages.length);
    titre.textContent = `« ${gages[sort].roue} » quitte la roue. Par quoi on le remplace ?`;
    const lignes = choix.map((c, i) => {
      const li = document.createElement('li'), numero = document.createElement('b'), texte = document.createElement('span'), nombre = document.createElement('em');
      numero.textContent = i + 1;
      texte.textContent = etatVote.reserve[c].gage;
      nombre.textContent = 0;
      li.append(numero, texte, nombre);
      if (essai) li.onclick = () => voter(`essai ${Math.random()}`, i); // page d'essai : un clic = un viewer
      liste.append(li);
      return { li, nombre };
    });
    boite.append(titre, liste, pied);
    $('minuteurs').prepend(boite);
    vote = { boite, pied, sort, choix, lignes, voix: new Map(), fin: Date.now() + R.voteDuree * 1000 };
    [659, 880].forEach((f, k) => setTimeout(() => bip(f, 0.3, 0.18), k * 150));
    actualiserVote();
  }
  const compter = () => vote.choix.map((_, i) => [...vote.voix.values()].filter((v) => v === i).length);
  function voter(nom, i) { // une voix par personne, le dernier choix compte
    if (!vote || vote.fini || i >= vote.choix.length) return;
    vote.voix.set(nom, i);
    compter().forEach((n, k) => {
      vote.lignes[k].nombre.textContent = n;
      vote.lignes[k].li.style.setProperty('--part', `${100 * n / vote.voix.size}%`);
    });
  }
  function actualiserVote() {
    if (!vote || vote.fini) return;
    const reste = vote.fin - Date.now();
    if (reste > 0) {
      const n = vote.choix.length;
      vote.pied.textContent = `Tape ${n === 2 ? '1 ou 2' : '1, 2 ou 3'} dans le chat : ${format(reste)}`;
    } else finirVote();
  }
  function finirVote() {
    vote.fini = true;
    const voix = compter(), max = Math.max(...voix), { boite, sort, choix } = vote;
    const texte = document.createElement('h2');
    if (max) {
      const premiers = choix.filter((_, i) => voix[i] === max); // égalité : tirage au sort
      const c = premiers[auHasard(premiers.length)], ancien = gages[sort];
      gages[sort] = etatVote.reserve[c];
      etatVote.reserve[c] = ancien; // le gage sorti pourra revenir par un prochain vote
      if (dernier === sort) dernier = -1;
      dessiner();
      texte.textContent = `Nouveau gage sur la roue : « ${gages[sort].roue} »`;
      [523, 659, 784, 1047].forEach((f, k) => setTimeout(() => bip(f, 0.35, 0.18), k * 110));
    } else texte.textContent = 'Personne n’a voté : la roue ne change pas';
    boite.replaceChildren(texte);
    etatVote.compte = 0;
    garderVote();
    setTimeout(() => { boite.remove(); vote = null; }, 8000);
  }
  setInterval(actualiserVote, 250);
  if (etatVote.compte >= R.voteTous) setTimeout(ouvrirVote, 5000); // page rechargée juste avant ou pendant un vote

  ecouterChat(R.chaine, (m) => {
    if (vote && /^[123]$/.test(m.texte)) { voter(m.nom, m.texte - 1); return; }
    const mots = m.texte.toLowerCase().split(/\s+/);
    if (mots[0] !== R.commande.toLowerCase()) return;
    if (!m.modo) { // un viewer peut lancer (si c'est permis), mais ni cacher la roue, ni arrêter les minuteurs, ni ouvrir un vote
      if (['cache', 'stop', 'vote'].includes(mots[1])) return;
      if (pourTous) demander(m.nom);
      else if (!tourne && !avis?.isConnected) afficherAttente();
      return;
    }
    if (mots[1] === 'cache') cacher(); else if (mots[1] === 'stop') arreterMinuteurs(); else if (mots[1] === 'vote') ouvrirVote(); else demander(m.nom, m.streamer);
  }, (ok) => { $('etat').textContent = ok ? `Connecté au chat de ${R.chaine}` : 'Chat déconnecté, nouvel essai…'; });

  if (essai) {
    document.body.classList.add('essai');
    $('essai').hidden = false;
    scene.classList.add('visible');
    $('lancer').onclick = () => demander('');
    $('cacher').onclick = cacher;
    $('stop').onclick = arreterMinuteurs;
    $('voter').hidden = !avecVote;
    $('voter').onclick = () => { cacher(); ouvrirVote(); };
  }
  // Mise à jour automatique (version en ligne) : si un fichier a changé, la page se recharge,
  // mais jamais pendant la roue, un gage ou un vote en cours.
  const FICHIERS = ['index.html', 'style.css', 'gages.js', 'chat.js', 'roue.js'];
  const lireFichiers = (cache) => Promise.all(FICHIERS.map(async (f) => {
    const rep = await fetch(f, { cache });
    if (!rep.ok) throw new Error(`${f} : ${rep.status}`);
    return rep.text();
  })).then((t) => t.join('\n'));
  let enPlace = null;
  async function verifier() {
    try {
      enPlace ??= await lireFichiers('force-cache'); // ce que la page a chargé
      const enLigne = await lireFichiers('reload');  // relit le site et rafraîchit le cache
      const libre = !tourne && !scene.classList.contains('visible') && !minuteurs.length && !vote;
      if (enLigne !== enPlace && libre) location.reload();
    } catch { /* pas de réseau : on réessaie au prochain passage */ }
  }
  if (location.protocol.startsWith('http') && !essai) { verifier(); setInterval(verifier, 120000); }

  window.roue = { verifier, lancer, gages, partEnHaut, angle: () => angle };
})();
