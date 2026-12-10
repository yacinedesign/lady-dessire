/* Lady Dessire · v3 — seuil, braises, navigation, galerie, demande d'audience → WhatsApp */
(() => {
  'use strict';
  const d = document, root = d.documentElement;
  const $ = (s, c = d) => c.querySelector(s);
  const $$ = (s, c = d) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const WA = '33753450833';
  const nb = ' ';

  /* ---------- Lettres du nom ---------- */
  let k = 0;
  $$('.split').forEach(el => {
    const txt = el.textContent;
    el.textContent = '';
    [...txt].forEach(c => {
      const s = d.createElement('span');
      s.className = 'ch';
      s.textContent = c;
      s.style.setProperty('--d', (0.35 + k++ * 0.07).toFixed(2) + 's');
      el.appendChild(s);
    });
  });

  /* ---------- Seuil 18+ ---------- */
  const gate = $('#seuil');
  const entrer = () => root.classList.add('entered');
  if (root.classList.contains('pasa')) {
    setTimeout(entrer, 80);
  } else {
    const btn = $('#seuil-entrer');
    btn.focus({ preventScroll: true });
    btn.addEventListener('click', () => {
      try { sessionStorage.setItem('dessire3-seuil', '1'); } catch (e) { /* navigation privée */ }
      gate.classList.add('open');
      root.classList.remove('locked');
      scrollTo(0, 0);
      setTimeout(entrer, reduce ? 0 : 260);
      setTimeout(() => root.classList.add('pasa'), reduce ? 50 : 1600);
    });
  }

  /* ---------- Braises ---------- */
  const braises = (cv) => {
    if (!cv || reduce) return;
    const ctx = cv.getContext('2d');
    let W = 0, H = 0, parts = [], raf = 0, t = 0;
    const sprite = (c0, c1) => {
      const s = d.createElement('canvas'); s.width = s.height = 64;
      const g = s.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, c0); gr.addColorStop(.22, c1); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return s;
    };
    const or = sprite('rgba(255,238,190,1)', 'rgba(212,168,75,.55)');
    const rouge = sprite('rgba(255,150,130,1)', 'rgba(209,23,43,.6)');
    const nouv = (debut) => ({
      x: Math.random() * W, y: debut ? Math.random() * H : H + 12,
      r: .6 + Math.random() * 1.8, vy: .18 + Math.random() * .55,
      ph: Math.random() * 6.28, f: .004 + Math.random() * .01,
      a: .25 + Math.random() * .6, fl: Math.random() * 6.28,
      sp: Math.random() < .38 ? rouge : or
    });
    const taille = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(85, W * H / 15000));
      parts = Array.from({ length: n }, () => nouv(true));
    };
    const tick = () => {
      t++;
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      for (const p of parts) {
        p.y -= p.vy; p.x += Math.sin(t * p.f + p.ph) * .35;
        ctx.globalAlpha = p.a * (.65 + .35 * Math.sin(t * .05 + p.fl)) * Math.max(0, Math.min(1, p.y / (H * .3)));
        const s = p.r * 9;
        ctx.drawImage(p.sp, p.x - s / 2, p.y - s / 2, s, s);
        if (p.y < -20) Object.assign(p, nouv(false));
      }
      raf = requestAnimationFrame(tick);
    };
    taille();
    addEventListener('resize', () => { clearTimeout(taille.t); taille.t = setTimeout(taille, 200); });
    new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) raf = requestAnimationFrame(tick);
    }).observe(cv);
  };
  braises($('#braises'));

  /* ---------- En-tête, progression, bouton flottant ---------- */
  const nav = $('#nav'), prog = $('#progress'), fab = $('#fab'), hero = $('#accueil');
  let tic = false;
  const surScroll = () => {
    const y = scrollY, max = root.scrollHeight - innerHeight;
    nav.classList.toggle('is-scrolled', y > 30);
    prog.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);
    fab.classList.toggle('on', y > hero.offsetHeight * .75);
    tic = false;
  };
  addEventListener('scroll', () => { if (!tic) { tic = true; requestAnimationFrame(surScroll); } }, { passive: true });
  surScroll();

  /* Menu mobile */
  const burger = $('#burger');
  const menu = (o) => {
    root.classList.toggle('menu-open', o);
    burger.setAttribute('aria-expanded', String(o));
    burger.setAttribute('aria-label', o ? 'Fermer le menu' : 'Ouvrir le menu');
  };
  burger.addEventListener('click', () => menu(!root.classList.contains('menu-open')));
  $$('#menu a').forEach(a => a.addEventListener('click', () => menu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('menu-open')) menu(false); });

  /* Lien actif */
  const liens = new Map($$('#menu a:not(.btn)').map(a => [a.getAttribute('href').slice(1), a]));
  const vuSec = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    liens.forEach(a => a.classList.remove('actif'));
    const a = liens.get(e.target.id); if (a) a.classList.add('actif');
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(s => vuSec.observe(s));

  /* ---------- Apparitions ---------- */
  const vu = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); vu.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px', threshold: .08 });
  $$('.reveal').forEach(el => vu.observe(el));

  /* Lueur qui suit la souris sur les cartes */
  $$('.card').forEach(c => c.addEventListener('pointermove', e => {
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }));

  /* ---------- Visionneuse ---------- */
  const lb = $('#lb'), lbImg = $('#lb-img'), lbCap = $('#lb-cap'), lbCount = $('#lb-count');
  const shots = $$('#gal .shot');
  const items = shots.map(b => {
    const img = $('img', b);
    return { src: img.getAttribute('src'), alt: img.alt, cap: $('.shot__cap', b).lastChild.textContent.trim() };
  });
  let cur = 0;
  const montre = (i) => {
    cur = (i + items.length) % items.length;
    const it = items[cur];
    lbImg.src = it.src; lbImg.alt = it.alt;
    lbImg.style.animation = 'none'; void lbImg.offsetWidth; lbImg.style.animation = '';
    lbCap.textContent = it.cap;
    lbCount.textContent = String(cur + 1).padStart(2, '0') + ' / ' + String(items.length).padStart(2, '0');
  };
  shots.forEach((b, i) => b.addEventListener('click', () => { montre(i); lb.showModal(); }));
  $('.lb__x', lb).addEventListener('click', () => lb.close());
  $('.lb__prev', lb).addEventListener('click', () => montre(cur - 1));
  $('.lb__next', lb).addEventListener('click', () => montre(cur + 1));
  lb.addEventListener('click', e => { if (e.target === lb || e.target.classList.contains('lb__fig')) lb.close(); });
  lb.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') montre(cur - 1);
    if (e.key === 'ArrowRight') montre(cur + 1);
  });
  let x0 = null;
  lb.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) montre(cur + (dx < 0 ? 1 : -1));
  });

  /* ---------- Demande d'audience ---------- */
  const form = $('#adm');
  const etapes = $$('.step', form);
  const puces = $$('#adm-prog li');
  const bar = $('#adm-bar');
  const prec = $('#adm-prec'), suiv = $('#adm-suiv'), envoi = $('#adm-envoi');
  const jour = $('#f-jour');
  const auj = new Date(); auj.setMinutes(auj.getMinutes() - auj.getTimezoneOffset());
  jour.min = auj.toISOString().slice(0, 10);
  let pas = 0;

  const val = (n) => (form.elements[n] && form.elements[n].value || '').trim();
  const radio = (n) => { const r = form.querySelector(`input[name="${n}"]:checked`); return r ? r.value : ''; };
  const coches = (n) => $$(`input[name="${n}"]:checked`, form).map(i => i.value);
  const dateFr = (v) => v ? new Date(v + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }) : '';

  const donnees = () => [
    ['Prénom', val('prenom')],
    ['Âge', val('age') ? val('age') + ' ans' : ''],
    ['Première séance avec vous', radio('premiere')],
    ['Expérience', radio('experience')],
    ["Ce qui m'attire", coches('pratiques').join(', ')],
    ['Mes limites', val('limites')],
    ['Jour souhaité', dateFr(val('jour'))],
    ['Moment', radio('moment')],
    ['Durée', radio('duree')]
  ].filter(([, v]) => v);

  const recap = () => {
    const dl = d.createElement('dl');
    donnees().forEach(([t, v]) => {
      const dt = d.createElement('dt'); dt.textContent = t;
      const dd = d.createElement('dd'); dd.textContent = v;
      dl.append(dt, dd);
    });
    $('#recap').replaceChildren(dl);
  };

  const erreur = (champ, msg) => {
    const f = champ.closest('.field'), p = $('.err', f);
    f.classList.toggle('is-err', !!msg);
    p.textContent = msg || ''; p.hidden = !msg;
    if (msg) champ.focus();
    return !msg;
  };
  const valide = (i) => {
    if (i !== 0) return true;
    const pr = form.elements.prenom, ag = form.elements.age;
    const okP = erreur(pr, val('prenom') ? '' : 'Dites-moi comment vous appeler.');
    if (!okP) return false;
    const a = parseInt(val('age'), 10);
    if (!a) return erreur(ag, 'Indiquez votre âge.');
    if (a < 18) return erreur(ag, 'Ce site est réservé aux personnes majeures.');
    if (a > 99) return erreur(ag, 'Indiquez un âge valide.');
    return erreur(ag, '');
  };

  const montrePas = (i, defile = true) => {
    pas = i;
    etapes.forEach((s, j) => s.classList.toggle('is-on', j === i));
    puces.forEach((p, j) => { p.classList.toggle('is-on', j === i); p.classList.toggle('is-done', j < i); });
    bar.style.setProperty('--p', ((i + 1) / etapes.length * 100) + '%');
    prec.hidden = i === 0;
    suiv.hidden = i === etapes.length - 1;
    envoi.hidden = i !== etapes.length - 1;
    if (i === etapes.length - 1) recap();
    if (defile) {
      const top = $('.frame').getBoundingClientRect().top;
      if (top < 0 || top > innerHeight * .5) $('.frame').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    }
  };
  suiv.addEventListener('click', () => { if (valide(pas)) montrePas(pas + 1); });
  prec.addEventListener('click', () => montrePas(pas - 1));
  form.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.type !== 'checkbox' && pas < etapes.length - 1) {
      e.preventDefault(); suiv.click();
    }
  });
  form.addEventListener('input', e => {
    const f = e.target.closest('.field');
    if (f && f.classList.contains('is-err')) { f.classList.remove('is-err'); const p = $('.err', f); if (p) p.hidden = true; }
    if (e.target.id === 'f-majeur') { $('#err-majeur').hidden = true; $('#check-majeur').classList.remove('is-err'); }
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (pas !== etapes.length - 1) return;
    if (!valide(0)) { montrePas(0); return; }
    if (!$('#f-majeur').checked) {
      $('#err-majeur').hidden = false; $('#check-majeur').classList.add('is-err'); $('#f-majeur').focus();
      return;
    }
    const lignes = ['Bonjour Lady Dessire, je vous écris depuis votre site.', ''];
    donnees().forEach(([t, v]) => lignes.push(`${t}${nb}: ${v}`));
    if (val('message')) lignes.push('', val('message'));
    lignes.push('', `Je confirme avoir 18${nb}ans ou plus.`);
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(lignes.join('\n'))}`, '_blank', 'noopener');
  });
  montrePas(0, false);

  /* ---------- Mentions légales ---------- */
  const legal = $('#legal');
  $('#ouvrir-legal').addEventListener('click', () => legal.showModal());
  $('.legal__x', legal).addEventListener('click', () => legal.close());
  legal.addEventListener('click', e => { if (e.target === legal) legal.close(); });
})();
