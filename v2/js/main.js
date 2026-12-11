/* Lady Dessire — version 2 « magazine » */
(() => {
  'use strict';
  const doc = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TEL = '33753450833';

  /* ---------- Titres ajustés à la largeur ---------- */
  const couv = $('#couverture');
  const titre = $('#titre');
  const dosTitre = $('.dos-titre');
  $$('.titre-mot span').forEach((s, i) => s.style.setProperty('--i', i));
  const largeurMot = () => {
    const m = document.createElement('span');
    m.textContent = 'DESSIRE';
    m.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden;white-space:nowrap;' +
      'font-family:' + getComputedStyle(titre).fontFamily + ';font-weight:900;font-size:100px;' +
      'text-transform:uppercase;letter-spacing:-.012em;font-variation-settings:"wdth" 72, "wght" 900;';
    document.body.appendChild(m);
    const w = m.getBoundingClientRect().width;
    m.remove();
    return w || 400;
  };
  const ajuster = () => {
    const w = largeurMot();
    const fs = 100 * titre.clientWidth / w * .995;
    titre.style.fontSize = fs + 'px';
    couv.style.setProperty('--fs', fs + 'px');
    const conteneur = dosTitre.parentElement;
    const cs = getComputedStyle(conteneur);
    const lib = conteneur.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    dosTitre.style.fontSize = (100 * lib / w * .995) + 'px';
  };
  ajuster();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(ajuster);
  window.addEventListener('resize', ajuster);

  /* ---------- Codes-barres (le numéro de téléphone) ---------- */
  const EAN = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'];
  const barres = (svg, chiffres, vertical) => {
    const m = '101' + chiffres.split('').map(d => EAN[+d]).join('') + '101';
    const n = m.length;
    svg.setAttribute('viewBox', vertical ? `0 0 46 ${n}` : `0 0 ${n} 46`);
    let h = '';
    for (let i = 0; i < n; i++) {
      if (m[i] === '1') h += vertical ? `<rect x="0" y="${i}" width="46" height="1.04"/>` : `<rect x="${i}" y="0" width="1.04" height="46"/>`;
    }
    svg.innerHTML = h;
  };
  barres($('#barres'), '0753450833', false);
  const numero = String(Math.floor(Math.random() * 9000) + 1000);
  $('#talon-num').textContent = numero;
  barres($('#talon-barres'), numero + '0753', true);

  /* ---------- Film 18+ ---------- */
  const film = $('#film');
  const demarrer = () => couv.classList.add('pret');
  // la portada se monta tout de suite : sous le film, on la devine floue
  setTimeout(demarrer, 60);
  if (doc.classList.contains('majeur')) {
    film.remove();
  } else {
    const ouvrir = $('#film-ouvrir');
    ouvrir.focus({ preventScroll: true });
    ouvrir.addEventListener('click', () => {
      try { sessionStorage.setItem('dessire2-majeur', '1'); } catch (e) {}
      film.classList.add('retire');
      doc.classList.add('majeur');
      window.scrollTo(0, 0);
      setTimeout(() => film.remove(), reduit ? 50 : 1600);
    });
  }

  /* ---------- En-tête, menu, folio ---------- */
  const entete = $('#entete');
  const barre = $('#barre-mobile');
  const folio = $('#folio');
  const folioTexte = $('#folio-texte');
  let tic = false;
  const surScroll = () => {
    const y = window.scrollY;
    entete.classList.toggle('plein', y > 30);
    barre.classList.toggle('visible', y > window.innerHeight * .7);
    folio.classList.toggle('visible', y > window.innerHeight * .6);
    tic = false;
  };
  window.addEventListener('scroll', () => { if (!tic) { tic = true; requestAnimationFrame(surScroll); } }, { passive: true });
  surScroll();

  const burger = $('#burger');
  const nav = $('#nav');
  const menu = (o) => {
    nav.classList.toggle('ouvert', o);
    doc.classList.toggle('menu-ouvert', o);
    burger.setAttribute('aria-expanded', String(o));
    burger.setAttribute('aria-label', o ? 'Fermer le menu' : 'Ouvrir le menu');
  };
  burger.addEventListener('click', () => menu(!nav.classList.contains('ouvert')));
  $$('a', nav).forEach(a => a.addEventListener('click', () => menu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('ouvert')) menu(false); });

  const liens = $$('a', nav);
  const obsPages = new IntersectionObserver(entrees => {
    entrees.forEach(en => {
      if (!en.isIntersecting) return;
      const s = en.target;
      folioTexte.textContent = `p. ${s.dataset.page} · ${s.dataset.nom}`;
      liens.forEach(a => a.classList.toggle('actif', a.getAttribute('href') === '#' + s.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('[data-page]').forEach(s => obsPages.observe(s));

  /* ---------- Apparitions ---------- */
  $$('.plat').forEach((p, i) => p.style.setProperty('--d', (i * .06) + 's'));
  const obs = new IntersectionObserver((entrees, o) => {
    entrees.forEach(en => { if (en.isIntersecting) { en.target.classList.add('visible'); o.unobserve(en.target); } });
  }, { threshold: .12, rootMargin: '0px 0px -5% 0px' });
  $$('.apparait').forEach(el => obs.observe(el));

  /* ---------- Édito : les mots s'allument en descendant ---------- */
  const allume = $('#allume');
  const mots = [];
  $$('p', allume).forEach(p => {
    const morceaux = p.textContent.split(/(\s+)/);
    p.textContent = '';
    morceaux.forEach(m => {
      if (!m) return;
      if (/^\s+$/.test(m)) { p.appendChild(document.createTextNode(m)); return; }
      const s = document.createElement('span');
      s.className = 'mot';
      s.textContent = m;
      p.appendChild(s);
      mots.push(s);
    });
  });
  let dejaAllumes = -1;
  const allumer = () => {
    if (reduit) { mots.forEach(m => m.classList.add('on')); return; }
    const r = allume.getBoundingClientRect();
    const vh = window.innerHeight;
    const p = Math.min(1, Math.max(0, (vh * .82 - r.top) / (r.height + vh * .3)));
    const n = Math.round(p * mots.length);
    if (n === dejaAllumes) return;
    dejaAllumes = n;
    mots.forEach((m, i) => m.classList.toggle('on', i < n));
  };
  window.addEventListener('scroll', () => requestAnimationFrame(allumer), { passive: true });
  window.addEventListener('resize', allumer);
  allumer();

  /* ---------- Lookbook : défilement horizontal ---------- */
  const look = $('#lookbook');
  const piste = $('#piste');
  const jauge = $('#jauge');
  const lookCompte = $('#look-compte');
  const nLooks = $$('.look', piste).length;
  let extra = 0;
  const glisse = () => reduit || window.innerWidth <= 860;
  const total = String(nLooks).padStart(2, '0');
  const majCompte = (p) => {
    jauge.style.width = (p * 100) + '%';
    lookCompte.textContent = String(Math.min(nLooks, Math.round(p * (nLooks - 1)) + 1)).padStart(2, '0') + ' / ' + total;
  };
  const dimensionner = () => {
    if (glisse()) {
      look.classList.add('glisse');
      look.style.height = '';
      piste.style.transform = '';
      return;
    }
    look.classList.remove('glisse');
    extra = Math.max(0, piste.scrollWidth - window.innerWidth);
    look.style.height = (window.innerHeight + extra) + 'px';
    defiler();
  };
  const defiler = () => {
    if (glisse()) return;
    const r = look.getBoundingClientRect();
    const course = look.offsetHeight - window.innerHeight;
    const p = course > 0 ? Math.min(1, Math.max(0, -r.top / course)) : 0;
    piste.style.transform = `translate3d(${-p * extra}px, 0, 0)`;
    majCompte(p);
  };
  window.addEventListener('scroll', () => requestAnimationFrame(defiler), { passive: true });
  window.addEventListener('resize', dimensionner);
  $$('img', piste).forEach(im => im.addEventListener('load', dimensionner));
  piste.addEventListener('scroll', () => {
    if (!glisse()) return;
    const max = piste.scrollWidth - piste.clientWidth;
    majCompte(max > 0 ? piste.scrollLeft / max : 0);
  }, { passive: true });
  dimensionner();

  /* ---------- Vidéo : lecture muette quand elle est à l'écran ---------- */
  const video = $('#video-tigre');
  if (video) {
    const cadre = video.closest('.video-cadre');
    const bouton = $('#video-bouton');
    let voulue = !reduit;   // en mouvement réduit, elle attend un clic
    let visible = false;
    const maj = () => {
      const pause = !voulue || video.paused;
      cadre.classList.toggle('en-pause', pause);
      bouton.setAttribute('aria-pressed', String(pause));
      bouton.setAttribute('aria-label', pause ? 'Lire la vidéo' : 'Mettre la vidéo en pause');
    };
    let enGrand = false;
    const appliquer = () => {
      if (voulue && visible && !enGrand) { const p = video.play(); if (p) p.catch(() => { voulue = false; maj(); }); }
      else video.pause();
      maj();
    };
    video.addEventListener('play', maj);
    video.addEventListener('pause', maj);
    bouton.addEventListener('click', () => { voulue = video.paused; appliquer(); });
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; appliquer(); }, { threshold: .25 }).observe(video);
    maj();

    /* Vidéo agrandie */
    const visV = $('#vis-video');
    const grand = $('video', visV);
    const fermerV = $('.vis-fermer', visV);
    let declV = null;
    const ouvrirV = () => {
      declV = document.activeElement;
      enGrand = true;
      if (!grand.getAttribute('src')) grand.src = video.currentSrc || video.getAttribute('src');
      try { grand.currentTime = video.currentTime; } catch (e) {}
      appliquer();
      visV.hidden = false;
      doc.classList.add('vis-ouverte');
      requestAnimationFrame(() => visV.classList.add('ouverte'));
      const p = grand.play(); if (p) p.catch(() => {});
      fermerV.focus();
    };
    const fermerVid = () => {
      grand.pause();
      try { video.currentTime = grand.currentTime; } catch (e) {}
      enGrand = false;
      visV.classList.remove('ouverte');
      doc.classList.remove('vis-ouverte');
      setTimeout(() => { visV.hidden = true; }, reduit ? 0 : 300);
      appliquer();
      if (declV) declV.focus({ preventScroll: true });
    };
    $('#video-agrandir').addEventListener('click', ouvrirV);
    video.addEventListener('click', ouvrirV);
    fermerV.addEventListener('click', fermerVid);
    grand.addEventListener('click', () => { if (grand.paused) grand.play(); else grand.pause(); });
    visV.addEventListener('click', e => { if (e.target === visV || e.target.classList.contains('vis-scene')) fermerVid(); });
    document.addEventListener('keydown', e => {
      if (visV.hidden) return;
      if (e.key === 'Escape') fermerVid();
      else if (e.key === 'Tab') { e.preventDefault(); fermerV.focus(); }
    });
  }

  /* ---------- Visionneuse ---------- */
  const vis = $('#visionneuse');
  const visImg = $('#vis-img');
  const visLeg = $('#vis-legende');
  const visCpt = $('#vis-compte');
  const boutons = $$('.look button');
  const photos = boutons.map(b => {
    const im = $('img', b);
    return { src: im.getAttribute('src'), alt: im.alt, leg: b.parentElement.querySelector('figcaption').textContent.trim() };
  });
  let courant = 0;
  let declencheur = null;
  const afficher = (i, anime) => {
    courant = (i + photos.length) % photos.length;
    const ph = photos[courant];
    const poser = () => {
      visImg.src = ph.src; visImg.alt = ph.alt;
      visLeg.textContent = ph.leg;
      visCpt.textContent = (courant + 1) + ' / ' + photos.length;
      visImg.classList.remove('change');
    };
    if (anime && !reduit) { visImg.classList.add('change'); setTimeout(poser, 160); } else poser();
  };
  const ouvrirVis = (i) => {
    declencheur = document.activeElement;
    afficher(i, false);
    vis.hidden = false;
    doc.classList.add('vis-ouverte');
    requestAnimationFrame(() => vis.classList.add('ouverte'));
    $('.vis-fermer', vis).focus();
  };
  const fermerVis = () => {
    vis.classList.remove('ouverte');
    doc.classList.remove('vis-ouverte');
    setTimeout(() => { vis.hidden = true; }, reduit ? 0 : 300);
    if (declencheur) declencheur.focus({ preventScroll: true });
  };
  boutons.forEach((b, i) => b.addEventListener('click', () => ouvrirVis(i)));
  $('.vis-fermer', vis).addEventListener('click', fermerVis);
  $('.vis-prec', vis).addEventListener('click', () => afficher(courant - 1, true));
  $('.vis-suiv', vis).addEventListener('click', () => afficher(courant + 1, true));
  vis.addEventListener('click', e => { if (e.target === vis || e.target.classList.contains('vis-scene')) fermerVis(); });
  document.addEventListener('keydown', e => {
    if (vis.hidden) return;
    if (e.key === 'Escape') fermerVis();
    else if (e.key === 'ArrowLeft') afficher(courant - 1, true);
    else if (e.key === 'ArrowRight') afficher(courant + 1, true);
    else if (e.key === 'Tab') {
      const f = $$('button', vis);
      const idx = f.indexOf(document.activeElement);
      if (e.shiftKey && idx <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && idx === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });
  let x0 = null;
  vis.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  vis.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) afficher(courant + (dx < 0 ? 1 : -1), true);
    x0 = null;
  });

  /* ---------- Réservation : carton + message WhatsApp ---------- */
  const form = $('#resa');
  const carton = $('#carton');
  const tampon = $('#tampon');
  const erreur = $('#f-erreur');
  const age = $('#f-age');
  const majeur = $('#f-majeur');
  const jour = $('#f-jour');
  const auj = new Date();
  jour.min = new Date(auj.getTime() - auj.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const nb = ' ';
  const dateFr = (iso) => {
    const d = new Date(iso + 'T12:00:00');
    return isNaN(d) ? '' : d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  };
  const lire = () => {
    const f = new FormData(form);
    const v = (k) => String(f.get(k) || '').trim();
    return {
      prenom: v('prenom'), age: v('age'), premiere: v('premiere'), jour: v('jour'), moment: v('moment'),
      duree: v('duree'), pratiques: f.getAll('pratiques'), limites: v('limites'), message: v('message')
    };
  };
  const composer = (d) => {
    const l = ['Bonjour Lady Dessire,', ''];
    let pres = d.prenom ? `Je m'appelle ${d.prenom}` : 'Je vous écris depuis votre site';
    if (d.age) pres += `, j'ai ${d.age}${nb}ans`;
    l.push(pres + '.');
    l.push(d.premiere === 'non' ? 'Nous nous sommes déjà vus.' : 'Ce serait ma première séance avec vous.');
    let rdv = 'Je souhaiterais un rendez-vous';
    if (d.jour && dateFr(d.jour)) rdv += ' le ' + dateFr(d.jour);
    if (d.moment) rdv += d.moment === 'soirée' ? ' en soirée' : ' en journée';
    if (d.duree) rdv += `, pour ${d.duree}`;
    l.push(rdv + '.');
    if (d.pratiques.length) l.push(`Pratiques qui m'intéressent${nb}: ${d.pratiques.join(', ').toLowerCase()}.`);
    if (d.limites) l.push(`Mes limites${nb}: ${d.limites}`);
    if (d.message) l.push('', d.message);
    return l.join('\n');
  };
  const poser = (champ, texte, vide) => {
    const dd = $(`[data-champ="${champ}"]`, carton);
    dd.textContent = texte;
    dd.classList.toggle('vide', !!vide);
  };
  let tamponPose = false;
  const majCarton = () => {
    const d = lire();
    poser('prenom', d.prenom || '—', !d.prenom);
    poser('age', d.age ? d.age + nb + 'ans' : '—', !d.age);
    poser('premiere', d.premiere === 'non' ? 'Non, déjà vus' : 'Oui');
    const df = d.jour ? dateFr(d.jour) : '';
    poser('jour', df || 'À convenir', !df);
    poser('moment', d.moment ? d.moment.charAt(0).toUpperCase() + d.moment.slice(1) : 'À convenir', !d.moment);
    poser('duree', d.duree || 'À définir', !d.duree);
    poser('pratiques', d.pratiques.length ? d.pratiques.join(', ') : '—', !d.pratiques.length);
    const pret = parseInt(d.age, 10) >= 18 && majeur.checked;
    if (pret && !tamponPose) {
      tampon.classList.add('pose');
      if (!reduit) { carton.classList.remove('secoue'); void carton.offsetWidth; carton.classList.add('secoue'); }
    } else if (!pret) tampon.classList.remove('pose');
    tamponPose = pret;
  };
  form.addEventListener('input', majCarton);
  form.addEventListener('change', majCarton);
  majCarton();

  form.addEventListener('submit', e => {
    e.preventDefault();
    erreur.textContent = '';
    age.classList.remove('invalide');
    const v = parseInt(age.value, 10);
    if (!age.value) { erreur.textContent = 'Indiquez votre âge.'; age.classList.add('invalide'); age.focus(); return; }
    if (isNaN(v) || v < 18) { erreur.textContent = 'Ce site est réservé aux personnes majeures.'; age.classList.add('invalide'); age.focus(); return; }
    if (!majeur.checked) { erreur.textContent = 'Confirmez que vous avez 18 ans ou plus.'; majeur.focus(); return; }
    window.open(`https://wa.me/${TEL}?text=${encodeURIComponent(composer(lire()))}`, '_blank', 'noopener');
  });

  /* ---------- Mentions légales ---------- */
  const legal = $('#legal');
  $$('[data-ouvre="legal"]').forEach(b => b.addEventListener('click', () => legal.showModal()));
  $('.legal-fermer', legal).addEventListener('click', () => legal.close());
  legal.addEventListener('click', e => { if (e.target === legal) legal.close(); });

  /* ---------- Sélecteur de teinte (démo) ---------- */
  const teintes = $$('#teintes button');
  const majTeintes = () => teintes.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tema === doc.dataset.tema)));
  teintes.forEach(b => b.addEventListener('click', () => {
    doc.dataset.tema = b.dataset.tema;
    try { localStorage.setItem('dessire2-teinte', b.dataset.tema); } catch (e) {}
    majTeintes();
  }));
  majTeintes();
})();
