/* Ederlezi · console du conteur. Tout l’état tient dans E, enregistré dans ce navigateur. Aucun compte, aucun serveur, aucune IA. */
'use strict';
const { royaumes: ROY, lames: IDX, dons: DONS, reve: REVE, regles: REGLES } = DONNEES;
const ORDRE = ['eresi', 'elesi', 'resy', 'ederlezi'], CLES = [0, 13, 21], PILIERS = [2, 3, 4, 5], CHOIX = [1, 6, 7, 8, 9, 10, 11, 12, 14, 15, 16, 17, 18, 19, 20];
const FINS = { 13: ['L’Arcane sans nom', 'Il meurt.', 'vol', 'Volonté', 'une aptitude'], 0: ['Le Mat', 'L’Ennemi le traque et le tue. Faire décrire le visage du chasseur, et le chien qu’il a entendu.', 'ins', 'Instinct', 'un talent'], 21: ['Le Monde', 'Il accomplit ce pour quoi il était venu.', 'sen', 'Sensibilité', 'un Don'] };
const REVD = { 1: 'Visiteur du rêve', 9: 'Arpenteur du rêve', 20: 'Maître du rêve' };
const alea = n => Math.floor(Math.random() * n), melanger = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = alea(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const neuf = () => ({ v: 1, dragons: [], roy: null, etats: {}, retirees: [], nouveaux: 0, finis: [], final: null, direct: { on: false, t: null }, adresse: '' });
let E = Object.assign(neuf(), lire('ederlezi-campagne', {})), PHOTOS = lire('ederlezi-photos', {});
let U = Object.assign({ volet: E.dragons.length ? 'fleur' : 'souvenirs', sel: null, dr: null, envers: false, gros: false, roySouv: null, ile: null }, lire('ederlezi-vue', {})); U.sel = null; U.ile = null;
let PASSE = [], EX = null, ANIM = null, COURRIER = [];

/* ---------- état ---------- */
function maj(f, garder = true) { if (garder) { PASSE.push(JSON.stringify(E)); if (PASSE.length > 40) PASSE.shift(); } f(E); sauver(); rendre(); }
function sauver() { if (!ecrire('ederlezi-campagne', E)) dire('Ce navigateur refuse d’enregistrer. Sauvegardez dans un fichier (volet Table).'); ecrire('ederlezi-vue', { volet: U.volet, dr: U.dr, roySouv: U.roySouv, gros: U.gros }); pousserBientot(); if (typeof projeter === 'function') projeter(); }
const dragon = id => E.dragons.find(d => d.id === id), avecPhoto = d => ({ ...d, photo: PHOTOS[d.id] });
const R = () => ROY[E.roy], ET = () => E.etats[E.roy];
const essence = d => d.vol + d.ins + d.sen;
/* Trois points au plus par Essence ; le surplus attend d’être confié à une chimère. */
const gagner = (d, k) => { if (d[k] < 3) d[k]++; else d.reste = (d.reste || 0) + 1; };
function plafonner(e) { e.dragons.forEach(d => { for (const k of ['vol', 'ins', 'sen']) if (d[k] > 3) { d.reste = (d.reste || 0) + d[k] - 3; d[k] = 3; } d.ess = Math.min(d.ess, 9); }); }
plafonner(E);
let tAvis; function dire(t) { const a = $('#avis'); a.innerHTML = fr(esc(t)); a.classList.add('on'); clearTimeout(tAvis); tAvis = setTimeout(() => a.classList.remove('on'), 3200); }
function fen(h) { const d = $('#fen'); d.innerHTML = fr(h) + '<div class="rang" style="margin:14px 0 0"><button class="b" data-a="fermerFen">Fermer</button></div>'; if (!d.open) d.showModal(); return d; }
function confirmer(t, oui, f) { const d = fen(`<p style="font-size:20px">${t}</p><div class="rang"><button class="b plein" id="oui">${oui}</button></div>`); $('#oui', d).onclick = () => { d.close(); f(); }; }

/* ---------- distribution ---------- */
function distribuer(e, roy) {
  const r = ROY[roy], et = e.etats[roy], siennes = e.dragons.map(d => d.lame).filter(x => x != null);
  const ch = melanger(r.ordre.filter(id => id !== 'pilier' && !(et.ch[id] && et.ch[id].det)));
  const reste = melanger(Array.from({ length: 22 }, (_, i) => i).filter(n => !PILIERS.includes(n) && !CLES.includes(n) && !siennes.includes(n) && !e.retirees.includes(n)));
  const place = Math.max(0, ch.length - 3), prises = reste.slice(0, place), jeu = melanger([...CLES.slice(0, ch.length), ...prises]);
  et.cote = reste.slice(place);
  ch.forEach((id, i) => { const a = et.ch[id] || {}; et.ch[id] = { pose: !!a.pose, ...(a.feu ? { feu: { de: a.feu.de } } : {}), l: i < jeu.length ? jeu[i] : null, env: Math.random() < .5 }; });
}
function ouvrirRoyaume(roy) {
  maj(e => { e.roy = roy; if (!e.etats[roy]) { e.etats[roy] = { ch: {}, contact: false, libre: null, anach: [], cpt: Object.fromEntries(ROY[roy].cpt.map(c => [c.id, c.dep || 0])), fil: 0, reves: 0 }; distribuer(e, roy); e.dragons.forEach(d => { d.jouee = false; d.ess = essence(d); d.mort = ''; }); } });
  U.sel = null; U.roySouv = roy; U.volet = 'fleur'; rendre(); montrerE('table'); suivreM();
}
function cloches() { try { const c = new (window.AudioContext || window.webkitAudioContext)(); for (let k = 0; k < 4; k++) [1, 2, 2.4, 3, 4.2, 5.4].forEach((m, i) => { const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + k * 1.5; o.frequency.value = 174 * m * (k % 2 ? .94 : 1); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16 / (i + 1), t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + 3.6 / (1 + i * .35)); o.connect(g).connect(c.destination); o.start(t); o.stop(t + 4); }); } catch (x) {} }
function nouveauReve() {
  cloches(); setTimeout(() => chanter(14000), 5200); montrerE('table'); maj(e => { const et = e.etats[e.roy]; distribuer(e, e.roy); et.anach = []; et.fil = 0; et.reves++; e.nouveaux++; et.cpt = Object.fromEntries(ROY[e.roy].cpt.map(c => [c.id, c.dep || 0])); e.dragons.forEach(d => { d.ess = essence(d); d.mort = ''; d.conf = null; }); });
  U.sel = null; EX = null; $('#fen').close(); rendre(); dire('Les cloches. Les Lames ont changé de place, la fleur est restée.');
}

/* ---------- souvenirs ---------- */
const HI = Math.floor, dec = a => Math.max(1000, Math.min(1890, HI(a / 10) * 10));
function preparerTirage(d, roy) {
  const cartes = [{ n: d.lame, env: false }, ...melanger(Array.from({ length: 22 }, (_, i) => i).filter(n => n !== d.lame)).map(n => ({ n, env: Math.random() < .5 }))];
  const v = { c: cartes, k: 0, nais: [], fini: false, inscrit: false, autre: {}, note: {} };
  // chaque vie tombe entière dans l’époque du Royaume
  const r = ROY[roy], lo = Math.ceil(r.debut / 10) * 10, hi = HI((r.fin - 1) / 10) * 10, tout = derouler({ ...v, k: 22 }, roy);
  v.nais = tout.vies.map(x => { const m = Math.max(0, (hi - lo) / 10 + 1 - x.c.length); return lo + 10 * alea(m + 1); });
  return v;
}
/* Relit les k premières Lames d’un tirage et en déduit les vies, les Dons et les fins. */
function derouler(v, roy) {
  const r = ROY[roy], vies = []; let cur = null, don = false, fins = 0, fini = false; const gains = [];
  for (let i = 0; i < v.k && !fini; i++) {
    const q = v.c[i]; if (!cur) { cur = { nais: v.nais[vies.length] ?? r.debut, c: [] }; vies.push(cur); }
    const x = { ...q, i, age: cur.c.length * 10, an: cur.nais + cur.c.length * 10 }; cur.c.push(x);
    if (r.dons[q.n]) { x.don = r.dons[q.n]; don = true; gains.push({ t: 'don', nom: x.don, i }); }
    if (FINS[q.n]) { x.fin = FINS[q.n]; fins++; gains.push({ t: 'fin', n: q.n, i }); cur = null;
      if (don) fini = true; else if (fins === 3) { fini = true; Object.values(r.dons).forEach(nom => gains.push({ t: 'don', nom, i })); x.tous = true; } }
  }
  return { vies, gains, fini, don };
}
const ageTon = a => AGES.filter(x => x[0] <= a).pop();

/* ---------- rendu ---------- */
const VOLETS = [['fleur', 'Fleur'], ['souvenirs', 'Souvenirs'], ['conduite', 'Rêve'], ['traversee', 'Îles'], ['livret', 'Livret'], ['table', 'Table']];
function rendre() {
  const garde = memoriser();
  teinter(U.volet === 'traversee' ? 'reve' : E.roy); const y = scrollY, f = $('#fiche'), fy = f ? f.scrollTop : 0, ly = $('#fiche .lire') ? $('#fiche .lire').scrollTop : 0, gx = $('.galerie') ? $('.galerie').scrollLeft : 0, tx = $('.toile') ? [$('.toile').scrollLeft, $('.toile').scrollTop] : [0, 0];
  $('#ou').innerHTML = fr(E.roy ? `${esc(R().nom)}, ${esc(R().date)}` : 'console du conteur');
  $('nav').innerHTML = VOLETS.map(([i, n]) => `<button role="tab" aria-selected="${U.volet === i}" data-va="${i}">${n}</button>`).join('');
  $('#vue').innerHTML = fr(COURRIER.map((c, i) => `<div class="courrier"><div><p><b>${esc(c.de)}</b> ${esc(c.quoi)}</p>${c.texte ? `<p class="it">« ${esc(c.texte)} »</p>` : ''}</div><button class="b" data-a="lu" data-i="${i}">Lu</button></div>`).join('') + VUES[U.volet]());
  peindreDirect(); illustrer(); scrollTo(0, y); if ($('#fiche')) { $('#fiche').scrollTop = fy; if ($('#fiche .lire')) $('#fiche .lire').scrollTop = ly; } if ($('.galerie')) $('.galerie').scrollLeft = gx; if ($('.toile')) $('.toile').scrollTo(...tx); $$('[data-qr]').forEach(q => qr(q, q.dataset.qr)); ANIM = null; garde();
}
/* Redessiner ne doit ni refermer ce qui est ouvert, ni couper une saisie en cours. */
let LIEU = '';
function memoriser() {
  const lieu = [U.volet, U.sel, U.dr, U.ile].join(), meme = lieu === LIEU; LIEU = lieu; const v = $('#vue'), nom = d => d.querySelector('summary').textContent, ouv = {}, a = document.activeElement, cle = e => '[' + Object.entries(e.dataset).map(([k, x]) => `data-${k}="${CSS.escape(x)}"`).join('][') + ']';
  $$('details', v).forEach(d => ouv[nom(d)] = d.open); const g = $$('[data-g],#quiV,#vraieL', v).map(e => [e.id ? '#' + e.id : `[data-g="${e.dataset.g}"]`, e.value]);
  const foc = a && v.contains(a) && a.matches('input:not([type=file]),textarea') && Object.keys(a.dataset).length ? [cle(a), a.selectionStart, a.selectionEnd] : null;
  return () => { if (!meme) return; $$('details', v).forEach(d => { const k = nom(d); if (k in ouv) d.open = ouv[k]; }); g.forEach(([q, x]) => { const e = $(q, v); if (e && x && (e.tagName !== 'SELECT' || [...e.options].some(o => o.value === x))) e.value = x; }); if (foc) { const e = $(foc[0], v); if (e) { e.focus({ preventScroll: true }); try { e.setSelectionRange(foc[1], foc[2]); } catch (x) {} } } };
}
const choixRoyaume = () => `<h2>Choisir un Royaume</h2><p class="doux">Les joueurs choisissent une Lame, jamais une date. La console distribue les Lames sous les douze chimères dès l’ouverture.</p>
 <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:16px;max-width:760px">${ORDRE.map(i => { const r = ROY[i], et = E.etats[i]; return `<button style="background:none;border:0;padding:0;text-align:center" data-a="ouvrir" data-id="${i}">${carte(faceLame(r.pilier), '', { e: r.accent })}<p style="margin:8px 0 0">${esc(r.nom)}, ${r.an}</p><p class="petit doux">${et ? et.libre != null ? 'pilier libéré' : 'rêve en cours' : 'jamais ouvert'}</p></button>`; }).join('')}</div>`;

const VUES = {};
/* --- la fleur --- */
const avisPilier = c => `<div style="margin-top:16px"><p><b>Lame fixe</b> ${esc(LAMES[R().pilier].nom)}. Cible ${R().pilier}.</p><p><b>Le mensonge</b> ${R().mensonge}</p><p><b>Le contact</b> ${R().contact}</p>${c.intro}${c.pts.map(p => `<p><b>${p[0]}</b> ${p[1]}</p>`).join('')}<p><b>La serrure</b> ${R().serrure || 'Aucune. Une clé suffit.'}</p></div>`;
function avisLame(c, s) {
  const pil = c.id === 'pilier', n = pil ? R().pilier : s.l, e = COULEURS[c.type];
  if (n == null) return `<div class="avis"><header><div><h4>Chimère creuse</h4><p>Plus personne ne la rêve.</p></div></header><div class="lire"><p>Elle fait ce qu’elle doit faire, avec les mêmes mots, sans voir à qui elle parle.</p><p>On ne tire pas de cartes contre elle.</p><p><b>Son secret</b> ${(c.pts.find(p => /secret/.test(p[0])) || ['', ''])[1]}</p></div></div>`;
  const L = IDX[n], env = !pil && s.env, k = { Personnage: 0, Lieu: 1, 'Événement': 2 }[c.type], sec = c.pts.find(p => /secret/i.test(p[0])), clef = !pil && CLES.includes(n);
  let h = '';
  if (pil) h = `<p><b>Le mensonge</b> ${R().mensonge}</p><p><b>Le contact</b> ${R().contact}</p>${c.intro}${c.pts.map(p => `<p><b>${p[0]}</b> ${p[1]}</p>`).join('')}<p><b>La serrure</b> ${R().serrure || 'Aucune. Une clé suffit.'}</p>`;
  else {
    const jeu = L.jeu ? (k === 0 ? (env ? L.jeu[1] : L.jeu[0]) : L.jeu[2]) : '';
    if (clef) h += `<div class="cle"><b>Clé du rêve.</b> Signe à montrer, deux fois : ${esc(c.signes[n])}</div>`;
    h += `<p><b>${k === 0 ? 'Le jouer' : 'L’ambiance'}</b> ${esc(jeu)}</p><p><b>L’esprit de la Lame</b> ${esc((env ? L.v : L.e)[k])}</p>`;
    const sens = c.pts.find(p => n === 0 ? /^Le Mat/.test(p[0]) : env ? /envers/.test(p[0]) : /endroit/.test(p[0])); if (sens) h += `<p><b>Ici, cette fois</b> ${sens[1]}</p>`;
    if (sec) h += `<p><b>Son secret, toujours</b> ${sec[1]}</p>`;
    if (clef && n) h += `<p><b>Devant ${esc(R().id === 'elesi' ? 'la lecture' : R().id === 'ederlezi' ? 'le cercle' : R().id === 'resy' ? 'l’instituteur' : 'le Duc')}</b> ${esc(c.fins[n])}</p>`;
    if (n === 13) h += `<p><b>Compte à rebours</b> Elle frappe avant la fin du rêve. Loin du pilier, la clé est perdue jusqu’au rêve suivant.</p>`;
    if (n === 0) h += `<p><b>L’affronter</b> Zéro exact, en retournant au moins une carte. À 1 ou 2 points, il murmure.</p>`;
    h += `<p><b>${k === 0 ? 'Qui est-ce' : 'Ce qu’on voit'}</b> ${c.intro.replace(/^<p>|<\/p>$/g, '')}</p>`;
  }
  return `<div class="avis"><header><div class="vig ${env ? 'env' : ''}">${imgL(n)}</div><div><h4>${n === 13 ? '13' : LAMES[n].n} ${esc(LAMES[n].nom)}</h4><p>${pil ? 'Lame fixe' : env ? 'à l’envers' : 'à l’endroit'}. Cible ${n}.</p></div></header><div class="lire">${h}</div></div>`;
}
const etatCh = id => id === 'pilier' ? { pose: true, l: R().pilier, env: false } : ET().ch[id] || {};
VUES.fleur = () => {
  if (!E.roy || !ET()) return choixRoyaume();
  const r = R(), et = ET();
  const poses = r.ordre.map(id => { const c = r.chimeres[id], s = etatCh(id), pil = id === 'pilier', dos = pil ? U.envers || !et.contact : U.envers;
    const m = []; if (s.connu && !s.det) m.push(`<i>${s.l}</i>`); if (!pil && U.envers && CLES.includes(s.l) && !s.perdue) m.push('<i class="c">clé</i>'); if (s.perdue) m.push('<i>perdue</i>'); if (s.chasse) m.push('<i>chassé</i>'); if (et.libre != null && pil) m.push('<i>libre</i>'); if (s.feu && !s.det) m.push(`<i class="f" ${s.feu.usa ? 'style="opacity:.45"' : ''} title="Porte un point d’Essence">+1</i>`);
    return `<button class="pose ${s.pose ? '' : 'pile'} ${s.det ? 'trou' : ''}" style="${placer(c.pos)}" data-a="voir" data-id="${id}" data-nom="${esc(c.nom)}" aria-pressed="${U.sel === id}" aria-label="${esc(c.nom)}${s.det ? ', disparue' : ''}">${carte(faceChimere(c, r.id), s.l == null ? faceDos() : faceLame(s.l, s.env && !pil), { e: COULEURS[c.type], dos })}${m.length ? `<span class="marque">${m.join('')}</span>` : ''}</button>`; }).join('');
  const f = r.fil.rangs[Math.min(et.fil, r.fil.rangs.length - 1)], sum = et.anach.reduce((a, b) => a + b, 0);
  return `<div class="moment"><button class="b rond" data-a="fil" data-d="-1" aria-label="Moment précédent" ${et.fil ? '' : 'disabled'}>‹</button><p><b>${esc(f[0])}.</b> ${esc(f[1])}${f[2] ? ` <span class="doux petit">${esc(r.fil.tetes[2])} : ${esc(f[2])}</span>` : ''}</p><button class="b rond" data-a="fil" data-d="1" aria-label="Moment suivant" ${et.fil < r.fil.rangs.length - 1 ? '' : 'disabled'}>›</button><button class="b rond" data-a="ambiance" aria-label="Ambiance sonore : ${USAGES[FIL_SONORE[r.id][et.fil]]}" title="${AMBIANCES[FIL_SONORE[r.id][et.fil]]}">♪</button></div>
  <div class="atelier"><div><div class="rang"><button class="b ${U.envers ? 'sel' : ''}" data-a="envers">${U.envers ? 'Remontrer les chimères' : 'Voir toutes les Lames'}</button><button class="b" id="grosB" data-a="gros">${U.gros ? 'Tout voir' : 'Agrandir'}</button><button class="b" data-a="annuler" ${PASSE.length ? '' : 'disabled'}>Annuler</button><button class="b" data-a="finReve">Le rêve finit…</button><button class="b ${U.sel === 'monde' ? 'sel' : ''}" data-a="monde">Agir sur le monde</button><span class="doux petit">Anachronismes ${sum} sur 21</span></div>
  <div class="toile"><div class="fleur ${U.gros ? 'gros' : ''}">${rosace}${poses}</div></div>
  <p class="legende"><span>Pâles : encore dans la pile.</span><span>Toucher une carte pour l’ouvrir.</span>${et.cote.length ? `<span>${et.cote.length} Lame${et.cote.length > 1 ? 's' : ''} de côté</span>` : ''}</p></div>
  <aside id="fiche" class="${U.sel ? 'ouverte' : ''}">${U.sel === 'monde' ? ficheMonde() : U.sel ? ficheCh(U.sel) : `<h3>La fleur d’${esc(r.nom).replace(/^Résy/, 'Résy')}</h3><p class="doux">Toucher une chimère : elle s’agrandit ici. Toucher la grande carte : elle se retourne, et la Lame dit comment la jouer.</p>`}</aside></div>`.replace('La fleur d’Résy', 'La fleur de Résy');
};
function ficheCh(id) {
  const c = R().chimeres[id], s = etatCh(id), et = ET(), pil = id === 'pilier', e = COULEURS[c.type];
  if (s.det) return `<button class="b fermer" data-a="fermer">Fermer</button><h3>${esc(c.nom)} a disparu</h3><p><b>Ce que vivent les Dormeurs</b> ${esc(c.sans)}</p><p class="doux">${s.l != null ? esc(LAMES[s.l].nom) + ' est retirée pour toute la campagne. Son île sera tombée au Royaume du Rêve.' : ''}</p><button class="b" data-a="annuler">Annuler la dernière action</button>`;
  const opts = E.dragons.map(d => `<option value="${d.id}">${esc(d.nom || 'Sans nom')}</option>`).join('');
  let h = `<button class="b fermer" data-a="fermer">Fermer</button><div data-a="tourner" role="button" tabindex="0" aria-label="Retourner la carte">${carte(faceChimere(c, R().id), pil ? faceLame(R().pilier) : avisLame(c, s), { e, dos: U.dos, cl: 'grande' })}</div>`;
  if (pil) h += `<p class="petit doux" style="text-align:center">${et.contact ? 'Les joueurs voient sa chimère.' : 'Les joueurs ne voient que sa Lame, jusqu’au premier contact.'}</p><div class="rang"><button class="b ${et.contact ? 'sel' : 'plein'}" data-a="contact">${et.contact ? 'Contact établi' : 'Un Dragon entre en contact'}</button><button class="b" data-a="projCh">À l’écran</button></div><div class="rang">${[13, 0, 21].map(n => `<button class="b ${et.libre === n ? 'sel' : ''}" data-a="libre" data-n="${n}">Libéré par ${esc(LAMES[n].nom)}</button>`).join('')}</div><p class="petit doux">Une clé en contact avec le pilier rend la fin possible, et la table la joue.</p>${avisPilier(c)}`;
  else h += `<div class="rang"><button class="b ${s.pose ? 'sel' : 'plein'}" data-a="poser">${s.pose ? 'Sur la table' : 'Poser sur la table'}</button><button class="b" data-a="projCh">À l’écran</button>${s.l != null ? `<button class="b" data-a="exploit">${EX ? 'Fermer l’exploit' : 'Tenter un exploit'}</button>` : ''}</div>
   ${s.l != null ? `<details ${s.montree ? 'open' : ''}><summary>La Lame est révélée</summary><div><p class="petit doux">Un seul joueur la voit, sur son téléphone. Il la joue maintenant, ou la repose.</p>${opts ? `<label class="ch"><span>Qui a retourné la dernière carte ?</span><select id="quiV">${opts}</select></label><button class="b plein" data-a="montrer">La montrer à lui seul</button>` : ''}<div class="rang" style="margin-top:10px"><button class="b" data-a="jouee">Il la joue</button><button class="b" data-a="reposee">Il la repose</button>${s.l === 0 ? '<button class="b" data-a="chasser">Le Mat est chassé</button>' : ''}</div><p class="petit doux">${CLES.includes(s.l) ? 'Jouée, la clé sert ou se perd, et la chimère demeure.' : 'Jouée, la Lame est retirée de la campagne et la chimère disparaît.'}</p></div></details>` : ''}
   <details><summary>Corriger à la main</summary><div><label class="ch"><span>Lame sous cette chimère, si vous distribuez de vraies cartes</span><select data-m="lameSous"><option value="">aucune, chimère creuse</option>${LAMES.filter(l => !PILIERS.includes(l.n)).map(l => `<option value="${l.n}" ${s.l === l.n ? 'selected' : ''}>${l.n} ${esc(l.nom)}</option>`).join('')}</select></label><button class="b" data-a="sens">${s.env ? 'Remettre à l’endroit' : 'Mettre à l’envers'}</button></div></details>`;
  if (!pil) h += feuCh(s);
  if (EX && EX.id === id) h += exploit(s.l);
  return h;
}
/* Le surplus d’Essence, confié à une chimère rencontrée. */
function feuCh(s) {
  if (s.feu) return `<div class="bloc"><p><b>Un point y brille</b>, confié par ${esc(s.feu.de || 'un Dragon')}. ${s.feu.usa ? 'Il a servi dans ce rêve.' : 'Une carte de plus pour qui agit avec elle, contre elle ou chez elle.'}</p><button class="b" data-a="feuUse">${s.feu.usa ? 'Le rallumer' : 'Il sert maintenant'}</button></div>`;
  const q = E.dragons.filter(d => d.reste > 0); if (!q.length || !s.pose) return '';
  return `<div class="bloc"><label class="ch"><span>Confier un point à cette chimère</span><select id="quiF">${q.map(d => `<option value="${d.id}">${esc(d.nom || 'Sans nom')} (${d.reste} à confier)</option>`).join('')}</select></label><button class="b" data-a="confier">Confier</button></div>`;
}
/* Agir sur le monde : aucune Lame en face, le conteur choisit la tranche, la console tire la cible. */
const PALIERS = [[1, 4, 'Délicat', 'Ouvrir une serrure simple, suivre quelqu’un dans la foule.'], [5, 8, 'Difficile', 'Escalader un cloître de nuit, calmer un cheval emballé.'], [9, 12, 'Périlleux', 'Franchir un torrent en crue, sauter d’un train en marche.'], [13, 16, 'Impossible pour un humain', 'Respirer sous le lac, retenir une voûte qui tombe.'], [17, 21, 'Contre l’ordre du monde', 'Retarder l’aube, faire taire un orage.']];
function ficheMonde() {
  const cible = EX && EX.cible, pile = EX && EX.h.length && EX.h.reduce((a, b) => a + b.v, 0) === cible;
  return `<button class="b fermer" data-a="fermer">Fermer</button><h3>Agir sur le monde</h3><p class="doux">Choisir ce que le geste demande. La cible reste secrète.</p><div class="paliers">${PALIERS.map((p, i) => `<button class="b ${cible >= p[0] && cible <= p[1] ? 'sel' : ''}" data-a="palier" data-i="${i}"><b>${p[2]}</b> <span>${p[0]} à ${p[1]}</span><br><span class="petit">${p[3]}</span></button>`).join('')}</div>${cible ? exploit(cible) : ''}${pile && cible >= 9 && E.dragons.length ? `<div class="bloc"><label class="ch"><span>Qui a retourné la dernière carte ?</span><select id="quiR">${E.dragons.map(d => `<option value="${d.id}">${esc(d.nom || 'Sans nom')}${d.jouee ? ', Lame déjà jouée' : ''}</option>`).join('')}</select></label><button class="b plein" data-a="redresser" ${EX.fait ? 'disabled' : ''}>Sa Lame se réveille</button></div>` : pile ? '<p class="petit doux">Sous 9, la Lame du joueur ne se redresse pas.</p>' : ''}`;
}
function exploit(cible) {
  const t = EX.h.reduce((a, b) => a + b.v, 0), ec = Math.abs(t - cible), rien = !EX.h.length;
  const verdict = rien ? 'Aucune carte retournée' : ec === 0 ? 'Chimérique' : t < cible ? 'Il en faut plus' : 'C’est trop';
  const suite = rien ? '' : ec === 0 ? (EX.cible ? 'Le monde plie.' : 'Il regarde la Lame, seul.') : `Si tout le monde passe : ${ec <= 2 ? (cible === 0 && !EX.cible ? 'réussite, le Mat reste caché et murmure' : 'réussite, avec un prix') : ec <= 5 ? 'échec' : 'désastre'}. En danger, ${ec} point${ec > 1 ? 's' : ''} d’Essence à se partager.`;
  const bt = (v, l) => `<button class="b" data-a="carteEx" data-v="${v}">${l}</button>`;
  return `<div class="tirage"><div class="rang"><button class="b ${EX.autre ? '' : 'sel'}" data-a="coul" data-o="">${esc(R().couleur)}</button><button class="b ${EX.autre ? 'sel' : ''}" data-a="coul" data-o="1">Autre couleur</button></div><div class="touches">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => bt(n, n)).join('')}</div><div class="touches fig">${[['Valet', 1], ['Cavalier', 2], ['Dame', 3], ['Roi', 5]].map(([n, v]) => bt(v, n + ' +')).join('')}${[['Valet', 1], ['Cavalier', 2], ['Dame', 3], ['Roi', 5]].map(([n, v]) => bt(-v, n + ' −')).join('')}</div>
  <p class="verdict">${verdict}</p><p>Total ${t}, cible ${cible}. ${suite}</p>${EX.h.length ? `<p class="petit doux">${EX.h.map(x => x.v + (x.a ? ' (hors couleur)' : '')).join(', ')}</p><div class="rang"><button class="b" data-a="reprendreEx">Reprendre la dernière</button><button class="b" data-a="viderEx">Nouvel exploit</button></div>` : ''}</div>`;
}

/* --- les souvenirs --- */
VUES.souvenirs = () => {
  const d = dragon(U.dr) || E.dragons[0]; if (d) U.dr = d.id;
  const gal = `<h2>Les Dragons</h2><div class="galerie">${E.dragons.map(x => `<button aria-pressed="${d && x.id === d.id}" data-a="choisirDr" data-id="${x.id}" aria-label="${esc(x.nom || 'Sans nom')}">${carte(faceDragon(avecPhoto(x)), '', { e: COULEURS.Dragon })}</button>`).join('')}${E.dragons.length < 6 ? '<button class="neuf" data-a="creerDr">Nouveau<br>Dragon</button>' : ''}</div>`;
  if (!d) return gal + '<p class="doux" style="max-width:38em">Commencer ici. Pour chaque joueur, saisir un nom, un métier, un âge et un visage, puis choisir sa Lame. La console en fait une carte, tire ses vies et donne au conteur de quoi les raconter.</p>';
  const roy = U.roySouv || E.roy || 'eresi', r = ROY[roy], prises = E.dragons.filter(x => x.id !== d.id).map(x => x.lame);
  const lecture = d.lame == null ? faceDos() : `<div class="avis"><header><div class="vig">${imgL(d.lame)}</div><div><h4>${d.lame} ${esc(LAMES[d.lame].nom)}</h4><p>Sa Lame, dans tous les Royaumes.</p></div></header><div class="lire"><p><b>S’il l’incarne</b> ${esc(IDX[d.lame].jeu[0])}</p><p><b>Son revers</b> ${esc(IDX[d.lame].jeu[1])}</p><p><b>Jouée sur un personnage</b> ${esc(IDX[d.lame].e[0])} ${esc(IDX[d.lame].v[0])}</p><p><b>Sur un lieu</b> ${esc(IDX[d.lame].e[1])} ${esc(IDX[d.lame].v[1])}</p><p><b>Sur un événement</b> ${esc(IDX[d.lame].e[2])} ${esc(IDX[d.lame].v[2])}</p><p><b>Qui il peut être</b> ${ORDRE.map(i => `En ${ROY[i].an} : ${esc(ROY[i].roles[d.lame])}.`).join(' ')}</p></div></div>`;
  return gal + `<div class="dragon"><div class="vis"><div data-a="tournerDr" role="button" tabindex="0" aria-label="Retourner la carte">${carte(faceDragon(avecPhoto(d)), lecture, { e: COULEURS.Dragon, dos: U.dosDr, cl: 'grande' })}</div><div class="rang" style="margin-top:14px;justify-content:center"><button class="b" data-a="qrDr">Son téléphone</button><button class="b" data-a="parler">Lui parler</button><button class="b" data-a="projDr">À l’écran</button><button class="b ${d.jouee ? 'sel' : ''}" data-a="lameJouee">${d.jouee ? 'Lame déjà jouée' : 'Il joue sa Lame'}</button></div></div>
  <div><div class="deux"><label class="ch"><span>Nom</span><input data-c="nom" value="${esc(d.nom)}" autocomplete="off"></label><label class="ch"><span>Âge</span><input data-c="age" inputmode="numeric" value="${esc(d.age)}" autocomplete="off"></label></div>
  <label class="ch"><span>Métier à ${esc(r.nom)}, à fixer ou à changer après le tirage</span><input data-c="metier" list="metiers" value="${esc(d.metier)}" autocomplete="off">${d.lame != null ? `<datalist id="metiers">${r.roles[d.lame].split(/, /).map(x => `<option value="${esc(x)}">`).join('')}</datalist>` : ''}</label>
  ${d.lame != null ? `<p class="petit doux">En ${r.an}, ${esc(LAMES[d.lame].nom)} peut être : ${esc(r.roles[d.lame])}.</p>` : ''}
  <div class="rang"><label class="b" style="display:inline-flex;align-items:center">${PHOTOS[d.id] ? 'Changer le visage' : 'Ajouter un visage'}<input type="file" accept="image/*" data-c="photo" hidden></label>${PHOTOS[d.id] ? '<button class="b" data-a="sansPhoto">Retirer</button>' : ''}<button class="b ko" data-a="oterDr">Supprimer ce Dragon</button></div>
  <details ${d.lame == null ? 'open' : ''}><summary>${d.lame == null ? 'Choisir sa Lame' : 'Changer sa Lame'}</summary><div><div class="rang"><button class="b" data-a="lameHasard">Tirer au sort</button></div><div class="choixL">${CHOIX.map(n => `<button data-a="lameDr" data-n="${n}" aria-pressed="${d.lame === n}" ${prises.includes(n) ? 'disabled' : ''} aria-label="${esc(LAMES[n].nom)}">${carte(faceLame(n), '', { e: COULEURS.Lame })}</button>`).join('')}</div></div></details>
  <details><summary>Sa feuille</summary><div>${feuille(d)}</div></details>
  ${d.lame == null ? '' : tirage(d, roy)}</div></div>`;
};
function feuille(d) {
  const pas = (k, n) => `<div class="rang"><span style="width:110px">${n}</span><span class="pas"><button data-a="car" data-k="${k}" data-d="-1" aria-label="Moins">−</button><output>${d[k]}</output><button data-a="car" data-k="${k}" data-d="1" aria-label="Plus">+</button></span></div>`;
  const liste = (k, n) => `<p style="margin:10px 0 4px"><b>${n}</b></p>${d[k].map((x, i) => `<div class="rang" style="margin-bottom:6px"><input style="flex:1;width:auto" data-l="${k}" data-i="${i}" value="${esc(x.n)}" aria-label="${n}"><span class="pas"><button data-a="rangL" data-k="${k}" data-i="${i}" data-d="-1" aria-label="Moins">−</button><output>${x.r}</output><button data-a="rangL" data-k="${k}" data-i="${i}" data-d="1" aria-label="Plus">+</button></span></div>`).join('')}<button class="b" data-a="plusL" data-k="${k}">Ajouter</button>`;
  return `${etoile({ car: [d.vol, d.ins, d.sen], ess: d.ess, mort: d.mort, eveil: Object.values(d.dons).some(r => r > 0) })}${pas('vol', 'Volonté')}${pas('ins', 'Instinct')}${pas('sen', 'Sensibilité')}<div class="rang"><span style="width:110px">Réserve</span><span class="pas"><button data-a="car" data-k="ess" data-d="-1" aria-label="Moins">−</button><output>${d.ess}</output><button data-a="car" data-k="ess" data-d="1" aria-label="Plus">+</button></span><button class="b" data-a="remplir">Remplir à ${essence(d)}</button></div><div class="rang"><span style="width:110px">À confier</span><span class="pas"><button data-a="car" data-k="reste" data-d="-1" aria-label="Moins">−</button><output>${d.reste || 0}</output><button data-a="car" data-k="reste" data-d="1" aria-label="Plus">+</button></span><span class="petit doux">Ouvrir une chimère posée pour lui confier un point.</span></div>${liste('apt', 'Aptitudes')}${liste('tal', 'Talents')}<p style="margin:12px 0 4px"><b>Dons</b></p>${Object.entries(d.dons).filter(x => x[1]).map(([n, r]) => `<div class="rang" style="margin-bottom:6px"><span style="flex:1">${esc(n)}, rang ${r}<br><span class="petit doux">${esc(DONS[n])}</span></span><button class="b rond" data-a="don" data-n="${esc(n)}" data-d="-1" aria-label="Moins">−</button><button class="b rond" data-a="don" data-n="${esc(n)}" data-d="1" aria-label="Plus">+</button></div>`).join('') || '<p class="doux">Aucun pour l’instant.</p>'}<select data-m="plusDon" aria-label="Ajouter un Don"><option value="">Ajouter un Don…</option>${Object.keys(DONS).filter(n => !d.dons[n]).map(n => `<option>${esc(n)}</option>`).join('')}</select>
  <label class="ch" style="margin-top:12px"><span>Mort dans ce rêve, il garde</span><select data-m="mort">${[['', 'il est vivant'], ['vol', 'sa Volonté, un être humain'], ['ins', 'son Instinct, son totem'], ['sen', 'sa Sensibilité, une apparition']].map(([v, t]) => `<option value="${v}" ${d.mort === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`;
}
function tirage(d, roy) {
  const v = d.vies[roy], r = ROY[roy];
  let h = `<h2 style="margin-top:28px">Souvenirs du Royaume</h2><div class="rang">${ORDRE.map(i => `<button class="b ${i === roy ? 'sel' : ''}" data-a="roySouv" data-id="${i}">${esc(ROY[i].royaume)}, ${ROY[i].debut} à ${ROY[i].fin}</button>`).join('')}</div>`;
  if (!v) return h + `<p class="doux" style="max-width:40em">Sa Lame ouvre la première vie : dix années. Chaque Lame suivante en ajoute dix. Les trois Lames du Royaume donnent un Don, les trois clés achèvent une vie.</p><button class="b plein" data-a="debutVies">Poser sa Lame et commencer</button>`;
  const t = derouler(v, roy), plat = t.vies.flatMap((x, j) => x.c.map(c => ({ ...c, j }))), x = plat[plat.length - 1], hst = HISTOIRE[dec(x.an)], alt = v.autre[x.i], ton = ageTon(x.age), age = +d.age;
  const metier = d.metier ? (x.age < 20 ? `Il sera ${d.metier}. Glisser un outil, un geste ou un maître qui l’annonce.` : `Un geste de ${d.metier} lui vient de ces années-là, et lui servira encore à ${r.nom}.`) : x.age >= 10 ? 'Son métier n’est pas fixé : ce souvenir peut le lui donner.' : '';
  h += `<div class="souvenir"><div class="${ANIM === 'tire' ? '' : ''}">${carte(faceLame(x.n, x.env), '', { e: COULEURS.Lame, cl: ANIM === 'tire' ? 'neuve' : '' })}</div><div class="txt"><div class="hautS"><p class="date">${x.an} à ${x.an + 9}</p><p class="doux">${x.age === 0 ? 'de la naissance à 10 ans' : `de ${x.age} à ${x.age + 10} ans`}. ${esc(ton[1])}.</p></div>
   ${x.don ? `<div class="fait"><b>${esc(x.don)}.</b> ${x.i === 0 ? 'C’est sa propre Lame : il naît éveillé, et sait qu’il est un Dragon.' : 'Il s’éveille, et sait qu’il est un Dragon.'} ${esc(DONS[x.don])}</div>` : ''}${x.fin ? `<div class="fait"><b>Cette vie s’achève.</b> ${esc(x.fin[1])}</div>` : ''}
   <p><b>L’histoire</b> ${alt ? `${hst[4]}. ${esc(hst[5])}` : `${hst[0]}. ${esc(hst[1])}`}</p>${alt ? '' : `<p><b>Une image</b> ${esc(hst[2])}</p>`}<p><b>La Lame</b> ${esc(VIE[x.n][x.env ? 1 : 0])}</p><p><b>L’âge</b> ${esc(ton[2])}${age && age >= x.age && age < x.age + 10 ? ` C’est à ${age} ans que son visage s’est arrêté : il ne vieillira plus, dans aucun rêve.` : ''}</p>${metier ? `<p><b>Le métier</b> ${esc(metier)}</p>` : ''}
   <p class="q">${esc(alt ? 'Et toi, où étais-tu ?' : hst[3])}</p>
   <label class="ch"><span>Ce qu’il raconte, pour s’en souvenir</span><textarea data-n="${x.i}" data-c="note">${esc(v.note[x.i] || '')}</textarea></label>
   <div class="rang"><button class="b" data-a="autreH" data-i="${x.i}">Autre événement</button><button class="b" data-a="projSouv">À l’écran</button>${x.c0 ? '' : ''}${v.k > 1 && !v.inscrit ? '<button class="b" data-a="reprendreV">Reprendre cette Lame</button>' : ''}</div></div></div>`;
  if (!t.fini) h += `<div class="rang"><button class="b plein" data-a="tirerV">${x.fin ? 'Aucun Don : une nouvelle vie commence' : 'Tirer la Lame suivante'}</button></div><details><summary>Je tire de vraies cartes</summary><div><label class="ch"><span>La Lame sortie à la table</span><select id="vraieL">${v.c.slice(v.k).map(c => c.n).sort((a, b) => a - b).map(n => `<option value="${n}">${n} ${esc(LAMES[n].nom)}</option>`).join('')}</select></label><div class="rang"><button class="b" data-a="vraie" data-e="">À l’endroit</button><button class="b" data-a="vraie" data-e="1">À l’envers</button></div></div></details>`;
  else h += bilanVies(d, v, t, roy);
  const av = plat.slice(0, -1).reverse();
  if (av.length) { let j = -1; h += `<p class="vieT">Déjà retrouvé</p>` + av.map(c => `${c.j !== j && t.vies.length > 1 ? (j = c.j, `<p class="doux" style="margin:10px 0 4px">${['Première', 'Deuxième', 'Troisième', 'Quatrième'][c.j]} vie, à partir de ${t.vies[c.j].nais}</p>`) : ''}<div class="passe">${carte(faceLame(c.n, c.env), '', { e: COULEURS.Lame })}<p><b>${c.an}</b> ${c.don ? esc(c.don) + '. ' : ''}${c.fin ? 'Fin de cette vie. ' : ''}${esc(v.note[c.i] || VIE[c.n][c.env ? 1 : 0])}</p></div>`).join(''); }
  return h + `<div class="rang" style="margin-top:16px"><button class="b ko" data-a="effacerV">Recommencer ce tirage</button></div>`;
}
function bilanVies(d, v, t, roy) {
  if (v.inscrit) return '<div class="fait"><b>Tirage achevé.</b> Les gains sont inscrits sur sa feuille.</div>';
  return `<div class="fait"><h3>Ce qu’il rapporte</h3>${t.gains.map((g, i) => g.t === 'don' ? `<p>${esc(g.nom)}${d.dons[g.nom] ? ', un rang de plus' : ''}.</p>` : `<p>${esc(FINS[g.n][0])} : +1 en ${FINS[g.n][3]}, et ${g.n === 13 ? 'une aptitude, nouvelle ou déjà connue' : FINS[g.n][4] + ', nouveau ou déjà connu'}.</p>${g.n === 21 ? `<select data-g="${i}" aria-label="Don choisi">${[...new Set([...Object.values(ROY[roy].dons), ...Object.keys(d.dons).filter(n => d.dons[n])])].map(n => `<option>${esc(n)}</option>`).join('')}</select>` : `<input data-g="${i}" list="li${i}" placeholder="${g.n === 13 ? 'chirurgie, latin, serrurerie…' : 'grimper, flairer le mensonge…'}" aria-label="${FINS[g.n][4]}"><datalist id="li${i}">${d[g.n === 13 ? 'apt' : 'tal'].map(a => `<option value="${esc(a.n)}">`).join('')}</datalist>`}`).join('')}${t.vies.length && t.gains.length > 3 && v.c[v.k - 1] && !t.don ? '<p>Aucun Don n’était venu : il reçoit les trois, et sa dernière vie ne s’est jamais achevée.</p>' : ''}<button class="b plein" style="margin-top:12px" data-a="inscrire">Inscrire sur sa feuille</button></div>`;
}

/* --- la conduite --- */
const fiches = l => l.map(f => `<details><summary>${esc(f.t)}</summary><div class="large">${f.h}</div></details>`).join('');
VUES.conduite = () => {
  if (!E.roy || !ET()) return choixRoyaume();
  const r = R(), et = ET(), sum = et.anach.reduce((a, b) => a + b, 0), us = r.usure.filter(u => { const m = u[0].match(/\d+/g).map(Number); return sum >= m[0]; }).pop();
  return `<div class="colonnes"><section class="bloc"><h2>Le fil du rêve</h2><ol class="frise">${r.fil.rangs.map((f, i) => `<li><button class="${i === et.fil ? 'la' : i < et.fil ? 'fait' : ''}" data-a="filA" data-i="${i}"><b>${esc(f[0])}</b><span>${esc(f[1])}${f[2] ? `<small>${esc(r.fil.tetes[2])} : ${esc(f[2])}</small>` : ''}</span></button></li>`).join('')}</ol></section>
  <section class="bloc"><h2>Anachronismes</h2><p>${sum} sur 21. ${sum > 21 ? 'Le rêve est détruit, même au milieu d’une phrase.' : ''}</p><div class="jauge"><i class="${sum > 15 ? 'fin' : ''}" style="width:${Math.min(100, sum / 21 * 100)}%"></i></div>${us ? `<p class="it">${us[1]}</p>` : ''}<div class="touches">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => `<button class="b" data-a="anach" data-v="${n}">${n}</button>`).join('')}</div><p class="petit doux">Valet 1, Cavalier 2, Dame 3, Roi 5, toujours en plus.${et.anach.length ? ' Sorties : ' + et.anach.join(', ') + '.' : ''}</p>${et.anach.length ? '<button class="b" data-a="anachMoins">Retirer la dernière</button>' : ''}</section>
  <section class="bloc"><h2>Ce qui monte</h2>${r.cpt.map(c => `<p style="margin-bottom:4px">${esc(c.n)}</p><p class="pts">${Array.from({ length: c.max }, (_, i) => `<button class="${i < et.cpt[c.id] ? 'on' : ''}" data-a="cpt" data-k="${c.id}" data-i="${i + 1}" aria-label="${c.n} ${i + 1}"></button>`).join('')}</p>`).join('')}<p>Nouveaux rêves vécus dans la campagne : ${E.nouveaux}. Lames retirées : ${E.retirees.length ? E.retirees.map(n => esc(LAMES[n].nom)).join(', ') : 'aucune'}.</p><p><b>Serrure</b> ${r.serrure || 'Aucune. Une clé suffit.'}</p><p><b>Les Dons d’ici</b> ${Object.entries(r.dons).map(([n, d]) => `${esc(LAMES[n].nom)}, ${esc(d)}`).join(' ; ')}.</p></section>
  <section class="bloc"><h2>Les clés, ce rêve-ci</h2>${CLES.map(k => { const id = Object.keys(et.ch).find(i => et.ch[i].l === k && !et.ch[i].det); return `<p><b>${esc(LAMES[k].nom)}</b> ${id ? `${esc(r.chimeres[id].nom)}${et.ch[id].perdue ? ' (perdue)' : ''}. ${esc(r.chimeres[id].signes[k])}` : 'nulle part'}</p>`; }).join('')}</section>
  <section class="bloc"><h2>Le scénario</h2>${fiches(r.fiches)}</section></div>
  <div class="rang"><button class="b" data-a="finReve">Le rêve finit…</button><button class="b" data-a="changerRoy">Changer de Royaume</button><button class="b" data-a="annuler" ${PASSE.length ? '' : 'disabled'}>Annuler</button></div>`;
};
/* --- la traversée --- */
VUES.traversee = () => {
  const f = E.final;
  if (!f) return `<h2>Le Royaume du Rêve</h2><p style="max-width:40em">Il s’ouvre quand les quatre piliers sont libres (${ORDRE.filter(i => E.etats[i] && E.etats[i].libre != null).length} sur 4). Le Monde y arrive avec ${Math.min(10, E.nouveaux)} blessure${E.nouveaux > 1 ? 's' : ''}, et ${E.retirees.length} île${E.retirees.length > 1 ? 's' : ''} ${E.retirees.length > 1 ? 'sont tombées' : 'est tombée'}.</p><button class="b plein" data-a="ouvrirReve">Ouvrir le Royaume du Rêve</button>`.replace('0 île est tombée', 'aucune île n’est tombée');
  const gens = E.dragons.map(d => ({ id: d.id, nom: d.nom, pos: f.pos[d.id], camp: f.camp[d.id], photo: PHOTOS[d.id] }));
  const n = U.ile, il = n != null ? REVE.iles[n] : null;
  return `<div class="atelier"><div><div class="rang"><button class="b plein" data-a="heure">Une heure passe</button><span>Heure ${f.heure}</span><button class="b" data-a="annuler" ${PASSE.length ? '' : 'disabled'}>Annuler</button></div>
  <p style="margin:0">Blessures du Monde : ${f.bl} sur 21. ${f.bl > 21 ? 'L’enfant meurt.' : f.bl >= 20 ? 'Il ne parle plus que par la bouche des dormeurs.' : f.bl >= 14 ? 'Il ne tient plus tout seul.' : 'Il a froid.'}</p><div class="jauge"><i class="${f.bl > 14 ? 'fin' : ''}" style="width:${Math.min(100, f.bl / 21 * 100)}%"></i></div>
  <div class="rang">${[1, 2, 3, 5].map(x => `<button class="b" data-a="bless" data-d="${x}">+${x}</button>`).join('')}<button class="b" data-a="bless" data-d="-1">−1</button></div>${plateauReve(f, gens, true)}
  <div style="margin-top:22px">${gens.map(g => `<div class="rang"><span style="width:120px">${esc(g.nom || 'Sans nom')}</span><button class="b ${g.camp === 'reve' ? 'sel' : ''}" data-a="camp" data-id="${g.id}" data-c="reve">Le Rêve</button><button class="b ${g.camp === 'eveil' ? 'sel' : ''}" data-a="camp" data-id="${g.id}" data-c="eveil">L’Éveil</button><button class="b rond" data-a="pas" data-id="${g.id}" data-d="1" aria-label="Vers le Monde">↑</button><span>île ${g.pos}</span><button class="b rond" data-a="pas" data-id="${g.id}" data-d="-1" aria-label="Vers le Mat">↓</button><button class="b ${f.porteur === g.id ? 'sel' : ''}" data-a="porte" data-id="${g.id}">Porte l’enfant</button></div>`).join('')}</div>${fiches(REVE.fiches)}</div>
  <aside id="fiche" class="${n != null ? 'ouverte' : ''}">${n == null ? '<h3>Les îles</h3><p class="doux">Toucher une île pour lire ce qu’on y voit, et ce que son Dragon demande.</p>' : `<button class="b fermer" data-a="fermerIle">Fermer</button><div style="max-width:190px;margin:0 auto 14px">${carte(faceLame(n), '', { e: TEINTE[SUITE[n]] })}</div><h3>${n} ${esc(LAMES[n].nom)}${SUITE[n] ? `, ${SUITE[n] === 'toutes' ? 'toutes les couleurs' : SUITE[n]}` : ''}</h3>${f.tomb.includes(n) ? '<p>L’île est tombée. Il ne reste que des débris, et un Dragon éveillé qui vole en rond.</p>' : il ? `<p>${esc(il.vu)}</p>${il.veut ? `<p><b>Ce que son Dragon demande</b> ${esc(il.veut)}</p>` : ''}` : { 13: '<p>La Mort barre la route au Rêve. Elle tire cinq cartes, toutes couleurs permises. Si elle gagne, le champion perd deux fois son écart. Sur un 13 exact, on peut lui rendre son nom.</p>', 0: '<p>Le porteur doit toucher zéro exactement. Chaque pilier peut, une fois, ajouter ou retrancher son numéro.</p>', 21: '<p>L’île du Monde : un pommier, une chaise, un livre d’images. L’enfant attend qu’on le porte.</p>' }[n] || ''}${REVD[n] ? `<p><b>Don du Rêve</b> ${REVD[n]}. ${esc(DONS[REVD[n]])}</p>` : ''}
  <div class="rang">${E.dragons.map(d => `<button class="b" data-a="ici" data-id="${d.id}">${esc(d.nom || 'Sans nom')} arrive ici</button>`).join('')}<button class="b" data-a="mondeIci">L’enfant est ici</button></div><div class="rang"><button class="b ${f.sout.includes(n) ? 'sel' : ''}" data-a="soutenir">Soutenue</button><button class="b ${f.tomb.includes(n) ? 'sel' : ''}" data-a="tomber">Tombée</button></div>`}</aside></div>`;
};
const PDF = [['Les règles du jeu', 'ederlezi-regles-du-jeu'], ['Les pages de conduite', 'ederlezi-pages-de-conduite'], ['Eresi 1650, scénario', 'eresi-1650-scenario'], ['Eresi 1650, chimères à imprimer', 'eresi-1650-chimeres'], ['Elesi 1280, scénario', 'elesi-1280-scenario'], ['Elesi 1280, chimères à imprimer', 'elesi-1280-chimeres'], ['Résy 1900, scénario', 'resy-1900-scenario'], ['Résy 1900, chimères à imprimer', 'resy-1900-chimeres'], ['Ederlezi 1096, scénario', 'ederlezi-1096-scenario'], ['Ederlezi 1096, chimères à imprimer', 'ederlezi-1096-chimeres'], ['Le Royaume du Rêve', 'royaume-du-reve']];
VUES.livret = () => `<div style="max-width:820px"><h2>Les livrets en PDF</h2><ul class="pdf">${PDF.map(([t, f]) => `<li><a href="livrets/${f}.pdf" target="_blank" rel="noopener">${t}</a><a class="b" href="livrets/${f}.pdf" download aria-label="Télécharger ${t}">Télécharger</a></li>`).join('')}</ul><h2>Les règles</h2>${fiches(REGLES)}<h2 style="margin-top:28px">Les images</h2><p>Pour illustrer ses propres Royaumes dans la même manière : copier la consigne dans un générateur d’images, remplacer les deux passages entre crochets, et joindre à chaque demande la première image réussie.</p><pre class="consigneG">${esc(CONSIGNE)}</pre><button class="b plein" data-a="copierConsigne">Copier la consigne</button><h2 style="margin-top:28px">Jouer les Lames</h2>${LAMES.filter(l => IDX[l.n].jeu).map(l => { const x = IDX[l.n]; return `<details><summary>${l.n} ${esc(l.nom)}</summary><div><p><b>À l’endroit</b> ${esc(x.jeu[0])}</p><p><b>À l’envers</b> ${esc(x.jeu[1])}</p><p><b>Un lieu, un événement</b> ${esc(x.jeu[2])}</p><div class="large"><table><tr><th></th><th>Personnage</th><th>Lieu</th><th>Événement</th></tr><tr><td>Endroit</td>${x.e.map(y => `<td>${esc(y)}</td>`).join('')}</tr><tr><td>Envers</td>${x.v.map(y => `<td>${esc(y)}</td>`).join('')}</tr></table></div></div></details>`; }).join('')}<p class="petit doux" style="margin-top:28px">Lames : tarot de Jean-Pierre Payen, Avignon, 1713. Yale University Library, Beinecke, Cary Collection of Playing Cards, FRA166.</p></div>`;
VUES.table = () => { const pub = adresse(), D = E.direct; return `<div class="colonnes"><section class="bloc"><h2>Les téléphones</h2>${!RELAIS.possible() ? '<p>Ce navigateur ne permet pas le direct. Ouvrir la console par son adresse en https.</p>' : D.on ? `<p>Chaque joueur scanne une fois le code de son Dragon. Garder cette page ouverte pendant la partie.</p><div class="rang">${E.dragons.map(d => `<button class="b" data-a="qrDr" data-id="${d.id}">${esc(d.nom || 'Sans nom')}${VU[d.id] ? ' ✓' : ''}</button>`).join('')}</div>${pub ? `<p style="margin-top:14px"><b>Écran commun</b></p><div class="qr" data-qr="${esc(pub + '#t.' + D.t)}"></div><p class="petit doux">Une tablette au milieu de la table, par exemple. Il ne montre que la fleur.</p>` : ''}<button class="b ko" data-a="directNon">Couper le direct</button>` : `<p>Rien à installer, aucun compte. Les joueurs reçoivent leur carte, leurs souvenirs, la fleur telle qu’elle s’ouvre, et les Lames que vous leur montrez à eux seuls.</p><button class="b plein" data-a="directOui">Ouvrir le direct</button>`}${pub ? '' : '<p class="fait" style="margin-top:12px">La console est ouverte depuis un fichier : les téléphones ne peuvent pas la rejoindre. Une fois en ligne sur GitHub Pages, tout fonctionne. Sinon, indiquer ici son adresse.</p>'}<label class="ch" style="margin-top:12px"><span>Adresse publique de la console, seulement si elle diffère</span><input data-c="adresse" value="${esc(E.adresse)}" placeholder="https://…github.io/Ederlezi/"></label><p class="petit doux">Les messages partent chiffrés par trois relais publics gratuits. La clé n’est que dans les codes.</p></section>
  <section class="bloc"><h2>La campagne</h2><p>${ORDRE.map(i => { const et = E.etats[i]; return `${esc(ROY[i].nom)} : ${!et ? 'jamais ouvert' : et.libre != null ? 'libéré par ' + esc(LAMES[et.libre].nom) : 'en cours'}`; }).join('<br>')}</p><div class="rang"><button class="b" data-a="changerRoy">Changer de Royaume</button></div></section>
  <section class="bloc"><h2>Sauvegarde</h2><p>Tout est enregistré dans ce navigateur. Un fichier met la campagne à l’abri, ou la porte sur un autre appareil.</p><div class="rang"><button class="b" data-a="exporter">Sauvegarder</button><label class="b" style="display:inline-flex;align-items:center">Restaurer<input type="file" accept=".json,application/json" data-c="restaurer" hidden></label><button class="b ko" data-a="zero">Tout effacer</button></div></section></div>`; };

/* ---------- direct ---------- */
let LIEN = null, BILAN = null, ENV = {}, VU = {}, tP; const adresse = () => { let u = E.adresse.trim() || (/^https?:/.test(location.protocol) ? location.href.split('#')[0].split('?')[0].replace(/[^/]*$/, '') : ''); if (!u) return ''; if (!u.endsWith('/')) u = u.replace(/[^/]*\.html$/, ''); if (!u.endsWith('/')) u += '/'; return u + 'joueur.html'; };
const lienDr = d => adresse() && `${adresse()}#d.${E.direct.t}.${d.cle}`;
async function brancher() {
  if (!E.direct.on || !RELAIS.possible() || LIEN) return; LIEN = 1; ENV = {};
  LIEN = await RELAIS.ouvrir({ cles: E.dragons.map(d => d.cle + '.r'), etat: b => { BILAN = b; peindreDirect(); }, recu: (k, m) => recevoir(E.dragons.find(d => d.cle + '.r' === k), m) }); pousser();
}
function peindreDirect() { const e = $('#dir'); if (!E.direct.on) { e.textContent = 'hors ligne'; e.dataset.e = ''; return; } const ok = BILAN && BILAN.prets; e.textContent = ok ? `en direct, ${Object.keys(VU).length} téléphone${Object.keys(VU).length > 1 ? 's' : ''}` : 'connexion…'; e.dataset.e = ok ? 'oui' : 'non'; }
function recevoir(d, m) {
  if (!d) return; if (m.la) { const neufT = !VU[d.id]; VU[d.id] = m.la; peindreDirect(); if (neufT) { dire(`${d.nom || 'Un téléphone'} est connecté.`); if (U.volet === 'table') rendre(); } }
  if (m.rep && m.rep.id !== d.repLue && d.conf && m.rep.id === d.conf.id) { d.repLue = m.rep.id; COURRIER.push({ de: d.nom || 'Un joueur', quoi: { jouer: 'choisit de jouer la Lame.', reposer: 'repose la Lame.', oui: 'accepte l’offre du Mat.', non: 'refuse l’offre du Mat.', dit: 'répond.' }[m.rep.c] || 'répond.', texte: m.rep.x }); sauver(); rendre(); if (navigator.vibrate) navigator.vibrate(60); }
}
/* Ce que les téléphones ont le droit de savoir, et rien de plus. */
function messageTable() {
  const f = E.final, o = { reve: 0 };
  if (f && U.volet === 'traversee' || f && f.vu) { o.final = { tomb: f.tomb, sout: f.sout, monde: f.monde, gens: E.dragons.map(d => ({ nom: d.nom, pos: f.pos[d.id], camp: f.camp[d.id] })), teinte: 'reve' }; }
  if (!E.roy || !ET()) return o; const r = R(), et = ET(), mont = r.ordre.filter(i => i !== 'pilier' && et.ch[i].pose);
  o.reve = et.reves; o.roy = r.id; o.nom = mont.length || et.contact ? r.nom : ''; o.us = Math.min(4, Math.floor(et.anach.reduce((a, b) => a + b, 0) / 5));
  o.pilier = et.contact ? pub(r.chimeres.pilier) : { lame: r.pilier, pos: [0, 0, 0], id: 'pilier' };
  o.c = mont.map(i => et.ch[i].det ? { trou: 1, id: i, pos: r.chimeres[i].pos } : { ...pub(r.chimeres[i]), ...(et.ch[i].feu ? { feu: 1 } : {}) }); return o;
}
const pub = c => ({ id: c.id, type: c.type, nom: c.nom, ic: c.ic, txt: c.txt, pos: c.pos });
function messageDragon(d) {
  const roy = U.roySouv && d.vies[U.roySouv] ? U.roySouv : E.roy, v = ORDRE.filter(i => d.vies[i]).map(i => ({ i, t: derouler(d.vies[i], i), n: d.vies[i].note, cours: i === roy })).sort((a, b) => a.cours - b.cours);
  return { nom: d.nom, metier: d.metier, age: d.age, lame: d.lame, jouee: d.jouee, car: [d.vol, d.ins, d.sen], ess: d.ess, reste: d.reste || 0, mort: d.mort, apt: d.apt.filter(x => x.n), tal: d.tal.filter(x => x.n), dons: Object.entries(d.dons).filter(x => x[1]).map(([n, r]) => ({ n, r, t: DONS[n] })), vies: v.map(x => x.t.vies.map(y => y.c.map(c => ({ n: c.n, env: c.env, an: c.an, don: c.don || '', fin: !!c.fin, x: x.n[c.i] || '' })))), conf: d.conf || null };
}
const pousserBientot = () => { clearTimeout(tP); tP = setTimeout(pousser, 350); };
function pousser() {
  if (!LIEN || LIEN === 1) return; const va = (k, o) => { const s = JSON.stringify(o); if (ENV[k] !== s) { ENV[k] = s; LIEN.envoyer(k, o); } };
  va(E.direct.t, messageTable()); E.dragons.forEach(d => { va(d.cle, messageDragon(d)); va(d.cle + '.v', { photo: PHOTOS[d.id] || '' }); });
}

/* ---------- gestes ---------- */
const nv = k => (k || '') + Date.now().toString(36) + alea(999);
const cibleS = () => ET().ch[U.sel], D = () => dragon(U.dr);
const A = {
  fermerFen: () => $('#fen').close(), lu: b => { COURRIER.splice(+b.dataset.i, 1); rendre(); },
  annuler: () => { if (!PASSE.length) return; E = JSON.parse(PASSE.pop()); sauver(); rendre(); dire('Dernière action annulée.'); },
  ouvrir: b => { if (E.dragons.filter(d => d.lame != null).length < 1) return dire('Créer d’abord les Dragons et choisir leurs Lames : elles ne doivent pas être distribuées.'); ouvrirRoyaume(b.dataset.id); },
  changerRoy: () => { maj(e => { e.roy = null; }); U.volet = 'fleur'; U.sel = null; EX = null; rendre(); scrollTo(0, 0); },
  voir: b => { const id = b.dataset.id; if (U.sel !== id) { EX = null; U.dos = id === 'pilier' && !ET().contact; } U.sel = id; rendre(); }, fermer: () => { U.sel = null; EX = null; rendre(); },
  tourner: () => { U.dos = !U.dos; $('#fiche .carte').classList.toggle('tournee', U.dos); }, tournerDr: () => { U.dosDr = !U.dosDr; $('.dragon>.vis .carte').classList.toggle('tournee', U.dosDr); },
  envers: () => { U.envers = !U.envers; $$('.fleur .pose').forEach(p => p.querySelector('.carte').classList.toggle('tournee', p.dataset.id === 'pilier' ? U.envers || !ET().contact : U.envers)); setTimeout(rendre, 720); },
  gros: () => { U.gros = !U.gros; rendre(); const t = $('.toile'); if (U.gros) t.scrollLeft = (t.scrollWidth - t.clientWidth) / 2; },
  fil: b => { maj(e => { e.etats[e.roy].fil += +b.dataset.d; }); suivreM(); }, filA: b => { maj(e => { e.etats[e.roy].fil = +b.dataset.i; }); suivreM(); }, ambiance: () => { jouer(ambianceDuMoment()); rendre(); },
  projCh: () => { const c = R().chimeres[U.sel]; U.sel === 'pilier' && !ET().contact ? voir('lame', { n: R().pilier, env: false }) : voir('table', pub(c)); dire('Sur l’écran des joueurs.'); }, projDr: () => { voir('dragons'); dire('Les Dragons sont à l’écran.'); }, projSouv: () => { montrerSouv(true); dire('Ce souvenir est à l’écran.'); },
  contact: () => { U.dos = ET().contact; $('#fiche .carte').classList.toggle('tournee', U.dos); setTimeout(() => maj(e => { const t = e.etats[e.roy]; t.contact = !t.contact; }), 650); setTimeout(() => montrerE('table', ET().contact ? pub(R().chimeres.pilier) : null), 700); }, libre: b => maj(e => { const t = e.etats[e.roy], n = +b.dataset.n; t.libre = t.libre === n ? null : n; if (t.libre != null) { t.contact = true; t.anach = []; } }),
  poser: () => { maj(e => { const s = e.etats[e.roy].ch[U.sel]; s.pose = !s.pose; }); montrerE('table', cibleS().pose ? pub(R().chimeres[U.sel]) : null); }, sens: () => maj(e => { const s = e.etats[e.roy].ch[U.sel]; s.env = !s.env; }),
  montrer: () => { const d = dragon($('#quiV').value), s = cibleS(), c = R().chimeres[U.sel], k = { Personnage: 0, Lieu: 1, 'Événement': 2 }[c.type]; maj(e => { const x = e.etats[e.roy].ch[U.sel]; x.connu = x.montree = true; x.pose = true; const q = e.dragons.find(y => y.id === d.id); q.conf = { id: nv(), t: 'lame', n: s.l, env: s.env, sur: c.nom, e: IDX[s.l].e[k], v: IDX[s.l].v[k] }; }); dire(E.direct.on ? `${d.nom || 'Ce joueur'} la voit sur son téléphone.` : 'Le direct est coupé : lui montrer la vraie carte.'); },
  jouee: () => { const s = cibleS(), n = s.l, c = R().chimeres[U.sel]; maj(e => { const x = e.etats[e.roy].ch[U.sel]; x.connu = true; x.pose = true; x.montree = false; if (CLES.includes(n)) x.perdue = true; else { x.det = true; if (!e.retirees.includes(n)) e.retirees.push(n); } e.dragons.forEach(d => { if (d.conf && d.conf.n === n && d.conf.t === 'lame') d.conf = null; }); }); EX = null; U.dos = false; rendre(); montrerE('lame', { n, env: s.env }); dire(CLES.includes(n) ? 'Clé jouée. Loin du pilier, elle est perdue jusqu’au rêve suivant.' : `${c.nom} n’a jamais existé. Seuls les Questeurs s’en souviennent.`); },
  reposee: () => maj(e => { const x = e.etats[e.roy].ch[U.sel], n = x.l; x.connu = true; x.montree = false; e.dragons.forEach(d => { if (d.conf && d.conf.n === n && d.conf.t === 'lame') d.conf = null; }); }),
  chasser: () => maj(e => { const x = e.etats[e.roy].ch[U.sel]; x.chasse = x.perdue = x.connu = true; e.etats[e.roy].anach = []; }),
  monde: () => { const o = U.sel === 'monde'; U.sel = o ? null : 'monde'; EX = null; rendre(); if (!o) $('#fiche').scrollIntoView({ block: 'nearest' }); },
  palier: b => { const p = PALIERS[+b.dataset.i]; EX = { id: 'monde', h: [], autre: false, cible: p[0] + alea(p[1] - p[0] + 1) }; rendre(); $('.tirage').scrollIntoView({ block: 'end', behavior: 'smooth' }); },
  redresser: () => { const d = dragon($('#quiR').value), j = d.jouee; EX.fait = true; maj(() => { dragon(d.id).jouee = false; }); dire(j ? `La Lame de ${d.nom || 'ce joueur'} est redressée. Elle peut resservir.` : `${d.nom || 'Ce joueur'} peut jouer sa Lame maintenant, sans la retourner.`); },
  confier: () => { const i = $('#quiF').value, c = R().chimeres[U.sel]; maj(e => { const d = e.dragons.find(x => x.id === i); d.reste--; e.etats[e.roy].ch[U.sel].feu = { de: d.nom }; }); dire(`Un point brille sur ${c.nom}.`); },
  feuUse: () => maj(e => { const f = e.etats[e.roy].ch[U.sel].feu; f.usa = !f.usa; }),
  exploit: () => { EX = EX ? null : { id: U.sel, h: [], autre: false }; rendre(); if (EX) $('.tirage').scrollIntoView({ block: 'end', behavior: 'smooth' }); }, coul: b => { EX.autre = !!b.dataset.o; rendre(); },
  carteEx: b => { const v = +b.dataset.v; EX.h.push({ v, a: EX.autre }); if (EX.autre) maj(e => e.etats[e.roy].anach.push(Math.abs(v))); if (EX.h.reduce((a, x) => a + x.v, 0) === (EX.cible || (cibleS() || {}).l) && !EX.cible) { cibleS().connu = true; sauver(); } EX.autre = false; rendre(); alerteAnach(); },
  reprendreEx: () => { const x = EX.h.pop(); if (x.a) maj(e => e.etats[e.roy].anach.pop()); rendre(); }, viderEx: () => { EX.h = []; EX.fait = false; rendre(); },
  anach: b => { maj(e => e.etats[e.roy].anach.push(+b.dataset.v)); alerteAnach(); }, anachMoins: () => maj(e => e.etats[e.roy].anach.pop()),
  cpt: b => maj(e => { const c = e.etats[e.roy].cpt, i = +b.dataset.i; c[b.dataset.k] = c[b.dataset.k] === i ? i - 1 : i; }),
  copierConsigne: async () => { try { await navigator.clipboard.writeText(CONSIGNE); dire('Consigne copiée.'); } catch (e) { const r = document.createRange(); r.selectNodeContents($('.consigneG')); const g = getSelection(); g.removeAllRanges(); g.addRange(r); dire('Consigne sélectionnée : il reste à la copier.'); } },
  finReve: () => { const d = fen(`<h2>Les cloches</h2><p>Le pilier n’est pas sorti de sa boucle, ou le rêve s’est déchiré. Les Lames sont ramassées et redistribuées. La fleur reste, les trous aussi. Les réserves d’Essence se remplissent, les morts reviennent, les anachronismes s’effacent.</p><p class="doux">Le Monde en gardera une blessure. Vous tenez ce compte sans le dire (${E.nouveaux} jusqu’ici).</p><div class="rang"><button class="b plein" data-a="cloches">Sonner les cloches</button></div>`); }, cloches: nouveauReve,
  // Dragons
  creerDr: () => { const id = nv('d'); maj(e => e.dragons.push({ id, cle: RELAIS.cle(), nom: '', metier: '', age: '', lame: null, vol: 2, ins: 2, sen: 1, ess: 5, apt: [], tal: [], dons: {}, vies: {}, jouee: false, mort: '', conf: null })); U.dr = id; U.dosDr = false; if (LIEN && LIEN !== 1) LIEN.suivre([dragon(id).cle + '.r']); rendre(); const i = $('[data-c=nom]'); if (i) i.focus(); },
  choisirDr: b => { U.dr = b.dataset.id; U.dosDr = false; rendre(); }, oterDr: () => confirmer(`Supprimer ${esc(D().nom || 'ce Dragon')}, sa feuille et ses souvenirs ?`, 'Supprimer', () => { const id = U.dr; maj(e => { e.dragons = e.dragons.filter(d => d.id !== id); }); U.dr = null; rendre(); }),
  lameDr: b => prendreLame(+b.dataset.n), lameHasard: () => { const p = E.dragons.filter(d => d.id !== U.dr).map(d => d.lame); prendreLame(melanger(CHOIX.filter(n => !p.includes(n)))[0]); },
  sansPhoto: () => { delete PHOTOS[U.dr]; ecrire('ederlezi-photos', PHOTOS); sauver(); rendre(); }, lameJouee: () => maj(() => { D().jouee = !D().jouee; }),
  car: b => { const x = D(), k = b.dataset.k, p = +b.dataset.d; if (p > 0 && k === 'ess' && x.ess >= 9) return dire('Neuf points au plus.'); if (p > 0 && k.length === 3 && k !== 'ess' && x[k] >= 3) dire('Trois au plus : ce point est à confier à une chimère.'); maj(() => { const d = D(); if (p > 0 && ['vol', 'ins', 'sen'].includes(k)) gagner(d, k); else d[k] = Math.max(0, (d[k] || 0) + p); }); }, remplir: () => maj(() => { D().ess = essence(D()); }),
  plusL: b => maj(() => D()[b.dataset.k].push({ n: '', r: 1 })), rangL: b => maj(() => { const l = D()[b.dataset.k], i = +b.dataset.i; l[i].r = Math.min(3, l[i].r + +b.dataset.d); if (l[i].r < 1) l.splice(i, 1); }), don: b => maj(() => { const d = D(), n = b.dataset.n; d.dons[n] = Math.max(0, Math.min(3, d.dons[n] + +b.dataset.d)); }),
  roySouv: b => { U.roySouv = b.dataset.id; sauver(); rendre(); },
  debutVies: () => { const roy = U.roySouv || E.roy || 'eresi'; U.roySouv = roy; ANIM = 'tire'; maj(() => { const d = D(); d.vies[roy] = preparerTirage(d, roy); d.vies[roy].k = 1; }); allerSouvenir(); },
  tirerV: () => { ANIM = 'tire'; maj(() => { V().k++; }); allerSouvenir(); }, reprendreV: () => maj(() => { V().k--; }),
  vraie: b => { const n = +$('#vraieL').value; ANIM = 'tire'; maj(() => { const v = V(), i = v.c.findIndex((c, j) => j >= v.k && c.n === n), c = v.c.splice(i, 1)[0]; c.env = !!b.dataset.e; v.c.splice(v.k, 0, c); v.k++; }); allerSouvenir(); },
  autreH: b => maj(() => { const a = V().autre, i = b.dataset.i; a[i] = !a[i]; }), effacerV: () => confirmer('Effacer ce tirage et ce qui a été noté ? Les gains déjà inscrits restent sur la feuille.', 'Effacer', () => maj(() => { delete D().vies[U.roySouv || E.roy || 'eresi']; })),
  inscrire: () => { const roy = U.roySouv || E.roy, ch = Object.fromEntries($$('[data-g]').map(i => [i.dataset.g, i.value.trim()])); maj(() => { const d = D(), v = V(), t = derouler(v, roy), don = n => { d.dons[n] = Math.min(3, (d.dons[n] || 0) + 1); }; t.gains.forEach((g, i) => { if (g.t === 'don') don(g.nom); else { gagner(d, FINS[g.n][2]); if (g.n === 21) don(ch[i]); else if (ch[i]) { const l = d[g.n === 13 ? 'apt' : 'tal'], o = l.find(x => x.n.toLowerCase() === ch[i].toLowerCase()); if (o) o.r = Math.min(3, o.r + 1); else l.push({ n: ch[i], r: 1 }); } } }); d.ess = essence(d); v.inscrit = true; }); dire(D().reste ? `Inscrit. ${D().reste} point${D().reste > 1 ? 's' : ''} à confier aux chimères.` : 'Inscrit sur sa feuille.'); },
  qrDr: b => { const d = dragon(b.dataset.id || U.dr); if (!E.direct.on) return ouvrirDirect(() => A.qrDr(b)); const u = lienDr(d); if (!u) { U.volet = 'table'; return rendre(); } fen(`<h2>${esc(d.nom || 'Ce Dragon')}</h2><p>Pour son seul joueur. Un scan suffit pour toute la campagne.</p><div class="qr" id="leqr"></div><div class="rang"><button class="b" id="cop">Copier le lien</button></div>`); qr($('#leqr'), u); $('#cop').onclick = () => navigator.clipboard.writeText(u).then(() => dire('Lien copié.'), () => dire(u)); },
  parler: () => { const d = D(); if (!E.direct.on) return ouvrirDirect(() => A.parler()); const f = fen(`<h2>À l’oreille de ${esc(d.nom || 'ce joueur')}</h2><textarea id="mot">Ne cherchez plus ici. Éloignez les autres, et je répondrai à une question.</textarea><div class="rang" style="margin-top:12px"><button class="b plein" id="env1">Envoyer</button><button class="b" id="env2">L’offre du Mat</button></div><p class="petit doux">Il lit seul, et peut répondre. L’offre ajoute deux boutons : accepter, refuser.</p>`);
    const go = (t, x) => { f.close(); maj(() => { D().conf = { id: nv(), t, x }; }); dire('Il le lit en ce moment.'); }; $('#env1').onclick = () => go('mot', $('#mot').value.trim()); $('#env2').onclick = () => go('offre', 'Ne dites rien aux autres, et laissez ce rêve aller à son terme. En échange, posez-moi une question. Je dis toujours la vérité.'); },
  // traversée
  ouvrirReve: () => maj(e => { e.final = { bl: Math.min(10, e.nouveaux), tomb: e.retirees.filter(n => !CLES.includes(n)), sout: [], monde: 21, porteur: null, heure: 0, vu: true, pos: Object.fromEntries(e.dragons.map(d => [d.id, d.lame ?? 10])), camp: Object.fromEntries(e.dragons.map(d => [d.id, 'reve'])) }; }),
  heure: () => maj(e => { e.final.heure++; e.final.bl++; }), bless: b => maj(e => { e.final.bl = Math.max(0, e.final.bl + +b.dataset.d); }), camp: b => maj(e => { e.final.camp[b.dataset.id] = b.dataset.c; if (b.dataset.c === 'eveil' && e.final.porteur === b.dataset.id) e.final.porteur = null; }),
  pas: b => maj(e => { const f = e.final, i = b.dataset.id; f.pos[i] = Math.max(0, Math.min(21, f.pos[i] + +b.dataset.d)); if (f.porteur === i) f.monde = f.pos[i]; }), porte: b => maj(e => { const f = e.final, i = b.dataset.id; f.porteur = f.porteur === i ? null : i; if (f.porteur) f.monde = f.pos[i]; }),
  ici: b => maj(e => { e.final.pos[b.dataset.id] = U.ile; if (e.final.porteur === b.dataset.id) e.final.monde = U.ile; }), mondeIci: () => maj(e => { e.final.monde = U.ile; }), soutenir: () => bascule('sout'), tomber: () => bascule('tomb'), fermerIle: () => { U.ile = null; rendre(); },
  // table
  directOui: () => ouvrirDirect(), directNon: () => { const l = LIEN; LIEN = null; BILAN = null; VU = {}; maj(e => { e.direct.on = false; }, false); if (l && l !== 1) Promise.all([E.direct.t, ...E.dragons.flatMap(d => [d.cle, d.cle + '.v'])].map(k => l.effacer(k))).finally(() => setTimeout(() => l.fermer(), 1200)); },
  exporter: () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ ederlezi: 1, E, PHOTOS })], { type: 'application/json' })); a.download = `Ederlezi ${new Date().toISOString().slice(0, 10)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); },
  zero: () => confirmer('Effacer la campagne de ce navigateur ? Sauvegarder d’abord si elle doit resservir.', 'Tout effacer', () => { if (E.direct.on) A.directNon(); E = neuf(); PHOTOS = {}; PASSE = []; U.dr = U.sel = U.ile = null; U.volet = 'souvenirs'; ecrire('ederlezi-photos', {}); sauver(); rendre(); })
};
const V = () => D().vies[U.roySouv || E.roy || 'eresi'];
const bascule = k => maj(e => { const l = e.final[k], i = l.indexOf(U.ile); i < 0 ? l.push(U.ile) : l.splice(i, 1); });
/* Un souvenir à l’écran : le nom, l’année, la Lame et ce que le joueur a raconté. */
const montrerSouv = force => { const d = D(), roy = U.roySouv || E.roy || 'eresi', v = d.vies[roy], l = derouler(v, roy).vies.flatMap(x => x.c), x = l[l.length - 1], m = { nom: d.nom, n: x.n, env: x.env, an: x.an, dit: v.note[x.i] || '' }; force ? voir('souvenir', m) : montrerE('souvenir', m); };
const allerSouvenir = () => { montrerSouv(); const s = $('.souvenir'); if (s) s.scrollIntoView({ block: 'start', behavior: 'smooth' }); };
function prendreLame(n) { maj(() => { D().lame = n; }); if (E.roy && ET() && Object.values(ET().ch).some(s => s.l === n && !s.det)) dire('Cette Lame est déjà sous une chimère. Faire un nouveau rêve, ou la corriger à la main.'); }
function alerteAnach() { if (ET().anach.reduce((a, b) => a + b, 0) > 21) { A.finReve(); $('#fen h2').textContent = 'Le rêve se déchire'; } }
function ouvrirDirect(suite) { maj(e => { e.direct.on = true; e.direct.t = e.direct.t || RELAIS.cle(); }, false); brancher().then(() => suite && suite()); }

document.addEventListener('click', ev => { const v = ev.target.closest('[data-va]'); if (v) { U.volet = v.dataset.va; U.sel = null; EX = null; sauver(); rendre(); scrollTo(0, 0); return; } const i = ev.target.closest('[data-ile]'); if (i) { U.ile = +i.dataset.ile; return rendre(); } const b = ev.target.closest('[data-a]'); if (b && !b.disabled && A[b.dataset.a]) A[b.dataset.a](b); });
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && U.sel && !$('#fen').open) A.fermer(); if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches('[role=button]')) { ev.preventDefault(); ev.target.click(); } });
/* saisie : on enregistre à chaque frappe, on ne redessine qu’à la fin, pour ne pas perdre le curseur */
document.addEventListener('input', ev => { const t = ev.target, c = t.dataset.c; if (c === 'nom' || c === 'metier' || c === 'age') { D()[c] = c === 'age' ? t.value.replace(/\D/g, '').slice(0, 3) : t.value; sauver(); const f = $('.dragon>.vis .face.avant'); if (f) f.innerHTML = fr(faceDragon(avecPhoto(D()))); const g = $(`.galerie [data-id="${U.dr}"] .face.avant`); if (g) g.innerHTML = fr(faceDragon(avecPhoto(D()))); } else if (c === 'note') { V().note[t.dataset.n] = t.value; sauver(); } else if (t.dataset.l) { D()[t.dataset.l][+t.dataset.i].n = t.value; sauver(); } else if (c === 'adresse') { E.adresse = t.value; sauver(); } });
document.addEventListener('change', ev => { const t = ev.target, c = t.dataset.c, m = t.dataset.m;
  if (c === 'photo' && t.files[0]) return reduire(t.files[0]).then(u => { PHOTOS[U.dr] = u; if (!ecrire('ederlezi-photos', PHOTOS)) dire('Plus de place dans ce navigateur pour les images.'); sauver(); rendre(); }, () => dire('Image illisible. Essayer en JPEG ou en PNG.'));
  if (c === 'restaurer' && t.files[0]) return t.files[0].text().then(x => { const o = JSON.parse(x); if (!o.ederlezi || !o.E) throw 0; if (LIEN && LIEN !== 1) LIEN.fermer(); LIEN = null; E = Object.assign(neuf(), o.E); plafonner(E); PHOTOS = o.PHOTOS || {}; PASSE = []; U.dr = null; ecrire('ederlezi-photos', PHOTOS); sauver(); rendre(); brancher(); dire('Campagne restaurée.'); }).catch(() => dire('Ce fichier n’est pas une sauvegarde d’Ederlezi.'));
  if (c === 'adresse') return setTimeout(rendre, 0);
  if (m === 'lameSous') return maj(e => { const et = e.etats[e.roy], s = et.ch[U.sel], n = t.value === '' ? null : +t.value, autre = Object.values(et.ch).find(x => x !== s && !x.det && x.l === n); if (autre && n != null) autre.l = s.l; s.l = n; });
  if (m === 'plusDon' && t.value) return maj(() => { D().dons[t.value] = 1; }); if (m === 'mort') return maj(() => { D().mort = t.value; });
});
async function reduire(f) { const u = URL.createObjectURL(f); try { const im = new Image(); await new Promise((o, n) => { im.onload = o; im.onerror = n; im.src = u; }); const L = 420, H = 500, k = Math.max(L / im.naturalWidth, H / im.naturalHeight), c = document.createElement('canvas'); c.width = L; c.height = H; const w = im.naturalWidth * k, h = im.naturalHeight * k; c.getContext('2d').drawImage(im, (L - w) / 2, Math.min(0, (H - h) * .3), w, h); return c.toDataURL('image/jpeg', .76); } finally { URL.revokeObjectURL(u); } }
if (!lire('ederlezi-conteur', 0) && !E.dragons.length) {
  $('.tete').hidden = true; teinter(); $('#vue').innerHTML = fr(`<div style="max-width:420px;margin:8dvh auto 0;text-align:center"><div style="width:170px;margin:0 auto 26px">${carte(faceDos(), '', { e: COULEURS.Dragon })}</div><h1>Ederlezi</h1><p class="it">Un hommage à Chimères</p><p>Cette console dévoile toute la campagne. Un joueur n’y entre pas : il scanne le code que lui montre le conteur.</p><div class="rang" style="justify-content:center"><button class="b plein" id="cont">Je suis le conteur</button><a class="b" style="text-decoration:none;display:inline-flex;align-items:center" href="joueur.html">Je suis joueur</a></div></div>`);
  $('#cont').onclick = () => { ecrire('ederlezi-conteur', 1); $('.tete').hidden = false; rendre(); brancher(); };
} else { rendre(); brancher(); }
/* ponts vers la régie, chargée ensuite */
function montrerE(m, v) { if (typeof suivreE === 'function') suivreE(m, v); }
