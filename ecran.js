/* Ederlezi · l’écran des joueurs, à glisser sur le vidéoprojecteur. Il ne montre que ce que la console lui envoie. */
'use strict';
let NUIT = 0, M = null, avant = '', vues = null, reve = null; const CANAL = 'BroadcastChannel' in window ? new BroadcastChannel('ederlezi-ecran') : null;
const fleur = t => `<div class="fleur">${rosace}${[t.pilier, ...t.c].filter(c => !c.trou).map(c => `<div class="pose ${vues && !vues.has(c.id) ? 'arrive' : ''}" style="${placer(c.pos)}">${c.nom ? carte(faceChimere(c, t.roy), '', { e: COULEURS[c.type] }) + (c.feu ? '<i class="lueur"></i>' : '') + (c.l != null ? `<span class="marque"><i>${c.l}</i></span>` : '') : carte(faceLame(c.lame), '', { e: COULEURS.Pilier })}</div>`).join('')}</div>`;
function corps(m) {
  const t = m.t, v = m.vue || {};
  switch (m.mode) {
    case 'titre': return `<div class="scene0"><div class="pays"></div><div class="rid"></div><div class="nom0"><h1>Ederlezi</h1><p>Un hommage à Chimères,<small>le jeu de rôle de Valérie et <span style="white-space:nowrap">Jean-Luc Bizien</span> <span style="white-space:nowrap">(Multisim, 1994)</span></small></p></div></div>`;
    case 'dragons': return `<div class="troupe">${m.dragons.map(d => carte(faceDragon(d), '', { e: COULEURS.Dragon })).join('')}</div>`;
    case 'image': return `<img class="photo" src="${m.image}" alt="">`;
    case 'souvenir': return `<div class="souv"><div class="une">${carte(faceLame(v.n, v.env), '', { e: COULEURS.Lame })}</div><div><p class="qui">${esc(v.nom)}</p><p class="an">${v.an}</p>${v.dit ? `<p class="dit">« ${esc(v.dit)} »</p>` : ''}</div></div>`;
    case 'chimere': return `<div class="une">${carte(faceChimere(v, m.roy), '', { e: COULEURS[v.type] })}</div>`;
    case 'lame': return `<div class="une">${carte(faceLame(v.n, v.env), '', { e: COULEURS.Lame })}</div>`;
    case 'table': if (t && t.final) return plateauReve(t.final, t.final.gens.map(g => ({ ...g, photo: '' })), false, true); if (!t || !t.pilier) return corps({ mode: 'titre' });
      return `<div class="duo">${fleur(t)}${v.nom ? `<div class="une">${carte(faceChimere(v, t.roy), '', { e: COULEURS[v.type] })}</div>` : ''}</div>`;
    default: return '';
  }
}
function montrer(m) {
  M = m; if (NUIT) return; $('#voile').classList.toggle('on', m.mode === 'noir'); if (m.mode === 'noir') { reve = m.t ? m.t.reve : reve; return; }
  /* les cloches : la nuit tombe avant toute autre chose, puis la scène revient */
  if (reve != null && m.t && m.t.reve > reve) { reve = m.t.reve; $('#voile').classList.add('on'); NUIT = setTimeout(() => { NUIT = 0; $('#voile').classList.remove('on'); avant = ''; montrer(M); }, 5600); return; }
  reve = m.t ? m.t.reve : reve; teinter(m.t && m.t.final && m.mode === 'table' ? 'reve' : m.mode === 'titre' && !m.roy ? '' : m.roy);
  const h = fr(corps(m)), s = $('#scene'); if (h === avant) return; const bascule = avant && m.mode + (m.vue ? JSON.stringify(m.vue) : '') !== s.dataset.m; avant = h; s.dataset.m = m.mode + (m.vue ? JSON.stringify(m.vue) : '');
  const poser = () => { s.innerHTML = h; $$('.une', s).forEach(x => x.classList.add('entre')); illustrer(); s.classList.remove('change'); if (m.t && m.t.c) vues = new Set(['pilier', ...m.t.c.map(c => c.id)]); };
  if (bascule) { s.classList.add('change'); setTimeout(poser, 700); } else poser();
}
montrer = (f => m => { f(m); illustrer(); })(montrer);
const recu = e => { const d = e.data; if (d && d.ederlezi === 'ecran') montrer(d.m); };
addEventListener('message', e => { if (e.source === opener) recu(e); }); if (CANAL) CANAL.onmessage = recu;
const pret = () => { const d = { ederlezi: 'pret' }; if (opener) try { opener.postMessage(d, '*'); } catch (e) {} if (CANAL) CANAL.postMessage(d); };
let tS; addEventListener('mousemove', () => { document.body.classList.add('bouge'); clearTimeout(tS); tS = setTimeout(() => document.body.classList.remove('bouge'), 2200); });
const plein = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}); $('#plein').onclick = plein; addEventListener('dblclick', plein); addEventListener('keydown', e => { if (e.key === 'f' || e.key === 'F') plein(); });
montrer({ mode: 'titre' }); pret();
