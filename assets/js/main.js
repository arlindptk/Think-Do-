/* ===== LOADER ===== */
window.addEventListener('load', () => {
  const tl = gsap.timeline();
  tl.to('#loader .bar', { width: '100%', duration: 1.4, ease: 'power3.inOut' })
    .to('#loader', { yPercent: -100, duration: 1, ease: 'power3.inOut', delay: .2 })
    .set('#loader', { display: 'none' })
    .from('header', { y: -40, opacity: 0, duration: .8, ease: 'power3.out' }, '-=.6');

  initSite();
});

/* ===== Main init (after loader) ===== */
function initSite(){
  gsap.registerPlugin(ScrollTrigger);
  initVideoAutoplay();
  initMobileMenu();

  // ===== HERO HEADLINE intro =====
  gsap.from('.hero-headline .mask-line > span', {
    yPercent: 105, duration: 1.4, stagger: .12, ease: 'power4.out', delay: .1
  });
  gsap.fromTo('.hero-headline .reveal, #hero .reveal',
    { y: 30, opacity: 0 },
    { y: 0, opacity: 1, duration: 1, stagger: .08, ease: 'power3.out', delay: .8 }
  );

  // ===== HERO video transform on scroll =====
  gsap.to('#hero-video-wrap', {
    scale: 0.78,
    borderRadius: 40,
    yPercent: -8,
    ease: 'none',
    scrollTrigger: {
      trigger: '#hero',
      start: 'top top',
      end: 'bottom top',
      scrub: 1
    }
  });

  // ===== Marquees =====
  function startMarquee(id, speed){
    const track = document.querySelector(`#${id} .marquee-track`);
    if (!track) return;
    // Duplicate to make a seamless loop
    track.innerHTML += track.innerHTML;
    const distance = track.scrollWidth / 2;
    gsap.to(track, {
      x: -distance,
      duration: speed,
      ease: 'none',
      repeat: -1
    });
  }
  startMarquee('marquee-1', 30);
  startMarquee('marquee-2', 22);

  // ===== Generic reveals (left/right slide on section enter) =====
  gsap.utils.toArray('.reveal').forEach((el, idx) => {
    const classList = (el.className || '').toString();
    const inRightColumn = classList.includes('md:col-start-7') || classList.includes('ml-auto');
    const fromRight = inRightColumn || idx % 2 === 1;
    const fromX = fromRight ? 90 : -90;
    gsap.fromTo(el,
      { x: fromX, opacity: 0 },
      {
        x: 0, opacity: 1, duration: 1.1, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 85%' }
      }
    );
  });

  // ===== Word-level reveal for manifesto (preserves nested HTML) =====
  function splitWordsPreservingHTML(root){
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    const textNodes = [];
    let n;
    while ((n = walker.nextNode())) textNodes.push(n);
    textNodes.forEach(node => {
      const parts = node.textContent.split(/(\s+)/);
      if (parts.length === 1 && !parts[0].trim()) return;
      const frag = document.createDocumentFragment();
      parts.forEach(p => {
        if (p === '') return;
        if (/^\s+$/.test(p)) {
          frag.appendChild(document.createTextNode(p));
        } else {
          const outer = document.createElement('span');
          outer.className = 'word';
          outer.style.display = 'inline-block';
          outer.style.overflow = 'hidden';
          outer.style.verticalAlign = 'top';
          outer.style.lineHeight = 'inherit';
          const inner = document.createElement('span');
          inner.style.display = 'inline-block';
          inner.style.willChange = 'transform';
          inner.textContent = p;
          outer.appendChild(inner);
          frag.appendChild(outer);
        }
      });
      node.parentNode.replaceChild(frag, node);
    });
  }

  document.querySelectorAll('.reveal-words').forEach(el => {
    splitWordsPreservingHTML(el);
    gsap.from(el.querySelectorAll('.word > span'), {
      yPercent: 110, duration: 1, stagger: .025, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 80%' }
    });
  });

  // ===== Mask headline reveal =====
  document.querySelectorAll('.mask-headline').forEach(h => {
    const lines = h.innerHTML.split(/<br\s*\/?>/i);
    h.innerHTML = lines.map(l => `<span class="mask-line"><span class="block">${l.trim()}</span></span>`).join('');
    gsap.from(h.querySelectorAll('.mask-line > span'), {
      yPercent: 110, duration: 1.2, stagger: .12, ease: 'power4.out',
      scrollTrigger: { trigger: h, start: 'top 80%' }
    });
  });

  // ===== Scene images slide in from sides =====
  gsap.utils.toArray('.scene-img').forEach(img => {
    const dir = img.dataset.direction === 'right' ? 1 : -1;
    gsap.fromTo(img,
      { x: 100 * dir, opacity: 0 },
      {
        x: 0, opacity: 1, duration: 1.4, ease: 'power3.out',
        scrollTrigger: { trigger: img, start: 'top 80%' }
      }
    );
    // gentle parallax
    gsap.to(img, {
      y: -60,
      ease: 'none',
      scrollTrigger: {
        trigger: img,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1
      }
    });
  });

  // ===== Parallax body images (floaty, blob, etc) =====
  gsap.utils.toArray('.floaty').forEach(el => {
    gsap.to(el, {
      y: -40,
      ease: 'none',
      scrollTrigger: {
        trigger: el,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1.2
      }
    });
  });

  // ===== Sticky big section numbers (subtle) =====
  gsap.utils.toArray('.scenenum').forEach(n => {
    gsap.from(n, {
      scale: 0.8, opacity: 0, duration: 1.4, ease: 'power3.out',
      scrollTrigger: { trigger: n, start: 'top 85%' }
    });
  });

  // ===== Steps stagger (alternating sides) =====
  gsap.utils.toArray('.step').forEach((step, idx) => {
    gsap.from(step, {
      x: idx % 2 === 0 ? -70 : 70,
      opacity: 0,
      duration: 1,
      ease: 'power3.out',
      scrollTrigger: { trigger: step, start: 'top 85%' }
    });
  });

  // ===== Smooth anchors =====
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      if (id.length > 1) {
        const t = document.querySelector(id);
        if (t) {
          e.preventDefault();
          window.scrollTo({ top: t.offsetTop - 60, behavior: 'smooth' });
        }
      }
    });
  });

  ScrollTrigger.refresh();
}

/** Lecture auto fiable sur iOS/Safari : muted + playsInline + play() programmatique */
function initVideoAutoplay(){
  const videos = document.querySelectorAll('video');
  if (!videos.length) return;

  const kick = (v) => {
    v.muted = true;
    v.defaultMuted = true;
    v.playsInline = true;
    v.setAttribute('playsinline', '');
    v.setAttribute('webkit-playsinline', '');
    v.loop = true;
    const p = v.play();
    if (p !== undefined && typeof p.catch === 'function') p.catch(() => {});
  };

  videos.forEach(kick);

  requestAnimationFrame(() => videos.forEach(kick));
  setTimeout(() => videos.forEach(kick), 250);

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) kick(e.target);
      });
    },
    { threshold: 0.05, rootMargin: '80px 0px' }
  );
  videos.forEach((v) => io.observe(v));

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) videos.forEach(kick);
  });
}

function initMobileMenu(){
  const menu = document.getElementById('mobile-menu');
  const toggle = document.getElementById('mobile-menu-toggle');
  if (!menu || !toggle) return;

  const closeMenu = () => {
    menu.classList.remove('is-open');
    menu.setAttribute('aria-hidden', 'true');
    toggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };

  const openMenu = () => {
    menu.classList.add('is-open');
    menu.setAttribute('aria-hidden', 'false');
    toggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  };

  toggle.addEventListener('click', () => {
    if (menu.classList.contains('is-open')) closeMenu();
    else openMenu();
  });

  menu.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeMenu();
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth >= 768) closeMenu();
  });
}

/* ensure resize refresh */
window.addEventListener('resize', () => { if (window.ScrollTrigger) ScrollTrigger.refresh(); });
