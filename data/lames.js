/* Les vingt-deux Lames. Rien de secret ici, les téléphones chargent ce fichier.
   Images : tarot de Jean-Pierre Payen, Avignon, 1713 (Yale University Library, Beinecke, Cary Collection, FRA166). */
(function(){
const NOMS=['Le Mat','Le Bateleur','La Papesse','L’Impératrice','L’Empereur','Le Pape','L’Amoureux','Le Chariot','La Justice','L’Ermite','La Roue de Fortune','La Force','Le Pendu','L’Arcane sans nom','La Tempérance','Le Diable','La Maison-Dieu','L’Étoile','La Lune','Le Soleil','Le Jugement','Le Monde'];
const ROM=['0','I','II','III','IIII','V','VI','VII','VIII','VIIII','X','XI','XII','XIII','XIIII','XV','XVI','XVII','XVIII','XVIIII','XX','XXI'];
window.LAMES=NOMS.map((nom,n)=>({n,nom,rom:ROM[n],img:`img/lames/${String(n).padStart(2,'0')}.webp`}));
})();
