/* Ederlezi · ce que partagent la console et les téléphones : typographie, cartes, QR. Aucun secret ici. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
/* espaces insécables françaises, hors des balises */
const fr = h => String(h).replace(/(<[^>]*>)|([^<]+)/g, (m, b, t) => b ? b : t.replace(/'/g, '’').replace(/« ?/g, '«\u00a0').replace(/ ?»/g, '\u00a0»').replace(/ :/g, '\u00a0:').replace(/ ([;!?])/g, '\u202f$1').replace(/(\d) (ans|h|min|%)(?![a-zà-ÿ])/g, '$1\u00a0$2'));
const COULEURS = { Pilier: '#7a1f1f', Personnage: '#2f3e52', Lieu: '#3f5137', 'Événement': '#7a4a14', Dragon: '#4f3f63', Lame: '#6b5a7a' };
const ACCENTS = { eresi: ['#1d2233', '#aab4d0'], elesi: ['#0f2b37', '#8cc4d8'], resy: ['#2e220f', '#e2b45f'], ederlezi: ['#1a2618', '#a8c48e'], reve: ['#241a33', '#d9a0c0'], vide: ['#17161f', '#b9b3cf'] };
const teinter = r => { const a = ACCENTS[r] || ACCENTS.vide; document.documentElement.style.setProperty('--fond', a[0]); document.documentElement.style.setProperty('--ac', a[1]); const m = $('meta[name=theme-color]'); if (m) m.content = a[0]; };

/* Illustrations facultatives : img/lames/00.webp, img/chimeres/eresi-la-necropole.webp. Absentes, le dessin au trait reste. */
const ILLU = {};
function illustrer() {
  $$('.art[data-i]').forEach(a => { const u = a.dataset.i; if (ILLU[u] === 0) return; if (ILLU[u] === 1) { if (!a.classList.contains('illu')) { a.classList.add('illu'); a.innerHTML = `<img src="${u}" alt="">`; } return; }
    if (ILLU[u]) return; ILLU[u] = 2; const im = new Image(); im.onload = () => { ILLU[u] = 1; illustrer(); }; im.onerror = () => { ILLU[u] = 0; }; im.src = u; });
}
const svgL = n => `<svg viewBox="-2 0 104 118" aria-hidden="true">${LAMES[n].dessin}</svg>`;
const artL = n => `<div class="art" data-i="img/lames/${String(n).padStart(2, '0')}.webp">${svgL(n)}</div>`;

/* Une face de Lame. env : à l’envers. */
const faceLame = (n, env, plus = '') => `<div class="cadre lame ${env ? 'env' : ''}"><div class="sens"><div class="hautC">${LAMES[n].rom}</div>${artL(n)}<div class="nomC">${esc(LAMES[n].nom)}</div></div>${plus}</div>`;
const faceChimere = (c, roy) => `<div class="cadre chim"><div class="hautC">${esc(c.type)}</div><div class="art" ${roy ? `data-i="img/chimeres/${roy}-${c.id}.webp"` : ''}><svg viewBox="-4 -4 108 108" aria-hidden="true">${c.ic}</svg></div><div class="nomC">${esc(c.nom)}</div><div class="txtC">${c.txt.map(x => `<p>${esc(x)}</p>`).join('')}</div></div>`;
/* La Lame personnelle d’un Dragon : son visage, son nom, son métier, son âge, et l’arcane choisi. */
const faceDragon = d => `<div class="cadre perso"><div class="hautC">${d.lame != null ? LAMES[d.lame].rom : '&nbsp;'}</div><div class="portrait">${d.photo ? `<img src="${d.photo}" alt="">` : d.lame != null ? svgL(d.lame) : ''}${d.photo && d.lame != null ? `<span class="medaillon">${svgL(d.lame)}</span>` : ''}</div><div class="nomC">${esc(d.nom || 'Sans nom')}</div><div class="txtC"><p>${esc([d.metier, d.age ? d.age + ' ans' : ''].filter(Boolean).join(', '))}</p></div><div class="piedC">${d.lame != null ? esc(LAMES[d.lame].nom) : ''}</div></div>`;
const faceDos = () => `<div class="cadre dosC"><svg viewBox="0 0 100 171" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g>${[0, 1, 2, 3, 4, 5].map(i => `<path transform="translate(50 85.5) rotate(${i * 60})" d="M0 0C-16-14-16-38 0-52 16-38 16-14 0 0z"/>`).join('')}<circle cx="50" cy="85.5" r="52"/><circle cx="50" cy="85.5" r="7"/>${[[0, 0], [100, 0], [0, 171], [100, 171]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="30"/><circle cx="${p[0]}" cy="${p[1]}" r="22"/>`).join('')}</g></svg></div>`;
const carte = (avant, dos, o = {}) => `<div class="carte ${o.cl || ''} ${o.dos ? 'tournee' : ''}" style="--e:${o.e || COULEURS.Lame}" ${o.attr || ''}><div class="plat"><div class="face avant">${avant}</div><div class="face dos">${dos || faceDos()}</div></div></div>`;

/* Le chemin du Royaume du Rêve, de 21 à 0, en pourcentage du plateau. */
const CHEMIN = (() => { const P = {}; [[21, 20, 19, 18, 17, 16], [15, 14, 13, 12, 11, 10], [9, 8, 7, 6, 5], [4, 3, 2, 1, 0]].forEach((l, r) => l.forEach((n, i) => { let x = 9.5 + i * 16.2; if (r % 2) x = 100 - x; P[n] = [x, 13 + r * 24.5 + 1.3 * Math.sin(i * 1.3 + r)]; })); return P; })();
const SUITE = { 20: 'toutes', 19: 'Denier', 18: 'Denier', 17: 'Denier', 16: 'Bâton', 15: 'Coupe', 14: 'Épée', 13: '', 12: 'Coupe', 11: 'Épée', 10: 'Bâton', 9: 'toutes', 8: 'Épée', 7: 'Bâton', 6: 'Coupe', 5: 'Denier', 4: 'Épée', 3: 'Coupe', 2: 'Bâton', 1: 'toutes', 0: '', 21: '' };
const TEINTE = { 'Bâton': '#3f5137', Coupe: '#2f5f73', 'Épée': '#474d57', Denier: '#8a5a12', toutes: '#6b5a7a', '': '#7a1f1f' };
function plateauReve(f, gens, clic) {
  const pts = []; for (let n = 21; n >= 0; n--) pts.push(CHEMIN[n]);
  let d = ''; pts.forEach((p, i) => { if (!i) d += `M${p[0]} ${p[1]}`; else if (Math.abs(p[1] - pts[i - 1][1]) > 10) { const s = pts[i - 1][0] > 50 ? 9 : -9; d += `C${pts[i - 1][0] + s} ${pts[i - 1][1]} ${p[0] + s} ${p[1]} ${p[0]} ${p[1]}`; } else d += `L${p[0]} ${p[1]}`; });
  return `<div class="chemin"><svg class="fil" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${d}"/></svg>` + Object.keys(CHEMIN).map(Number).sort((a, b) => b - a).map(n => { const [x, y] = CHEMIN[n], t = f.tomb.includes(n), g = gens.filter(q => q.pos === n);
    return `<button class="ile ${t ? 'tombee' : ''} ${f.sout.includes(n) ? 'soutenue' : ''}" style="left:${x}%;top:${y}%" ${clic ? `data-ile="${n}"` : 'tabindex="-1"'} aria-label="${esc(LAMES[n].nom)}${t ? ', île tombée' : ''}">${t ? `<i class="trou">${n}</i>` : carte(faceLame(n), '', { e: TEINTE[SUITE[n]], cl: 'mini' }) + '<i class="roc"></i>'}${g.length || f.monde === n ? `<span class="pions">${f.monde === n ? '<b class="pion monde" title="Le Monde">✦</b>' : ''}${g.map(q => `<b class="pion ${q.camp}" title="${esc(q.nom)}">${q.photo ? `<img src="${q.photo}" alt="">` : esc((q.nom || '?')[0])}</b>`).join('')}</span>` : ''}</button>`; }).join('') + '</div>';
}
/* La fleur : cartes posées selon le schéma, 7 × 12 unités dans un plateau de 60 × 70. */
const placer = p => `left:${((p[0] + 30) / 60 * 100).toFixed(2)}%;top:${((p[1] + 35.2) / 70 * 100).toFixed(2)}%;--r:${p[2]}deg`;
const rosace = `<svg class="rosace" viewBox="-30 -35.2 60 70" aria-hidden="true"><path d="M-22-30.5Q0-41 22-30.5"/><path d="M19-32.9l3.4 2.5-4 .9"/>${[170, 130, 90, 50, 10].map(a => `<path transform="rotate(${a - 90})" d="M0 9C-6 15-6 25 0 33 6 25 6 15 0 9z"/>`).join('')}<circle r="10.5"/></svg>`;
function qr(el, txt, t = 260) { el.innerHTML = ''; new QRCode(el, { text: txt, width: t * 2, height: t * 2, colorDark: '#1b1822', colorLight: '#faf5e9', correctLevel: QRCode.CorrectLevel.M }); }
const lire = (k, d) => { try { const x = localStorage.getItem(k); return x ? JSON.parse(x) : d; } catch (e) { return d; } };
const ecrire = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
