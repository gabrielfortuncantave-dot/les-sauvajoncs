/* Les Sauvajoncs · scripts partagés (en-tête, pied, galerie, ateliers, formulaires) */
(() => {
  const TEL = '06 51 32 21 93', TEL_HREF = 'tel:+33651322193', MAIL = 'les-sauvajoncs@protonmail.com';
  const page = document.body.dataset.page || 'home';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
  const phone = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>';
  const mark = '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" aria-hidden="true"><circle cx="20" cy="20" r="18.2"/><path d="M6 14c5-3 9 3 14 0s9-3 14 0M6 20c5-3 9 3 14 0s9-3 14 0M6 26c5-3 9 3 14 0s9-3 14 0"/><path d="M13 5v30M20 2v36M27 5v30" opacity=".45"/></svg>';
  window.SJ = { arrow, MAIL, TEL };

  /* ---------- En-tête et pied ---------- */
  const links = [['creations.html', 'Créations', 'creations'], ['ateliers.html', 'Ateliers', 'ateliers'], ['index.html#sur-mesure', 'Sur mesure', 'surmesure'], ['index.html#histoire', "L'atelier", 'atelier'], ['contact.html', 'Contact', 'contact']];
  const brand = `<a class="brand" href="index.html" aria-label="Les Sauvajoncs, accueil">${mark}<span><b>Les Sauvajoncs</b><small>Vannerie d'art</small></span></a>`;
  const hd = document.createElement('header');
  hd.className = 'hd';
  hd.innerHTML = `<div class="hd__in">${brand}<nav class="nav" aria-label="Navigation principale">${links.map(l => `<a href="${l[0]}" class="${l[2] === page ? 'is-on' : ''}">${l[1]}</a>`).join('')}</nav><a class="hd__tel" href="${TEL_HREF}">${phone}${TEL}</a><button class="burger" aria-label="Ouvrir le menu" aria-expanded="false"><i></i><i></i><i></i></button></div>`;
  document.body.prepend(hd);
  const mnav = document.createElement('div');
  mnav.className = 'mnav';
  mnav.innerHTML = `<a class="big" href="index.html">Accueil<span>00</span></a>` + links.map((l, i) => `<a class="big" href="${l[0]}">${l[1]}<span>0${i + 1}</span></a>`).join('') + `<div class="mnav__ft"><a href="${TEL_HREF}">${TEL}</a><a href="mailto:${MAIL}">${MAIL}</a><span>14 avenue du Général Leclerc, 54700 Pont-à-Mousson</span></div>`;
  document.body.append(mnav);
  const burger = $('.burger', hd);
  const setMenu = o => { document.documentElement.classList.toggle('menu-open', o); burger.setAttribute('aria-expanded', o); document.body.style.overflow = o ? 'hidden' : ''; };
  burger.addEventListener('click', () => setMenu(!document.documentElement.classList.contains('menu-open')));
  $$('a', mnav).forEach(a => a.addEventListener('click', () => setMenu(false)));
  const solid = () => hd.classList.toggle('is-solid', scrollY > 40);
  addEventListener('scroll', solid, { passive: true }); solid();

  const ft = document.createElement('footer');
  ft.className = 'ft';
  ft.innerHTML = `<div class="wrap"><div class="ft__g">
    <div>${brand}<p style="max-width:24em">Vannerie traditionnelle et contemporaine. Osier et plantes sauvages tressés à la main par Caroline Prache, à Pont-à-Mousson.</p></div>
    <div><h4>L'atelier</h4><ul><li>14 avenue du Général Leclerc</li><li>54700 Pont-à-Mousson</li><li><a href="${TEL_HREF}">${TEL}</a></li><li><a href="mailto:${MAIL}">${MAIL}</a></li></ul></div>
    <div><h4>Découvrir</h4><ul>${links.map(l => `<li><a href="${l[0]}">${l[1]}</a></li>`).join('')}</ul></div>
    <div><h4>Suivre</h4><ul><li><a href="https://www.instagram.com/vannerie_les_sauvajoncs/" target="_blank" rel="noopener">Instagram</a></li><li><a href="https://www.facebook.com/vannerielessauvajoncs/" target="_blank" rel="noopener">Facebook</a></li><li><a href="https://www.google.com/maps/search/?api=1&query=Vannerie+Les+Sauvajoncs+Pont-%C3%A0-Mousson" target="_blank" rel="noopener">Itinéraire</a></li></ul></div>
  </div><div class="ft__b"><span>© ${new Date().getFullYear()} Vannerie Les Sauvajoncs · Caroline Prache</span><span>Maquette de site réalisée par Gabriel Fortun. Ce n'est pas le site officiel de l'atelier.</span></div></div>`;
  document.body.append(ft);
  const fab = document.createElement('a');
  fab.className = 'fab is-hid'; fab.href = TEL_HREF; fab.innerHTML = `${phone}Appeler`;
  document.body.append(fab);
  addEventListener('scroll', () => fab.classList.toggle('is-hid', scrollY < innerHeight * 0.8), { passive: true });

  /* ---------- Apparitions au défilement ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { threshold: 0.14, rootMargin: '0px 0px -6% 0px' });
  const watch = r => $$('.rv,.clipin', r).forEach(el => io.observe(el));
  watch(document);

  /* Manifeste : les mots s'allument au fil du défilement */
  const mani = $('.mani__t');
  if (mani) {
    const walk = n => { [...n.childNodes].forEach(c => { if (c.nodeType === 3) { const f = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach(t => { if (!t.trim()) f.append(t); else { const s = document.createElement('span'); s.className = 'w'; s.textContent = t; f.append(s); } }); c.replaceWith(f); } else walk(c); }); };
    walk(mani);
    const ws = $$('.w', mani);
    const upd = () => { const r = mani.getBoundingClientRect(); const p = Math.min(1, Math.max(0, (innerHeight * 0.86 - r.top) / (r.height + innerHeight * 0.3))); const n = Math.round(p * ws.length); ws.forEach((w, i) => w.classList.toggle('is-on', i < n)); };
    addEventListener('scroll', upd, { passive: true }); upd();
  }

  /* Cartes inclinées en 3D */
  if (matchMedia('(hover:hover)').matches) $$('[data-tilt]').forEach(el => {
    el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; el.style.transform = `rotateY(${x * 7}deg) rotateX(${-y * 7}deg) translateZ(0)`; });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });
  /* Parallaxe douce */
  const pars = $$('[data-par]');
  if (pars.length) { const f = () => pars.forEach(el => { const r = el.parentElement.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; el.style.transform = `translate3d(0,${((r.top + r.height / 2) - innerHeight / 2) * -(+el.dataset.par || .1)}px,0)`; }); addEventListener('scroll', f, { passive: true }); f(); }

  /* ---------- Ateliers (programme publié par l'atelier le 17 décembre 2026) ---------- */
  const WS = [
    ['2026-12-14', 'Panier asymétrique', 'Metz'],
    ['2027-01-09', 'Corbeille fond bois', 'Nancy'],
    ['2027-01-11', 'Mangeoire tipi', 'Metz'],
    ['2027-01-19', 'Mangeoire roue', 'Pont-à-Mousson'],
    ['2027-02-06', 'Point de hochet', 'Nancy'],
    ['2027-02-12', 'Nichoir goutte', 'Metz'],
    ['2027-02-16', 'Dessous de plat carré', 'Pont-à-Mousson'],
    ['2027-03-06', 'Duo terre et osier', 'Toul et Pont-à-Mousson', 'Deux séances avec la céramiste Béatrice Allard. Le 6 mars : la céramique.'],
    ['2027-03-26', 'Colonne en osier vivant', 'Pont-à-Mousson']
  ];
  const fmtD = new Intl.DateTimeFormat('fr-FR', { weekday: 'long' }), fmtM = new Intl.DateTimeFormat('fr-FR', { month: 'long' });
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const wsData = WS.map(w => { const d = new Date(w[0] + 'T12:00:00'); return { d, day: d.getDate(), wd: fmtD.format(d), mo: fmtM.format(d), yr: d.getFullYear(), t: w[1], place: w[2], note: w[3] || '', past: d < today, label: `${w[1]}, ${fmtD.format(d)} ${d.getDate()} ${fmtM.format(d)} ${d.getFullYear()} (${w[2]})` }; });
  $$('[data-ws]').forEach(ul => {
    const lim = +ul.dataset.ws || 99; let list = wsData.filter(w => !w.past);
    if (ul.dataset.all !== undefined) list = wsData;
    ul.innerHTML = list.slice(0, lim).map(w => `<li class="rv${w.past ? ' is-past' : ''}"><div class="ws__d"><b>${w.day}</b><span>${w.mo} ${w.yr}</span></div><div class="ws__t"><h3>${w.t}</h3><p>${w.wd.charAt(0).toUpperCase() + w.wd.slice(1)} · ${w.place}${w.note ? ' · ' + w.note : ''}</p></div><span class="ws__p">${w.past ? 'Passé' : 'Débutants bienvenus'}</span>${w.past ? '<span></span>' : `<a class="link" href="ateliers.html?atelier=${encodeURIComponent(w.label)}#inscription">Réserver ${arrow.replace('<svg', '<svg width="16" height="16"')}</a>`}</li>`).join('') || '<li><div></div><div class="ws__t"><h3>Nouveau programme à venir</h3><p>Appelez l\'atelier pour connaître les prochaines dates.</p></div></li>';
    watch(ul);
  });
  const selWs = $('#f-atelier');
  if (selWs) { selWs.innerHTML = wsData.filter(w => !w.past).map(w => `<option>${w.label}</option>`).join('') + '<option>Atelier privé ou groupe, date à convenir</option>'; const q = new URLSearchParams(location.search).get('atelier'); if (q) [...selWs.options].forEach(o => { if (o.textContent === q) o.selected = true; }); }

  /* ---------- Galerie des créations ---------- */
  const P = [
    ['panier-sculptural', 'paniers', 'Panier contemporain', 'Osier blanc, lignes croisées. Une pièce entre panier et sculpture.', 1080, 1080],
    ['suspension', 'luminaires', 'Suspension', 'Une fois allumée, l\'osier dessine ses ombres au plafond.', 1400, 1400],
    ['sphere', 'jardin', 'Sphère', 'Tressage libre, à poser dans l\'herbe ou sur une terrasse.', 1400, 1400],
    ['panier-chaises', 'paniers', 'Paniers ronds', 'Osier brut, bandes de teintes naturelles.', 1400, 1046],
    ['mangeoires', 'oiseaux', 'Mangeoires', 'Goutte ou roue, à suspendre à une branche.', 1400, 1400],
    ['mural-cercles', 'decor', 'Décor mural', 'Cercles d\'osier entrelacés.', 1050, 1400],
    ['cabas', 'paniers', 'Grand cabas', 'Pour le marché, avec ses anses souples.', 1050, 1400],
    ['lampe-murano', 'luminaires', 'Lampe à poser', 'Osier et perles de verre de Murano, en collaboration avec Esprit Verre.', 640, 851],
    ['cloche-jardin', 'jardin', 'Cloche de jardin', 'Osier vert, au milieu des primevères.', 1400, 1400],
    ['duo-ceramique', 'decor', 'Duo terre et osier', 'Pièce unique à quatre mains avec la céramiste Béatrice Allard.', 640, 741],
    ['panier-champignons', 'paniers', 'Panier à champignons', 'Un fond appris d\'une vannière flamande et une anse dans la longueur, pour le confort du poignet.', 640, 656],
    ['nichoir-tour', 'oiseaux', 'Nichoir tour', 'Toit pointu et petite entrée, présenté sur un marché.', 1050, 1400],
    ['applique', 'luminaires', 'Applique', 'Un abat-jour pensé comme un tableau.', 720, 900],
    ['tontines', 'jardin', 'Tontines', 'Des tuteurs tressés pour les plantes grimpantes.', 1400, 1400],
    ['panier-buches', 'paniers', 'Panier à bûches', 'Au coin de la cheminée.', 1400, 1400],
    ['vase-fleurs', 'decor', 'Cache-vase', 'Brins libres autour d\'un bouquet sec.', 1400, 1400],
    ['chariot', 'surmesure', 'Chariot à bois XL', 'Commande sur mesure pour une boulangerie, d\'après son dessin. Il porte les bûches jusqu\'au four à bois.', 640, 572],
    ['corbeille-plate', 'paniers', 'Corbeille plate', 'Osier blanc, bordure brute.', 1400, 1400],
    ['cocon', 'jardin', 'Cocon suspendu', 'Accroché à une branche du verger.', 1050, 1400],
    ['mangeoire-roue', 'oiseaux', 'Mangeoire roue', 'Une boule de graisse au cœur des brins.', 1120, 1400],
    ['couronne', 'decor', 'Couronne', 'Osier, hortensia et feuillage.', 1120, 1400],
    ['panier-bouteilles', 'paniers', 'Panier à bouteilles', 'Compartiments et anse haute.', 1050, 1400],
    ['lierre', 'luminaires', 'Lianes de lierre', 'Entrelacs de lierre, pour un panier ou un abat-jour.', 640, 707],
    ['coeur-pot', 'jardin', 'Cœur à piquer', 'Une décoration à piquer dans un pot ou un massif.', 1120, 1400],
    ['cannage', 'surmesure', 'Cannage de chaise', 'Une assise refaite brin par brin.', 640, 852],
    ['paniers-rayes', 'paniers', 'Paniers à couvercle', 'Osier blanc et brut, en rayures.', 1400, 1400],
    ['mural-brins', 'decor', 'Décor mural', 'Des brins bruts, posés comme un dessin.', 1400, 1400],
    ['nichoir', 'oiseaux', 'Nichoir', 'Osier de plusieurs teintes, toit débordant.', 1400, 1400],
    ['point-neolithique', 'paniers', 'Point néolithique', 'Un point régulier et serré, travaillé après un stage aux Rencontres autour du saule.', 640, 766],
    ['osier-vivant', 'jardin', 'Osier vivant', 'Arches, cabanes et colonnes qui continuent de pousser.', 1400, 1400],
    ['vase-brins', 'decor', 'Pièce sculpturale', 'Les brins sont laissés libres.', 1050, 1400],
    ['panier-rond', 'paniers', 'Panier à anse', 'Osier brut aux tons roux.', 1207, 1400],
    ['coeur-mur', 'jardin', 'Cœur en osier', 'À planter contre un mur.', 1400, 1400],
    ['bouquet', 'decor', 'Panier fleuri', 'Des dahlias dans un panier d\'osier brut.', 1400, 1400],
    ['panier-souche', 'paniers', 'Panier rond', 'Plusieurs teintes d\'osier, anse torsadée.', 1120, 1400],
    ['composition', 'decor', 'Cache-pots', 'Petits formats pour la maison.', 1050, 1400],
    ['stand-jardin', 'jardin', 'Cloches et tontines', 'Sur un marché de jardin.', 1400, 1400],
    ['pot-crayons', 'paniers', 'Pot à crayons', 'Petit format, osier brut.', 1120, 1400],
    ['panier-drap', 'paniers', 'Panier de récolte', 'Osier vert et brun.', 1050, 1400]
  ];
  const CAT = { paniers: 'Paniers', luminaires: 'Luminaires', jardin: 'Jardin', oiseaux: 'Oiseaux', decor: 'Art et décor', surmesure: 'Sur mesure' };
  const gal = $('#gal');
  if (gal) {
    const fl = $('#filters');
    fl.innerHTML = `<button class="is-on" data-f="all">Tout<sup>${P.length}</sup></button>` + Object.entries(CAT).map(([k, v]) => `<button data-f="${k}">${v}<sup>${P.filter(p => p[1] === k).length}</sup></button>`).join('');
    gal.innerHTML = P.map((p, i) => `<button class="piece rv" data-i="${i}" data-c="${p[1]}" aria-label="Voir ${p[2]}"><div class="piece__ph"><img src="img/${p[0]}-s.webp" width="${p[4]}" height="${p[5]}" alt="${p[2]} en osier, Vannerie Les Sauvajoncs" loading="${i < 6 ? 'eager' : 'lazy'}"></div><div class="piece__c"><h3>${p[2]}</h3><span>${CAT[p[1]]}</span></div><p>${p[3]}</p></button>`).join('');
    watch(gal);
    let cur = 'all', vis = P.map((_, i) => i);
    const apply = f => { cur = f; vis = []; $$('.piece', gal).forEach((el, i) => { const ok = f === 'all' || el.dataset.c === f; el.classList.toggle('is-hid', !ok); if (ok) { vis.push(i); el.classList.add('is-in'); } }); $$('button', fl).forEach(b => b.classList.toggle('is-on', b.dataset.f === f)); };
    fl.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { apply(b.dataset.f); history.replaceState(null, '', b.dataset.f === 'all' ? location.pathname : '#' + b.dataset.f); } });
    const h = location.hash.slice(1); if (CAT[h]) apply(h);
    const lb = document.createElement('div');
    lb.className = 'lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Détail de la pièce');
    lb.innerHTML = `<button class="lb__x" aria-label="Fermer">×</button><div class="lb__img"><img alt=""></div><aside class="lb__s"><span class="k"></span><h3></h3><p></p><p style="font-size:.9rem">Chaque pièce est unique et tressée à la main. Prix et disponibilité sur demande.</p><a class="btn btn--gold" href="#">Demander cette pièce ${arrow}</a><div class="lb__nav"><button data-n="-1" aria-label="Pièce précédente">←</button><button data-n="1" aria-label="Pièce suivante">→</button></div></aside>`;
    document.body.append(lb);
    let at = 0;
    const show = i => { at = i; const p = P[i]; $('img', lb).src = `img/${p[0]}.webp`; $('img', lb).alt = p[2]; $('.k', lb).textContent = CAT[p[1]]; $('h3', lb).textContent = p[2]; $('p', lb).textContent = p[3]; $('a.btn', lb).href = `contact.html?piece=${encodeURIComponent(p[2])}#ecrire`; };
    const open = i => { show(i); lb.classList.add('is-on'); document.body.style.overflow = 'hidden'; $('.lb__x', lb).focus(); };
    const close = () => { lb.classList.remove('is-on'); document.body.style.overflow = ''; };
    const step = n => { const k = vis.indexOf(at); show(vis[(k + n + vis.length) % vis.length]); };
    gal.addEventListener('click', e => { const b = e.target.closest('.piece'); if (b) open(+b.dataset.i); });
    lb.addEventListener('click', e => { if (e.target.closest('.lb__x') || e.target === lb || e.target.classList.contains('lb__img')) close(); const n = e.target.closest('[data-n]'); if (n) step(+n.dataset.n); });
    addEventListener('keydown', e => { if (!lb.classList.contains('is-on')) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); });
  }

  /* ---------- Formulaires : ouvrent la messagerie du visiteur, demande pré-remplie ---------- */
  const piece = new URLSearchParams(location.search).get('piece');
  if (piece && $('#f-msg')) { $('#f-msg').value = `Bonjour, je suis intéressé(e) par la pièce « ${piece} ». Est-elle disponible, et à quel prix ?`; if ($('#f-sujet')) $('#f-sujet').value = 'Une pièce de la galerie'; }
  $$('form[data-mail]').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault();
    if (!f.checkValidity()) { f.reportValidity(); return; }
    const d = new FormData(f); const lines = [];
    $$('[name]', f).forEach(el => { const lab = $(`label[for="${el.id}"]`, f); if (d.get(el.name)) lines.push(`${lab ? lab.textContent : el.name} : ${d.get(el.name)}`); });
    const url = `mailto:${MAIL}?subject=${encodeURIComponent(f.dataset.mail)}&body=${encodeURIComponent(lines.join('\n'))}`;
    f.classList.add('is-sent');
    const a = document.createElement('a'); a.href = url; a.click();
  }));
})();
