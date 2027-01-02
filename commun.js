/* Ederlezi · ce que partagent la console et les téléphones : typographie, cartes, QR. Aucun secret ici. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
/* espaces insécables françaises, hors des balises */
const fr = h => String(h).replace(/(<[^>]*>)|([^<]+)/g, (m, b, t) => b ? b : t.replace(/'/g, '’').replace(/«\s*/g, '«\u00a0').replace(/\s*»/g, '\u00a0»').replace(/ :/g, '\u00a0:').replace(/ ([;!?])/g, '\u202f$1').replace(/(\d) (ans|h|min|%)(?![a-zà-ÿ])/g, '$1\u00a0$2'));
const COULEURS = { Pilier: '#7a1f1f', Personnage: '#2f3e52', Lieu: '#3f5137', 'Événement': '#7a4a14', Dragon: '#4f3f63', Lame: '#6b5a7a' };
const ACCENTS = { eresi: ['#1d2233', '#aab4d0'], elesi: ['#0f2b37', '#8cc4d8'], resy: ['#2e220f', '#e2b45f'], ederlezi: ['#1a2618', '#a8c48e'], reve: ['#241a33', '#d9a0c0'], vide: ['#17161f', '#b9b3cf'] };
/* Sur papier, chaque Royaume a son encre. */
const ENCRES = { eresi: '#4d3566', elesi: '#17566a', resy: '#85500d', ederlezi: '#3c5a22', reve: '#7d2b57', vide: '#8e2a1e' };
const teinter = r => { const a = document.body && document.body.classList.contains('papier') ? ['#e5d5b2', ENCRES[r] || ENCRES.vide] : ACCENTS[r] || ACCENTS.vide; document.documentElement.style.setProperty('--fond', a[0]); document.documentElement.style.setProperty('--ac', a[1]); const m = $('meta[name=theme-color]'); if (m) m.content = document.body && document.body.classList.contains('bougie') ? '#150a05' : a[0]; };

/* Illustrations facultatives des chimères : img/chimeres/eresi-la-necropole.webp. Absentes, le dessin au trait reste. */
const ILLU = {};
const essayerI = u => { if (ILLU[u] === undefined) { ILLU[u] = 2; const im = new Image(); im.onload = () => { ILLU[u] = { src: u }; illustrer(); }; im.onerror = () => { ILLU[u] = 0; }; im.src = u; } return ILLU[u] && ILLU[u].src; };
function illustrer() {
  $$('.art[data-i]').forEach(a => { const src = essayerI(a.dataset.i), c = a.closest('.chim'); if (!src) return; if (a.dataset.v !== src) { a.dataset.v = src; a.innerHTML = `<img src="${src}" alt="">`; c.classList.add('illu'); }
    const r = essayerI(`img/theatre/rideau-${a.dataset.i.match(/chimeres\/([a-z]+)-/)[1]}.webp`); if (r && !$('.rideau', c)) a.insertAdjacentHTML('afterend', `<img class="rideau" src="${r}" alt="">`); });
}
const imgL = n => `<img class="grav" src="${LAMES[n].img}" alt="" draggable="false">`;

/* Une face de Lame. env : à l’envers. */
/* L’arcane XIII n’a pas de nom sur la carte, et la légende n’en donne pas. */
const faceLame = (n, env) => `<div class="lame ${env ? 'env' : ''}">${imgL(n)}<div class="leg">${LAMES[n].rom}${n === 13 ? '' : ' ' + esc(LAMES[n].nom)}</div></div>`;
const faceChimere = (c, roy) => `<div class="cadre chim"><div class="hautC">${esc(c.type)}</div><div class="art" ${roy ? `data-i="img/chimeres/${roy}-${c.id}.webp"` : ''}><svg viewBox="-4 -4 108 108" aria-hidden="true">${c.ic}</svg></div><div class="nomC">${esc(c.nom)}</div><div class="txtC">${c.txt.map(x => `<p>${esc(x)}</p>`).join('')}</div></div>`;
/* La Lame personnelle d’un Dragon : son visage, son nom, son métier, son âge, et l’arcane choisi. */
const faceDragon = d => `${d.photo && d.lame != null ? `<div class="fondL" aria-hidden="true">${imgL(d.lame)}</div>` : ''}<div class="cadre perso"><div class="hautC">${d.lame != null ? LAMES[d.lame].rom : '&nbsp;'}</div><div class="portrait">${d.photo ? `<img src="${d.photo}" alt="">` : d.lame != null ? imgL(d.lame) : ''}</div><div class="nomC">${esc(d.nom || 'Sans nom')}</div><div class="txtC"><p>${esc([d.metier, d.age ? d.age + ' ans' : ''].filter(Boolean).join(', '))}</p></div><div class="piedC">${d.lame != null ? esc(LAMES[d.lame].nom) : ''}</div></div>`;
const faceDos = () => '<div class="dosC"></div>';
const carte = (avant, dos, o = {}) => `<div class="carte ${o.cl || ''} ${o.dos ? 'tournee' : ''}" style="--e:${o.e || COULEURS.Lame}" ${o.attr || ''}><div class="plat"><div class="face avant">${avant}</div><div class="face dos">${dos || faceDos()}</div></div></div>`;

/* Les îles du Royaume du Rêve, en cercle : 21 en haut, puis 20 à sa droite, et ainsi de suite. Le Mat se pose contre le Monde, puis glisse dessous. */
const cercle = (rx, ry, h, n) => { const S = []; for (let i = 0; i <= 2000; i++) { const a = -Math.PI / 2 + i / 2000 * 2 * Math.PI, u = Math.cos(a), v = Math.sin(a); S.push([50 + rx * Math.sign(u) * Math.abs(u) ** (2 / n), h / 2 + ry * Math.sign(v) * Math.abs(v) ** (2 / n)]); }
  const L = [0]; for (let i = 1; i < S.length; i++) L.push(L[i - 1] + Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1]));
  const P = {}; for (let k = 0; k < 22; k++) { const but = L[2000] * k / 22, i = L.findIndex(x => x >= but); P[k < 21 ? 21 - k : 0] = [S[i][0], S[i][1] / h * 100]; } return P; };
const CHEMIN = cercle(43.5, 51, 120, 2.5), CHEMIN_L = cercle(46, 21, 56, 3);
const SUITE = { 20: 'toutes', 19: 'Denier', 18: 'Denier', 17: 'Denier', 16: 'Bâton', 15: 'Coupe', 14: 'Épée', 13: '', 12: 'Coupe', 11: 'Épée', 10: 'Bâton', 9: 'toutes', 8: 'Épée', 7: 'Bâton', 6: 'Coupe', 5: 'Denier', 4: 'Épée', 3: 'Coupe', 2: 'Bâton', 1: 'toutes', 0: '', 21: '' };
const TEINTE = { 'Bâton': '#3f5137', Coupe: '#2f5f73', 'Épée': '#474d57', Denier: '#8a5a12', toutes: '#6b5a7a', '': '#7a1f1f' };
function plateauReve(f, gens, clic, large) {
  const C = { ...(large ? CHEMIN_L : CHEMIN) }, d = 'M' + Array.from({ length: 21 }, (_, i) => C[21 - i].map(x => x.toFixed(1)).join(' ')).join('L') + 'L' + C[21].join(' ');
  if (f.joint) C[0] = [C[21][0] - (large ? 2.6 : 3.2), C[21][1] - 1.6];
  return `<div class="chemin"><svg class="fil" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${d}"/></svg>` + Object.keys(CHEMIN).map(Number).sort((a, b) => b - a).map(n => { const [x, y] = C[n], t = f.tomb.includes(n), g = gens.filter(q => q.pos === n);
    return `<button class="ile ${t ? 'tombee' : ''} ${f.sout.includes(n) ? 'soutenue' : ''} ${n === 0 && f.joint ? 'sous' : ''}" style="left:${x}%;top:${y}%" ${clic ? `data-ile="${n}"` : 'tabindex="-1"'} aria-label="${esc(LAMES[n].nom)}${t ? ', île tombée' : ''}">${t ? `<i class="trou">${n}</i>` : carte(faceLame(n), '', { e: TEINTE[SUITE[n]], cl: 'mini' }) + (n === 0 && f.joint ? '' : '<i class="roc"></i>')}${g.length || f.monde === n ? `<span class="pions">${f.monde === n ? '<b class="pion monde" title="Le Monde">✦</b>' : ''}${g.map(q => `<b class="pion ${q.camp}" title="${esc(q.nom)}">${q.photo ? `<img src="${q.photo}" alt="">` : esc((q.nom || '?')[0])}</b>`).join('')}</span>` : ''}</button>`; }).join('') + '</div>';
}
/* La fleur : cartes posées selon le schéma, 7 × 12 unités dans un plateau de 60 × 70. */
const placer = p => `left:${((p[0] + 30) / 60 * 100).toFixed(2)}%;top:${((p[1] + 35.2) / 70 * 100).toFixed(2)}%;--r:${p[2]}deg`;
const rosace = `<svg class="rosace" viewBox="-30 -35.2 60 70" aria-hidden="true"><path d="M-22-30.5Q0-41 22-30.5"/><path d="M19-32.9l3.4 2.5-4 .9"/>${[170, 130, 90, 50, 10].map(a => `<path transform="rotate(${a - 90})" d="M0 9C-6 15-6 25 0 33 6 25 6 15 0 9z"/>`).join('')}<circle r="10.5"/></svg>`;
function qr(el, txt, t = 260) { el.innerHTML = ''; new QRCode(el, { text: txt, width: t * 2, height: t * 2, colorDark: '#1b1822', colorLight: '#faf5e9', correctLevel: QRCode.CorrectLevel.M }); }
const lire = (k, d) => { try { const x = localStorage.getItem(k); return x ? JSON.parse(x) : d; } catch (e) { return d; } };
const ecrire = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };

/* L’Essence : trois triangles, qui se superposent en étoile au premier Don. Trois points au plus par triangle, un par branche. Cercle = caractéristique, cercle plein = réserve. */
const TEINTES = ['#e07a60', '#4fb0be', '#e0b650'];
function etoile({ car, ess, mort, eveil, nait }) {
  const g = { vol: 0, ins: 1, sen: 2 }[mort], lu = car.map((n, i) => g == null || g === i ? n : 0); let trop = ess - lu.reduce((a, b) => a + b, 0);
  for (; trop < 0 && Math.max(...lu) > 0; trop++) lu[lu.lastIndexOf(Math.max(...lu))]--;
  const q = (r, a) => [r * Math.cos(a * Math.PI / 180), r * Math.sin(a * Math.PI / 180)].map(x => x.toFixed(1)), pt = i => q(84, -90 + 120 * i);
  const tri = car.map((n, j) => `<g class="tri t${j}${g != null && g !== j ? ' voile' : ''}" style="--t:${TEINTES[j]}"><path d="M${[0, 1, 2].map(i => pt(i).join(' ')).join('L')}z"/>${Array.from({ length: n }, (_, i) => `<circle class="${i < lu[j] ? 'vif' : ''}" cx="${pt(i)[0]}" cy="${pt(i)[1]}" r="9"/>`).join('')}</g>`).join('');
  const plus = trop > 0 ? Array.from({ length: trop }, (_, i) => { const p = q(trop > 1 ? 14 : 0, 360 / trop * i - 90); return `<circle class="plus" cx="${p[0]}" cy="${p[1]}" r="4"/>`; }).join('') : '';
  return `<svg class="etoile ${eveil ? 'une' : 'trois'}${nait ? ' nait' : ''}" viewBox="-112 -108 224 208" role="img" aria-label="${car.join(', ')}. Réserve ${ess}.">${tri}${plus}</svg>`;
}
