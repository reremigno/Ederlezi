/* Ederlezi · le téléphone d’un joueur. Il ne charge aucun fichier de scénario : il ne sait que ce que la console lui envoie. */
'use strict';
const H = location.hash.match(/^#(?:d\.([\w-]{22})\.([\w-]{22})|t\.([\w-]{22}))$/), ACCES = H ? { t: H[1] || H[3], d: H[2] || null } : lire('ederlezi-acces', null);
if (H) { const av = lire('ederlezi-acces', null); if (!av || av.t !== ACCES.t || av.d !== ACCES.d) { ecrire('ederlezi-recu', {}); } ecrire('ederlezi-acces', ACCES); }
const M = lire('ederlezi-recu', {}); let volet = ACCES && ACCES.d ? 'lame' : 'table', LIEN = null, etat = null, vues = new Set((M.t && M.t.c || []).map(c => c.id)), tourne = false, zoom = null, clos = lire('ederlezi-clos', null), joue = null;
const vib = x => navigator.vibrate && navigator.vibrate(x);
function dessiner() {
  const d = M.d, t = M.t; teinter(t && t.final ? 'reve' : t && t.roy); document.body.className = 'joueur us' + (t && t.us || 0);
  const nav = $('nav'); nav.hidden = !(ACCES && ACCES.d); nav.innerHTML = [['lame', 'Ma Lame'], ['souvenirs', 'Souvenirs'], ['table', 'La table']].map(([i, n]) => `<button role="tab" data-v="${i}" aria-selected="${volet === i}">${n}</button>`).join('');
  let h;
  if (!ACCES) h = `<div class="attente">${carte(faceDos(), '', { e: COULEURS.Dragon })}<h2>Ederlezi</h2><p>Scanner le code que montre le conteur.</p></div>`;
  else if (volet === 'table') h = table(t); else if (!d) h = `<div class="attente">${carte(faceDos(), '', { e: COULEURS.Dragon })}<p class="it">Il fait noir. ${etat && etat.prets ? 'Quelqu’un respire, pas très loin.' : 'On cherche la table du conteur…'}</p></div>`;
  else h = volet === 'lame' ? lame(d) : souvenirs(d);
  $('#vue').innerHTML = fr(h) + (zoom ? `<button class="grandeC" data-z aria-label="Refermer">${fr(carte(faceChimere(zoom, t && t.roy), '', { e: COULEURS[zoom.type] }))}</button>` : '');
  secret(d && d.conf); illustrer();
}
let eveille;
function lame(d) {
  const une = d.dons.length > 0, h = `<div class="maCarte" data-tour role="button" tabindex="0" aria-label="Retourner ma Lame">${carte(faceDragon({ ...d, photo: M.v && M.v.photo }), d.lame != null ? faceLame(d.lame) : '', { e: COULEURS.Dragon, dos: tourne })}</div>${d.jouee ? '<p class="it doux">Elle s’est tue, pour l’instant.</p>' : ''}
  ${etoile({ ...d, eveil: une, nait: une && eveille === false })}${d.reste ? `<p class="it doux">${d.reste > 1 ? 'Des lumières attendent d’être confiées.' : 'Une lumière attend d’être confiée.'}</p>` : ''}
  <div class="sait">${[...d.apt, ...d.tal].map(x => `<p>${esc(x.n)} ${'•'.repeat(x.r)}</p>`).join('')}${d.dons.map(x => `<p><b>${esc(x.n)}</b> ${'•'.repeat(x.r)}<br><span class="doux">${esc(x.t)}</span></p>`).join('')}</div>`;
  eveille = une; return h;
}
function souvenirs(d) {
  if (!d.vies.length) return '<div class="attente"><p class="it">Rien encore. Une odeur, peut-être.</p></div>';
  return [...d.vies].reverse().map((v, i) => (i ? '<h2 style="margin-top:36px">Un autre Royaume</h2>' : '<h2>Ce qui me revient</h2>') + v.map(x => x.map(c => `<div class="mem">${carte(faceLame(c.n, c.env), '', { e: COULEURS.Lame })}<div><p class="an">${c.an}</p>${c.x ? `<p>${esc(c.x)}</p>` : `<p class="it doux">${esc(LAMES[c.n].nom)}</p>`}${c.don ? `<p><b>${esc(c.don)}</b></p>` : ''}</div></div>`).join('')).join('<p class="it doux" style="margin:16px 0 6px">puis une autre vie</p>')).join('');
}
function table(t) {
  if (t && t.final) { const f = t.final, g = f.gens; return `<div style="padding-top:10px">${plateauReve({ tomb: f.tomb, sout: f.sout, monde: f.monde }, g.map(x => ({ ...x, photo: '' })), false)}</div>`; }
  if (!t || !t.pilier) return `<div class="attente">${carte(faceDos(), '', { e: COULEURS.Dragon })}<p class="it">Rien sur la table.</p></div>`;
  const p = t.pilier, bt = (c, h, cl = '') => `<button class="pose ${cl} ${vues.has(c.id) ? '' : 'arrive'}" style="${placer(c.pos)}" data-c="${c.id}" aria-label="${esc(c.nom || '')}">${h}</button>`;
  const h = `<h2>${esc(t.nom || '\u00a0')}</h2><div class="fleur">${rosace}${bt(p, carte(p.nom ? faceChimere(p, t.roy) : faceDos(), faceLame(p.lame ?? 2), { e: COULEURS.Pilier, dos: !p.nom }))}${t.c.map(c => c.trou ? '' : bt(c, carte(faceChimere(c, t.roy), '', { e: COULEURS[c.type] }) + (c.feu ? '<i class="lueur"></i>' : ''))).join('')}</div>`; setTimeout(() => t.c.forEach(c => vues.add(c.id)), 1000); vues.add('pilier'); return h;
}
/* Ce que lui seul doit voir. */
function secret(c) {
  const s = $('#secret'); if (!c || c.id === clos) { s.hidden = true; s.dataset.id = ''; return; } if (s.dataset.id === c.id + (joue || '')) return; if (!s.dataset.id.startsWith(c.id)) { joue = null; vib([80, 60, 80]); }
  s.hidden = false; s.dataset.id = c.id + (joue || '');
  if (c.t === 'lame') s.innerHTML = fr(!joue ? `<p class="it">Ne montre ton écran à personne.</p><div data-lever role="button" tabindex="0" aria-label="Soulever la carte">${carte(faceDos(), faceLame(c.n, c.env), { e: COULEURS.Lame })}</div><p id="apres">Soulève cette carte.</p><div class="rang" id="choixL" hidden><button class="b plein" data-r="jouer">La jouer</button><button class="b" data-r="reposer">La reposer</button></div>`
    : `${carte(faceLame(c.n, c.env), '', { e: COULEURS.Lame })}<p>Montre-la à tous. ${esc(c.sur)} t’appartient, le temps d’une scène.</p><p class="it">${esc(c.e)}<br>ou<br>${esc(c.v)}</p><button class="b" data-r="fin">Refermer</button>`);
  else if (c.t === 'savoir') { const g = k => Object.entries(SAVOIRS[k]).map(([t, l]) => `<h3>${t}</h3><div class="puces">${l.map(n => `<button class="b" data-sv="${k}" data-n="${esc(n)}" aria-pressed="false">${esc(n)}</button>`).join('')}</div>`).join('') + `<div class="puces" data-mien="${k}"></div><div class="rang"><input data-autre="${k}" maxlength="60" placeholder="Autre chose…" aria-label="Autre chose"><button class="b" data-plus="${k}">Ajouter</button></div>`;
    s.innerHTML = fr(`<div class="quies"><h2>Qu’as-tu appris ?</h2>${g('apt')}<h2>Que fais-tu sans réfléchir ?</h2>${g('tal')}<h2>Que sens-tu que les autres ne sentent pas ?</h2><textarea id="rep" maxlength="300" aria-label="Ce que je sens"></textarea><p class="it" id="combien"></p><button class="b plein" id="dire" disabled>C’est moi</button></div>`); compter(); }
  else s.innerHTML = fr(`<p class="mot it">${esc(c.x)}</p><textarea id="rep" placeholder="${c.t === 'offre' ? 'Ma question…' : 'Répondre, ou non…'}" aria-label="Réponse"></textarea><div class="rang">${c.t === 'offre' ? '<button class="b plein" data-r="oui">J’accepte</button><button class="b" data-r="non">Je refuse</button>' : '<button class="b plein" data-r="dit">Répondre</button><button class="b" data-r="fin">Me taire</button>'}</div>`);
}
/* Deux à quatre réponses, une au moins de chaque côté : le reste va à ce qu’il sent. */
const pris = k => $$(`#secret [data-sv="${k}"][aria-pressed=true]`).map(b => b.dataset.n);
function compter() { const a = pris('apt').length, t = pris('tal').length, ok = a && t && a + t <= 4; $('#dire').disabled = !ok; $('#combien').textContent = a + t > 4 ? 'C’est trop. Quatre, pas plus.' : !a || !t ? 'Choisis au moins une réponse à chaque question.' : a + t < 4 ? 'Tu peux en prendre encore. Moins tu en prends, plus tu sens.' : 'Voilà qui tu es.'; }
function savoirs(e) {
  const b = e.target.closest('[data-sv]'), p = e.target.closest('[data-plus]'); if (b) { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); b.classList.toggle('sel'); compter(); return true; }
  if (p) { const k = p.dataset.plus, i = $(`[data-autre="${k}"]`), n = i.value.trim(); if (n) { const x = document.createElement('button'); x.className = 'b sel'; x.dataset.sv = k; x.dataset.n = n; x.setAttribute('aria-pressed', 'true'); x.textContent = n; $(`[data-mien="${k}"]`).append(x); i.value = ''; compter(); } return true; }
  if (e.target.id === 'dire') { const c = M.d.conf; if (LIEN) LIEN.envoyer(ACCES.d + '.r', { la: Date.now(), rep: { id: c.id, c: 'savoir', x: $('#rep').value.trim(), apt: pris('apt'), tal: pris('tal') } }); clore(c.id); return true; }
}
const clore = id => { clos = id; ecrire('ederlezi-clos', id); joue = null; $('#secret').hidden = true; };
document.addEventListener('click', e => {
  if (savoirs(e)) return;
  const v = e.target.closest('[data-v]'); if (v) { volet = v.dataset.v; zoom = null; dessiner(); return scrollTo(0, 0); }
  if (e.target.closest('[data-tour]')) { tourne = !tourne; return $('.maCarte .carte').classList.toggle('tournee', tourne); }
  if (e.target.closest('[data-lever]')) { $('#secret .carte').classList.add('tournee'); $('#apres').textContent = 'Maintenant, ou jamais.'; $('#choixL').hidden = false; return; }
  const r = e.target.closest('[data-r]'); if (r) { const c = M.d.conf, x = $('#rep') ? $('#rep').value.trim() : ''; if (r.dataset.r !== 'fin' && LIEN) LIEN.envoyer(ACCES.d + '.r', { la: Date.now(), rep: { id: c.id, c: r.dataset.r, x } }); if (r.dataset.r === 'jouer') { joue = 'j'; return secret(c); } return clore(c.id); }
  if (e.target.closest('[data-z]')) { zoom = null; return dessiner(); }
  const c = e.target.closest('[data-c]'); if (c && M.t) { const q = [M.t.pilier, ...M.t.c].find(x => x.id === c.dataset.c); if (q && q.nom) { zoom = q; dessiner(); } }
});
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role=button]')) { e.preventDefault(); e.target.click(); } });
const ici = () => LIEN && ACCES.d && LIEN.envoyer(ACCES.d + '.r', { la: Date.now() });
async function suivre() {
  if (!ACCES) return dessiner(); dessiner(); if (!RELAIS.possible()) return;
  LIEN = await RELAIS.ouvrir({ cles: [ACCES.t, ...(ACCES.d ? [ACCES.d, ACCES.d + '.v'] : [])], etat: b => { const a = etat && etat.prets; etat = b; if (!a !== !b.prets && !M.d) dessiner(); }, recu: (k, o) => {
    const c = k === ACCES.t ? 't' : k === ACCES.d ? 'd' : 'v'; if (c === 't' && M.t && o.roy === M.t.roy && o.reve > M.t.reve) { const n = $('#nuit'); n.classList.remove('on'); void n.offsetWidth; n.classList.add('on'); vib([300, 200, 300, 200, 300]); }
    if (c === 't' && M.t && o.roy !== M.t.roy) vues = new Set(); M[c] = o; ecrire('ederlezi-recu', M); dessiner(); } }); ici();
  try { if (navigator.wakeLock) { const w = () => document.hidden || navigator.wakeLock.request('screen').catch(() => {}); w(); document.addEventListener('visibilitychange', w); } } catch (e) {}
}
addEventListener('hashchange', () => location.reload()); suivre();
