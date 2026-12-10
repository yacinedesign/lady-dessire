/* Lady Dessire — interactions */
(() => {
  'use strict';
  const doc = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pointeurFin = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const TEL = '33753450833';

  /* ---------- Porte 18+ (à chaque nouvelle visite) ---------- */
  const porte = $('#porte');
  const hero = $('#accueil');
  const demarrer = () => hero.classList.add('pret');

  if (doc.classList.contains('majeur')) {
    porte.remove();
    setTimeout(demarrer, 60);
  } else {
    const entrer = $('#porte-entrer');
    entrer.focus({ preventScroll: true });
    entrer.addEventListener('click', () => {
      try { sessionStorage.setItem('dessire-majeur', '1'); } catch (e) {}
      porte.classList.add('ouverte');
      doc.classList.add('majeur');
      window.scrollTo(0, 0);
      setTimeout(demarrer, reduit ? 0 : 550);
      setTimeout(() => porte.remove(), reduit ? 50 : 1500);
    });
  }

  /* ---------- En-tête, menu, lien actif ---------- */
  const entete = $('#entete');
  const barre = $('#barre-mobile');
  let tic = false;
  const surScroll = () => {
    const y = window.scrollY;
    entete.classList.toggle('plein', y > 40);
    barre.classList.toggle('visible', y > window.innerHeight * .7);
    tic = false;
  };
  window.addEventListener('scroll', () => { if (!tic) { tic = true; requestAnimationFrame(surScroll); } }, { passive: true });
  surScroll();

  const burger = $('#burger');
  const nav = $('#nav');
  const menu = (ouvrir) => {
    nav.classList.toggle('ouvert', ouvrir);
    doc.classList.toggle('menu-ouvert', ouvrir);
    burger.setAttribute('aria-expanded', String(ouvrir));
    burger.setAttribute('aria-label', ouvrir ? 'Fermer le menu' : 'Ouvrir le menu');
  };
  burger.addEventListener('click', () => menu(!nav.classList.contains('ouvert')));
  $$('a', nav).forEach(a => a.addEventListener('click', () => menu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('ouvert')) menu(false); });

  const liens = $$('a[href^="#"]', nav);
  const obsNav = new IntersectionObserver(entrees => {
    entrees.forEach(en => {
      if (!en.isIntersecting) return;
      liens.forEach(a => a.classList.toggle('actif', a.getAttribute('href') === '#' + en.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(s => obsNav.observe(s));

  /* ---------- Révélations au scroll ---------- */
  $$('.mur .col').forEach(col => $$('.rideau', col).forEach((t, i) => t.style.setProperty('--delai', (i * .12 + .05) + 's')));
  const obsRev = new IntersectionObserver((entrees, o) => {
    entrees.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('visible'); o.unobserve(en.target); }
    });
  }, { threshold: .14, rootMargin: '0px 0px -6% 0px' });
  $$('.reveal, .rideau').forEach(el => obsRev.observe(el));

  /* ---------- Parallaxe légère de la photo de portada ---------- */
  const cadre = $('#hero-cadre');
  if (!reduit && cadre) {
    let p = false;
    window.addEventListener('scroll', () => {
      if (p) return; p = true;
      requestAnimationFrame(() => {
        const y = Math.min(window.scrollY, window.innerHeight);
        cadre.style.transform = `translate3d(0, ${y * -.07}px, 0)`;
        p = false;
      });
    }, { passive: true });
  }

  /* ---------- Inclinaison 3D ---------- */
  if (pointeurFin && !reduit) {
    $$('.tilt').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5;
        const y = (e.clientY - r.top) / r.height - .5;
        el.style.transition = 'transform .15s linear';
        el.style.transform = `perspective(1000px) rotateY(${x * 9}deg) rotateX(${y * -9}deg) scale(1.02)`;
      });
      el.addEventListener('pointerleave', () => {
        el.style.transition = '';
        el.style.transform = '';
      });
    });
  }

  /* ---------- Pratiques : la photo change avec la pratique ---------- */
  const prats = $$('.prat');
  const imgs = [$('#prat-a'), $('#prat-b')];
  const legende = $('#prat-legende');
  const compte = $('#prat-compte');
  let visible = 0;
  prats.forEach(li => { const im = new Image(); im.src = li.dataset.img; });
  const activer = (li) => {
    if (li.classList.contains('actif')) return;
    prats.forEach(x => {
      const on = x === li;
      x.classList.toggle('actif', on);
      $('.prat-bouton', x).setAttribute('aria-expanded', String(on));
    });
    legende.textContent = $('.prat-nom', li).textContent;
    compte.textContent = $('.prat-num', li).textContent + ' / ' + String(prats.length).padStart(2, '0');
    const suivante = imgs[1 - visible];
    const montrer = () => {
      suivante.onload = null;
      suivante.classList.add('on');
      imgs[visible].classList.remove('on');
      visible = 1 - visible;
    };
    suivante.style.objectPosition = li.dataset.pos || '50% 50%';
    if (suivante.getAttribute('src') === li.dataset.img && suivante.complete) montrer();
    else { suivante.onload = montrer; suivante.src = li.dataset.img; }
  };
  prats.forEach(li => {
    $('.prat-bouton', li).addEventListener('click', () => activer(li));
    if (pointeurFin) li.addEventListener('mouseenter', () => activer(li));
  });

  /* ---------- Galerie et visionneuse ---------- */
  const vis = $('#visionneuse');
  const visImg = $('#vis-img');
  const visLeg = $('#vis-legende');
  const visCpt = $('#vis-compte');
  const boutons = $$('.tuile button');
  const photos = boutons.map(b => { const im = $('img', b); return { src: im.getAttribute('src'), alt: im.alt }; });
  let courant = 0;
  let declencheur = null;

  const afficher = (i, anime) => {
    courant = (i + photos.length) % photos.length;
    const ph = photos[courant];
    const poser = () => {
      visImg.src = ph.src; visImg.alt = ph.alt;
      visLeg.textContent = ph.alt;
      visCpt.textContent = (courant + 1) + ' / ' + photos.length;
      visImg.classList.remove('change');
    };
    if (anime && !reduit) { visImg.classList.add('change'); setTimeout(poser, 180); } else poser();
  };
  const ouvrir = (i) => {
    declencheur = document.activeElement;
    afficher(i, false);
    vis.hidden = false;
    doc.classList.add('vis-ouverte');
    requestAnimationFrame(() => vis.classList.add('ouverte'));
    $('.vis-fermer', vis).focus();
  };
  const fermer = () => {
    vis.classList.remove('ouverte');
    doc.classList.remove('vis-ouverte');
    setTimeout(() => { vis.hidden = true; }, reduit ? 0 : 350);
    if (declencheur) declencheur.focus({ preventScroll: true });
  };
  boutons.forEach((b, i) => b.addEventListener('click', () => ouvrir(i)));
  $('.vis-fermer', vis).addEventListener('click', fermer);
  $('.vis-prec', vis).addEventListener('click', () => afficher(courant - 1, true));
  $('.vis-suiv', vis).addEventListener('click', () => afficher(courant + 1, true));
  vis.addEventListener('click', e => { if (e.target === vis || e.target.classList.contains('vis-scene')) fermer(); });
  document.addEventListener('keydown', e => {
    if (vis.hidden) return;
    if (e.key === 'Escape') fermer();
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

  /* ---------- Rendez-vous : message WhatsApp ---------- */
  const form = $('#rdv');
  const bulle = $('#bulle-texte');
  const heure = $('#bulle-heure');
  const erreur = $('#f-erreur');
  const age = $('#f-age');
  const jour = $('#f-jour');
  const auj = new Date();
  jour.min = new Date(auj.getTime() - auj.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

  const nb = ' ';
  const dateFr = (iso) => {
    const d = new Date(iso + 'T12:00:00');
    return isNaN(d) ? '' : d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  };
  const composer = () => {
    const f = new FormData(form);
    const val = (k) => String(f.get(k) || '').trim();
    const l = ['Bonjour Lady Dessire,', ''];
    const prenom = val('prenom');
    const a = val('age');
    let pres = prenom ? `Je m'appelle ${prenom}` : 'Je vous écris depuis votre site';
    if (a) pres += `, j'ai ${a}${nb}ans`;
    l.push(pres + '.');
    l.push(val('premiere') === 'non' ? 'Nous nous sommes déjà vus.' : 'Ce serait ma première séance avec vous.');
    let rdv = 'Je souhaiterais un rendez-vous';
    const j = val('jour');
    if (j && dateFr(j)) rdv += ' le ' + dateFr(j);
    const m = val('moment');
    if (m) rdv += m === 'soirée' ? ' en soirée' : ' en journée';
    const d = val('duree');
    if (d) rdv += `, pour ${d}`;
    l.push(rdv + '.');
    const pr = f.getAll('pratiques');
    if (pr.length) l.push(`Pratiques qui m'intéressent${nb}: ${pr.join(', ').toLowerCase()}.`);
    const lim = val('limites');
    if (lim) l.push(`Mes limites${nb}: ${lim}`);
    const msg = val('message');
    if (msg) l.push('', msg);
    return l.join('\n');
  };
  const majApercu = () => {
    bulle.textContent = composer();
    const n = new Date();
    heure.textContent = String(n.getHours()).padStart(2, '0') + ':' + String(n.getMinutes()).padStart(2, '0');
  };
  form.addEventListener('input', majApercu);
  form.addEventListener('change', majApercu);
  majApercu();

  form.addEventListener('submit', e => {
    e.preventDefault();
    erreur.textContent = '';
    age.classList.remove('invalide');
    const v = parseInt(age.value, 10);
    if (!age.value) { erreur.textContent = 'Indiquez votre âge.'; age.classList.add('invalide'); age.focus(); return; }
    if (isNaN(v) || v < 18) { erreur.textContent = 'Ce site est réservé aux personnes majeures.'; age.classList.add('invalide'); age.focus(); return; }
    if (!$('#f-majeur').checked) { erreur.textContent = 'Confirmez que vous avez 18 ans ou plus.'; $('#f-majeur').focus(); return; }
    const url = `https://wa.me/${TEL}?text=${encodeURIComponent(composer())}`;
    window.open(url, '_blank', 'noopener');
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
    try { localStorage.setItem('dessire-teinte', b.dataset.tema); } catch (e) {}
    majTeintes();
    document.dispatchEvent(new CustomEvent('teinte'));
  }));
  majTeintes();
})();
