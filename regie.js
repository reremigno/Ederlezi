/* Ederlezi · l’écran projeté (volet Table) et le ménestrel (la musique, en fenêtre). Rien ici ne part sur les téléphones. */
'use strict';
const P = Object.assign({ mode: 'titre', vue: null, suit: true, auto: false, vol: .6 }, lire('ederlezi-regie', {})); let IMAGE = null, ECRAN = null, SON = null, CHANT = null, FICHIER = null, tChant;
const garderR = () => ecrire('ederlezi-regie', { mode: P.mode === 'image' ? 'table' : P.mode, vue: P.vue, suit: P.suit, auto: P.auto, vol: P.vol });
/* ---------- écran ---------- */
const canalE = 'BroadcastChannel' in window ? new BroadcastChannel('ederlezi-ecran') : null;
const projeter = () => { const m = { mode: P.mode, vue: P.vue, roy: E.final && !E.roy ? 'reve' : E.roy, t: messageTable(), dragons: P.mode === 'dragons' ? E.dragons.map(d => ({ nom: d.nom, metier: d.metier, age: d.age, lame: d.lame, photo: PHOTOS[d.id] || '' })) : null, image: P.mode === 'image' ? IMAGE : null }, d = { ederlezi: 'ecran', m }; if (ECRAN && !ECRAN.closed) try { ECRAN.postMessage(d, '*'); } catch (e) {} if (canalE) canalE.postMessage(d); };
const surPret = e => { if (e.data && e.data.ederlezi === 'pret') { if (e.source) ECRAN = e.source; projeter(); } }; addEventListener('message', surPret); if (canalE) canalE.onmessage = surPret;
function voir(mode, vue) { P.mode = mode; P.vue = vue || null; garderR(); projeter(); peindreR(); }
/* L’écran suit la partie, si on le souhaite : jamais rien que les joueurs n’aient déjà le droit de voir. */
const suivreE = (mode, vue) => { if (P.suit && P.mode !== 'noir') voir(mode, vue); };
/* ---------- musique ---------- */
const fondu = (a, cible, ms, fin) => { clearInterval(a.f); const d = a.volume, t0 = Date.now(); a.f = setInterval(() => { const k = Math.min(1, (Date.now() - t0) / ms); a.volume = Math.max(0, Math.min(1, d + (cible - d) * k)); if (k === 1) { clearInterval(a.f); fin && fin(); } }, 60); };
function jouer(n) {
  if (SON && SON.n === n && !SON.a.paused) return arreter(); couperChant(1200); const vieux = SON; SON = null; if (vieux) fondu(vieux.a, 0, 2500, () => { vieux.a.pause(); vieux.a.src = ''; });
  const a = new Audio(`musique/${n}.m4a`); a.loop = true; a.volume = 0; SON = { n, a }; a.play().then(() => fondu(a, P.vol, 3000), e => { if (SON && SON.a === a) SON = null; if (e.name !== 'AbortError') dire(e.name === 'NotAllowedError' ? 'Toucher d’abord la page, puis relancer la musique.' : 'Cette ambiance est introuvable.'); peindreR(); }); peindreR();
}
function arreter(ms = 2000) { if (SON) { const s = SON; SON = null; fondu(s.a, 0, ms, () => s.a.pause()); } peindreR(); }
const volume = v => { P.vol = v; garderR(); if (SON) { clearInterval(SON.a.f); SON.a.volume = v; } if (CHANT) CHANT.vol(v); };
const ambianceDuMoment = () => E.roy && ET() ? FIL_SONORE[E.roy][ET().fil] : null;
const suivreM = () => { const n = ambianceDuMoment(); if (P.auto && n && (!SON || SON.n !== n) && !CHANT) jouer(n); };
/* Le générique : le fichier du conteur s’il en a chargé un, sinon le lecteur de YouTube. */
const base = () => new Promise((o, n) => { const r = indexedDB.open('ederlezi', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => o(r.result); r.onerror = n; });
const fichier = async (mode, v) => { const b = await base(); return new Promise((o, n) => { const t = b.transaction('f', mode === 'lire' ? 'readonly' : 'readwrite').objectStore('f'), r = mode === 'lire' ? t.get('generique') : mode === 'oter' ? t.delete('generique') : t.put(v, 'generique'); r.onsuccess = () => o(r.result); r.onerror = n; }); };
fichier('lire').then(f => { FICHIER = f || null; peindreR(); }, () => {});
function chanter(duree) {
  arreter(800); couperChant(0); clearTimeout(tChant);
  if (FICHIER) { const u = URL.createObjectURL(FICHIER), a = new Audio(u); a.volume = 0; CHANT = { vol: v => { clearInterval(a.f); a.volume = v; }, fin: ms => fondu(a, 0, ms, () => { a.pause(); URL.revokeObjectURL(u); }) }; a.play().then(() => fondu(a, P.vol, 900), () => { CHANT = null; peindreR(); }); a.onended = () => { CHANT = null; peindreR(); }; }
  else { const b = $('#yt'); b.hidden = false; b.innerHTML = `<div class="poignee"><span>Le générique</span><button class="b petitB" id="ytX" aria-label="Couper le générique">Couper</button></div><iframe title="Ederlezi, YouTube" allow="autoplay; encrypted-media" referrerpolicy="strict-origin-when-cross-origin" src="https://www.youtube-nocookie.com/embed/${GENERIQUE}?autoplay=1&enablejsapi=1&rel=0&playsinline=1${/^http/.test(location.protocol) ? '&origin=' + encodeURIComponent(location.origin) : ''}"></iframe>`; $('#ytX').onclick = () => couperChant(900); replacer(b); const f = $('iframe', b), cmd = (c, ...a) => f.contentWindow && f.contentWindow.postMessage(JSON.stringify({ event: 'command', func: c, args: a }), '*'); f.onload = () => { f.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 1 }), '*'); setTimeout(() => cmd('setVolume', Math.round(P.vol * 100)), 800); };
    CHANT = { vol: v => cmd('setVolume', Math.round(v * 100)), fin: ms => { let k = 10; const t = setInterval(() => { cmd('setVolume', Math.round(P.vol * 10 * --k)); if (k <= 0) { clearInterval(t); b.innerHTML = ''; b.hidden = true; } }, Math.max(20, ms / 10)); } }; }
  if (duree) tChant = setTimeout(() => couperChant(3500), duree); peindreR();
}
function couperChant(ms = 3000) { clearTimeout(tChant); if (CHANT) { const c = CHANT; CHANT = null; c.fin(ms); } peindreR(); }
addEventListener('message', e => { if (!/youtube/.test(e.origin)) return; try { const d = JSON.parse(e.data); if (d.event === 'onError') { couperChant(0); dire('YouTube refuse de jouer ce morceau ici. Charger votre fichier chez le ménestrel.'); } else if (d.event === 'infoDelivery' && d.info && d.info.playerState === 0) couperChant(0); } catch (x) {} });
/* ---------- panneau ---------- */
/* Volet Table : l’écran des joueurs, et la lumière de la console. */
function ecranT() {
  const bt = (m, t) => `<button class="b ${P.mode === m ? 'sel' : ''}" data-e="${m}">${t}</button>`;
  return fr(`<h2>L’écran des joueurs</h2><p>Une seconde fenêtre, à glisser sur le vidéoprojecteur. Double-cliquer dedans pour le plein écran.</p><div class="rang"><button class="b plein" data-r="ouvrir">${ECRAN && !ECRAN.closed ? 'Écran ouvert' : 'Ouvrir l’écran'}</button><label class="coche"><input type="checkbox" data-r="suit" ${P.suit ? 'checked' : ''}> Il suit la partie</label></div>
  <p class="petit doux" style="margin-bottom:6px">Ou choisir ce qu’il montre :</p><div class="rang">${bt('titre', 'Titre')}${bt('table', 'Le Royaume')}${bt('dragons', 'Les Dragons')}${bt('noir', 'Noir')}<label class="b ${P.mode === 'image' ? 'sel' : ''}" style="display:inline-flex;align-items:center">Une image<input type="file" accept="image/*" data-r="image" hidden></label></div>${P.vue && P.vue.nom ? `<p class="petit">En vue : ${esc(P.vue.nom)}. <button class="lien" data-e="${P.mode === 'chimere' ? 'table' : P.mode}">Retirer</button></p>` : ''}`);
}
const lumT = () => { const b = document.body.classList.contains('bougie'); return fr(`<h2>La lumière</h2><div class="rang"><button class="b ${b ? '' : 'sel'}" data-r="jour">En plein jour</button><button class="b ${b ? 'sel' : ''}" data-r="bougie">À la bougie</button></div><p class="petit doux">Pour cette console seulement.</p>`); };
function peindreR() {
  const b = $('#regieB'); if (b) { b.innerHTML = (SON || CHANT ? '<span>♪ </span>' : '') + 'Ménestrel'; b.classList.toggle('chante', !!(SON || CHANT)); b.setAttribute('aria-expanded', $('#regie').open); }
  const q = $('#ecranT'); if (q) q.innerHTML = ecranT(); const l = $('#lumT'); if (l) l.innerHTML = lumT();
  const p = $('#regie'); if (!p || !p.open) return; const y = p.scrollTop, n = ambianceDuMoment(), am = k => `<button class="ambi ${SON && SON.n === +k ? 'la' : ''}" data-m="${k}"><b>${SON && SON.n === +k ? 'Arrêter' : 'Jouer'}</b><span>${USAGES[k]}<small>${AMBIANCES[k]}</small></span></button>`;
  const ordre = E.roy ? [...new Set(FIL_SONORE[E.roy])] : [], reste = Object.keys(AMBIANCES).map(Number).filter(k => !ordre.includes(k)).sort((a, c) => USAGES[a].localeCompare(USAGES[c], 'fr')), ouvert = $('details', p) && $('details', p).open;
  p.innerHTML = fr(`<div class="poignee" style="margin-bottom:10px"><h2 style="margin:0">Le ménestrel</h2><button class="b" data-r="fermer">Fermer</button></div>
  <label class="ch"><span>Volume</span><input type="range" min="0" max="1" step=".02" value="${P.vol}" data-r="vol"></label>
  <h3>Les ambiances</h3>${n ? `<p class="petit doux">Pour ce moment du rêve :</p>${am(n)}` : '<p class="petit doux">Ouvrir un Royaume pour qu’il propose l’ambiance de chaque moment.</p>'}<div class="rang"><label class="coche"><input type="checkbox" data-r="auto" ${P.auto ? 'checked' : ''}> La musique suit le fil du rêve</label></div><details ${ouvert ? 'open' : ''}><summary>Toutes les ambiances</summary><div>${[...ordre.filter(k => k !== n), ...reste].map(am).join('')}</div></details>
  <h3 style="margin-top:22px">Le générique</h3><div class="rang"><button class="b ${CHANT ? 'sel' : 'plein'}" data-r="chant">${CHANT ? 'Couper en douceur' : 'Lancer Ederlezi'}</button><label class="b" style="display:inline-flex;align-items:center">${FICHIER ? 'Changer de fichier' : 'Charger mon fichier'}<input type="file" accept="audio/*" data-r="fichier" hidden></label>${FICHIER ? '<button class="b" data-r="oter">Retirer</button>' : ''}</div><p class="petit doux">${FICHIER ? `Votre fichier, gardé dans ce navigateur seulement : ${esc(FICHIER.name || 'Ederlezi')}.` : 'Joué par YouTube, dans une petite fenêtre à déplacer par son bandeau. Votre propre fichier évite la publicité et se passe d’internet.'} Aux cloches, seules les premières notes passent.</p>
  <p class="petit doux" style="margin-top:14px">Ambiances de <a href="https://tabletopaudio.com/" target="_blank" rel="noopener">Tabletop Audio</a>, licence <a href="https://creativecommons.org/licenses/by-nc-nd/4.0/deed.fr" target="_blank" rel="noopener">CC BY-NC-ND 4.0</a>, sans modification autre que le format.</p>`); p.scrollTop = y;
}
const basculerM = () => { const p = $('#regie'); if (p.open) p.close(); else { p.show(); peindreR(); replacer(p); } peindreR(); };
/* Échap : la fenêtre du ménestrel d’abord, puis celle du générique. */
function fermerPopup() { const p = $('#regie'); if (p.open) { p.close(); peindreR(); return true; } if (!U.sel && U.ile == null && !$('#yt').hidden && CHANT) { couperChant(900); return true; } return false; }
document.addEventListener('click', e => {
  if (e.target.closest('#regieB')) return basculerM(); const z = e.target.closest('.coul'); if (!z) return;
  const m = e.target.closest('[data-m]'), x = e.target.closest('[data-e]'), r = e.target.closest('button[data-r]'); if (m) return jouer(+m.dataset.m); if (x) return voir(x.dataset.e); if (!r) return; const k = r.dataset.r;
  if (k === 'jour' || k === 'bougie') { document.body.classList.toggle('bougie', k === 'bougie'); ecrire('ederlezi-lumiere', k); rendre(); return; }
  if (k === 'fermer') { $('#regie').close(); peindreR(); } if (k === 'ouvrir') { ECRAN = window.open('ecran.html', 'ederlezi-ecran', 'width=1280,height=720'); if (!ECRAN) dire('Le navigateur a bloqué la fenêtre. L’autoriser pour ce site.'); setTimeout(() => { projeter(); peindreR(); }, 900); }
  if (k === 'chant') { if (CHANT) { couperChant(); if (P.mode === 'titre') voir('table'); } else { voir('titre'); chanter(); } } if (k === 'oter') fichier('oter').then(() => { FICHIER = null; peindreR(); });
});
$('#regie').addEventListener('input', e => { if (e.target.dataset.r === 'vol') volume(+e.target.value); });
document.addEventListener('change', e => { if (!e.target.closest('.coul')) return; const t = e.target, k = t.dataset.r; if (k === 'suit' || k === 'auto') { P[k] = t.checked; garderR(); if (k === 'auto') suivreM(); } if (k === 'image' && t.files[0]) { const u = URL.createObjectURL(t.files[0]), im = new Image(); im.onload = () => { const q = Math.min(1, 1920 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * q; c.height = im.height * q; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); IMAGE = c.toDataURL('image/jpeg', .86); URL.revokeObjectURL(u); voir('image'); }; im.onerror = () => dire('Image illisible.'); im.src = u; } if (k === 'fichier' && t.files[0]) { const f = t.files[0]; fichier('mettre', f).then(() => { FICHIER = f; peindreR(); dire('Générique enregistré dans ce navigateur.'); }, () => dire('Ce navigateur refuse de garder le fichier.')); } });

/* ---------- fenêtres à déplacer par leur bandeau ---------- */
const PLACES = lire('ederlezi-places', {});
function replacer(el, x, y) {
  const p = PLACES[el.id]; if (x == null) { if (!p) return; [x, y] = p; }
  x = Math.max(4, Math.min(x, innerWidth - el.offsetWidth - 4)); y = Math.max(4, Math.min(y, innerHeight - Math.min(el.offsetHeight, 120) - 4));
  Object.assign(el.style, { left: x + 'px', top: y + 'px', right: 'auto', bottom: 'auto' }); PLACES[el.id] = [x, y];
}
['yt', 'regie'].forEach(id => { const el = $('#' + id); let d = null;
  el.addEventListener('pointerdown', e => { if (!e.target.closest('.poignee') || e.target.closest('button')) return; const q = el.getBoundingClientRect(); d = [e.clientX - q.left, e.clientY - q.top]; el.setPointerCapture(e.pointerId); el.classList.add('glisse'); e.preventDefault(); });
  el.addEventListener('pointermove', e => { if (d) replacer(el, e.clientX - d[0], e.clientY - d[1]); });
  ['pointerup', 'pointercancel'].forEach(k => el.addEventListener(k, () => { if (!d) return; d = null; el.classList.remove('glisse'); ecrire('ederlezi-places', PLACES); }));
});
addEventListener('resize', () => ['yt', 'regie'].forEach(i => { const el = $('#' + i); if (el.offsetWidth) replacer(el); }));
peindreR();
