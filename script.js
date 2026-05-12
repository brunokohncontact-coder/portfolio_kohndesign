/* ============================================================
   GABRIELA ROSSI — interações
   - reveals em scroll (IntersectionObserver)
   - hero title reveal
   - header densidade no scroll
   - lightbox para imagens
   ============================================================ */

(() => {
  'use strict';

  /* ---------- enable JS-driven hides ASAP ---------- */
  document.documentElement.classList.add('js-ready');

  /* ---------- intro loader (somente na primeira visita da sessão) ---------- */
  const intro = document.querySelector('[data-intro]');
  if (intro) {
    let alreadySeen = false;
    try { alreadySeen = sessionStorage.getItem('gr-intro-seen') === '1'; } catch (e) {}
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (alreadySeen) {
      intro.classList.add('is-skip');
    } else {
      document.body.classList.add('is-intro-active');
      const dismiss = () => {
        if (intro.classList.contains('is-out')) return;
        intro.classList.add('is-out');
        document.body.classList.remove('is-intro-active');
        try { sessionStorage.setItem('gr-intro-seen', '1'); } catch (e) {}
        setTimeout(() => intro.classList.add('is-skip'), 1000);
      };
      // permitir pular com clique/tecla
      intro.addEventListener('click', dismiss);
      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') dismiss();
      }, { once: true });
      // saída automática
      setTimeout(dismiss, reducedMotion ? 200 : 2200);
    }
  }

  /* ---------- header ---------- */
  const header = document.querySelector('.site-header');
  const onScroll = () => {
    if (!header) return;
    if (window.scrollY > 24) header.classList.add('is-scrolled');
    else header.classList.remove('is-scrolled');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- reveal ---------- */
  const revealEls = document.querySelectorAll('[data-reveal], [data-zoom]');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          io.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -60px 0px'
    });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-revealed'));
  }

  /* ---------- hero reveal (imediato) ---------- */
  const reveal = (sel) => document.querySelector(sel)?.classList.add('is-revealed');
  setTimeout(() => {
    reveal('.hero-title');
    reveal('.hero-figure');
    document.querySelectorAll('.hero [data-reveal]').forEach((el) => el.classList.add('is-revealed'));
  }, 60);

  /* ---------- smooth-scroll links internos ---------- */
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const id = link.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 70;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  /* ---------- processo: pinned scroll storytelling ---------- */
  const proc = document.querySelector('.process-track');
  const isWide = () => window.matchMedia('(min-width: 901px)').matches;

  if (proc && isWide()) {
    const stages    = 4;
    const steps     = proc.querySelectorAll('.process-step');
    const ticks     = proc.querySelectorAll('.process-progress-ticks li');
    const numCur    = proc.querySelector('[data-num]');
    const fillEl    = proc.querySelector('[data-progress-fill]');

    let active = -1;
    let rafId  = 0;

    const setActive = (idx) => {
      if (idx === active) return;
      active = idx;
      [steps, ticks].forEach((set) => {
        set.forEach((el, i) => el.classList.toggle('is-active', i === idx));
      });
      if (numCur) numCur.textContent = String(idx + 1).padStart(2, '0');
    };

    const update = () => {
      rafId = 0;
      const rect      = proc.getBoundingClientRect();
      const vh        = window.innerHeight;

      // Skip work when far from viewport
      if (rect.bottom < -vh || rect.top > vh * 2) return;

      const total     = rect.height - vh;
      const scrolled  = -rect.top;
      const progress  = Math.max(0, Math.min(1, scrolled / total));

      const idx = Math.min(stages - 1, Math.max(0, Math.floor(progress * stages)));
      setActive(idx);

      if (fillEl) fillEl.style.height = (progress * 100).toFixed(2) + '%';
    };

    const requestUpdate = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(update);
    };

    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    // initial paint
    update();
  }

  /* ---------- trabalhos: scroll horizontal pinado (desktop) + carrossel nativo (mobile) ---------- */
  const worksTrack = document.querySelector('.works-track');
  const carousel   = document.querySelector('[data-works-carousel]');
  if (worksTrack && carousel) {
    const works    = carousel.querySelectorAll('.work');
    const numEl    = document.querySelector('[data-works-num]');
    const fillEl   = document.querySelector('[data-works-fill]');
    const labelEl  = document.querySelector('[data-works-label]');
    const labels   = ['Pinhão', 'Caracol', 'Maré'];
    const total    = works.length;

    let lastIdx = -1;

    const applyProgress = (progress) => {
      progress = Math.max(0, Math.min(1, progress));
      const idx = Math.min(total - 1, Math.max(0, Math.round(progress * (total - 1))));
      if (idx !== lastIdx) {
        lastIdx = idx;
        if (numEl)   numEl.textContent   = String(idx + 1).padStart(2, '0');
        if (labelEl) labelEl.textContent = labels[idx] || '';
      }
      if (fillEl) fillEl.style.width = (progress * 100).toFixed(2) + '%';
    };

    if (isWide()) {
      // --- desktop: pinned scroll horizontal ---
      let rafId = 0;
      const update = () => {
        rafId = 0;
        const rect = worksTrack.getBoundingClientRect();
        const vh = window.innerHeight;
        if (rect.bottom < -vh || rect.top > vh * 2) return;
        const range    = rect.height - vh;
        const scrolled = -rect.top;
        const progress = Math.max(0, Math.min(1, scrolled / range));
        const x = progress * (total - 1) * window.innerWidth;
        carousel.style.transform = `translate3d(${-x}px, 0, 0)`;
        applyProgress(progress);
      };
      const requestUpdate = () => {
        if (rafId) return;
        rafId = requestAnimationFrame(update);
      };
      window.addEventListener('scroll', requestUpdate, { passive: true });
      window.addEventListener('resize', requestUpdate);
      update();
    } else {
      // --- mobile: carrossel scroll-snap nativo ---
      let rafId = 0;
      const update = () => {
        rafId = 0;
        const max = carousel.scrollWidth - carousel.clientWidth;
        if (max <= 0) { applyProgress(0); return; }
        applyProgress(carousel.scrollLeft / max);
      };
      const requestUpdate = () => {
        if (rafId) return;
        rafId = requestAnimationFrame(update);
      };
      carousel.addEventListener('scroll', requestUpdate, { passive: true });
      window.addEventListener('resize', requestUpdate);
      update();
    }
  }

  /* ---------- nav (rail no desktop + pill no mobile): seção ativa por scroll ---------- */
  const railLinks = document.querySelectorAll('.rail-nav a[data-rail]');
  const pill      = document.querySelector('[data-section-pill]');
  const pillNum   = document.querySelector('[data-section-pill-num]');
  const pillLabel = document.querySelector('[data-section-pill-label]');

  const SECTION_DEFS = [
    { id: 'top',       label: 'Início'    },
    { id: 'metodo',    label: 'Método'    },
    { id: 'processo',  label: 'Processo'  },
    { id: 'trabalhos', label: 'Trabalhos' },
    { id: 'atelier',   label: 'Atelier'   },
    { id: 'contato',   label: 'Contato'   },
  ];

  if (railLinks.length || pill) {
    const sections = SECTION_DEFS
      .map((s) => ({ ...s, el: s.id === 'top' ? document.body : document.getElementById(s.id) }))
      .filter((s) => s.el);

    let lastActiveId = null;
    let pillIdle = 0;

    const setActiveSection = (id) => {
      if (id === lastActiveId) return;
      lastActiveId = id;

      // Rail nav (desktop)
      railLinks.forEach((a) => a.classList.toggle('is-active', a.dataset.rail === id));

      // Pill (mobile)
      if (pill && pillNum && pillLabel) {
        const idx = sections.findIndex((s) => s.id === id);
        const sec = sections[idx] || sections[0];
        pillNum.textContent   = String(idx + 1).padStart(2, '0');
        pillLabel.textContent = sec.label;
      }
    };

    const showPill = () => {
      if (!pill) return;
      pill.classList.remove('is-leaving');
      pill.classList.add('is-visible');
      clearTimeout(pillIdle);
      pillIdle = setTimeout(() => {
        pill.classList.remove('is-visible');
        pill.classList.add('is-leaving');
      }, 1800);
    };

    const updateNav = () => {
      const y = window.scrollY + window.innerHeight * 0.35;
      let current = 'top';
      sections.forEach((s) => {
        if (s.id === 'top') return;
        const top = s.el.getBoundingClientRect().top + window.scrollY;
        if (y >= top) current = s.id;
      });
      setActiveSection(current);
      showPill();
    };

    let railRaf = 0;
    const requestNav = () => {
      if (railRaf) return;
      railRaf = requestAnimationFrame(() => { railRaf = 0; updateNav(); });
    };

    window.addEventListener('scroll', requestNav, { passive: true });
    window.addEventListener('resize', requestNav);
    updateNav();
  }

  /* ---------- magnetic CTAs ---------- */
  const magnets = document.querySelectorAll('[data-magnetic]');
  magnets.forEach((el) => {
    const inner = el.querySelector('.cta-inner') || el;
    const strength = 0.32;
    let raf = 0;

    const move = (e) => {
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) * strength;
      const dy = (e.clientY - cy) * strength;
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
        if (inner !== el) inner.style.transform = `translate3d(${dx * 0.4}px, ${dy * 0.4}px, 0)`;
      });
    };

    const reset = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.transform = '';
        if (inner !== el) inner.style.transform = '';
      });
    };

    el.addEventListener('mousemove', move);
    el.addEventListener('mouseleave', reset);
  });

  /* ---------- count-up nos números do atelier ---------- */
  const counters = document.querySelectorAll('[data-count]');
  if (counters.length && 'IntersectionObserver' in window) {
    const easeOut = (t) => 1 - Math.pow(1 - t, 3);

    const animate = (el) => {
      const target  = Number(el.dataset.count);
      const prefix  = el.dataset.prefix || '';
      const suffix  = el.dataset.suffix || '';
      const duration = 1400;
      const start   = performance.now();

      const tick = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const v = Math.round(target * easeOut(t));
        el.textContent = prefix + (target >= 10 && v < 10 ? '0' + v : v) + suffix;
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };

    const cIO = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animate(entry.target);
          cIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });

    counters.forEach((c) => cIO.observe(c));
  }

  /* ---------- word stagger ---------- */
  const staggers = document.querySelectorAll('[data-stagger]');
  staggers.forEach((el) => {
    // assign --i index to each word span (including those inside <em>)
    const spans = el.querySelectorAll(':scope > span, :scope > em > span');
    spans.forEach((s, i) => s.style.setProperty('--i', i));
  });

  if (staggers.length && 'IntersectionObserver' in window) {
    const sIO = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          sIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.25, rootMargin: '0px 0px -10% 0px' });

    staggers.forEach((el) => sIO.observe(el));
  }

  /* ---------- lightbox ---------- */
  const lb         = document.querySelector('.lightbox');
  const lbImg      = lb?.querySelector('img');
  const lbCaption  = lb?.querySelector('figcaption');
  const lbClose    = lb?.querySelector('.lightbox-close');
  const triggers   = document.querySelectorAll('[data-lightbox]');

  const openLightbox = (figure) => {
    if (!lb || !lbImg) return;
    const img = figure.querySelector('img');
    const cap = figure.querySelector('figcaption');
    if (!img) return;
    lbImg.src = img.src;
    lbImg.alt = img.alt || '';
    if (lbCaption) lbCaption.textContent = cap ? cap.textContent.trim() : '';
    lb.classList.add('is-open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = () => {
    if (!lb) return;
    lb.classList.remove('is-open');
    lb.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  triggers.forEach((fig) => {
    fig.addEventListener('click', () => openLightbox(fig));
    fig.setAttribute('tabindex', '0');
    fig.setAttribute('role', 'button');
    fig.setAttribute('aria-label', 'Ampliar imagem');
    fig.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(fig);
      }
    });
  });

  lbClose?.addEventListener('click', closeLightbox);
  lb?.addEventListener('click', (e) => {
    if (e.target === lb) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
  });

  /* ---------- custom cursor (com estados contextuais) ---------- */
  const cursor = document.querySelector('.cursor');
  const cursorRing  = cursor?.querySelector('.cursor-ring');
  const cursorLabel = cursor?.querySelector('.cursor-label');
  const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (cursor && hasFinePointer) {
    document.body.classList.add('cursor-active');

    let cx = window.innerWidth / 2;
    let cy = window.innerHeight / 2;
    let tx = cx, ty = cy;
    let raf = 0;

    const render = () => {
      cx += (tx - cx) * 0.22;
      cy += (ty - cy) * 0.22;
      cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      if (Math.abs(tx - cx) > 0.1 || Math.abs(ty - cy) > 0.1) {
        raf = requestAnimationFrame(render);
      } else {
        raf = 0;
      }
    };

    const setPos = (x, y) => {
      tx = x; ty = y;
      if (!raf) raf = requestAnimationFrame(render);
    };

    window.addEventListener('mousemove', (e) => {
      if (!cursor.classList.contains('is-ready')) cursor.classList.add('is-ready');
      setPos(e.clientX, e.clientY);
    });

    window.addEventListener('mouseleave', () => cursor.classList.remove('is-ready'));
    window.addEventListener('mouseenter', () => cursor.classList.add('is-ready'));

    // Estados contextuais por hover
    const setCursorState = (state, label = '') => {
      cursor.classList.remove('is-link', 'is-image', 'is-drag');
      if (state) cursor.classList.add(state);
      if (cursorLabel) cursorLabel.textContent = label;
    };

    // Links e CTAs → estado "link"
    document.querySelectorAll('a, button, [data-magnetic]').forEach((el) => {
      el.addEventListener('mouseenter', () => setCursorState('is-link'));
      el.addEventListener('mouseleave', () => setCursorState(null));
    });

    const worksStage = document.querySelector('.works-stage');

    // Imagens com lightbox → "Ampliar"
    document.querySelectorAll('[data-lightbox]').forEach((el) => {
      el.addEventListener('mouseenter', () => setCursorState('is-image', 'Ampliar'));
      el.addEventListener('mouseleave', (e) => {
        // se ainda estamos dentro do works-stage, restaura o "Arraste"
        if (worksStage && worksStage.contains(e.relatedTarget)) {
          setCursorState('is-drag', 'Arraste');
        } else {
          setCursorState(null);
        }
      });
    });

    // Carrossel de trabalhos → "Arraste"
    if (worksStage) {
      worksStage.addEventListener('mouseenter', () => setCursorState('is-drag', 'Arraste'));
      worksStage.addEventListener('mouseleave', () => setCursorState(null));
    }
  }

  /* ---------- desenho de traços SVG (rAF, robusto) ---------- */
  const drawStrokeOnView = (containerEl, pathEl, dur = 1400, threshold = 0.4) => {
    if (!containerEl || !pathEl) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let started = false;
    const easeOut = (t) => 1 - Math.pow(1 - t, 3);

    const draw = () => {
      if (started) return;
      started = true;
      if (reduced) {
        pathEl.style.strokeDashoffset = '0';
        return;
      }
      const t0 = performance.now();
      const tick = (now) => {
        const t = Math.min(1, (now - t0) / dur);
        const offset = 100 * (1 - easeOut(t));
        pathEl.style.strokeDashoffset = offset.toFixed(2);
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            draw();
            io.unobserve(entry.target);
          }
        });
      }, { threshold });
      io.observe(containerEl);
    } else {
      draw();
    }
  };

  drawStrokeOnView(
    document.querySelector('[data-signature]'),
    document.querySelector('[data-sig-path]'),
    1400, 0.4
  );

  drawStrokeOnView(
    document.querySelector('[data-foot-mark]'),
    document.querySelector('[data-foot-rule]'),
    1800, 0.3
  );

  /* ---------- formulário de encomenda (validação inline + estado de sucesso) ---------- */
  const form = document.querySelector('[data-contact-form]');
  if (form) {
    const fields = {
      nome:     form.querySelector('[data-field="nome"]'),
      email:    form.querySelector('[data-field="email"]'),
      tipo:     form.querySelector('[data-field="tipo"]'),
      mensagem: form.querySelector('[data-field="mensagem"]'),
    };
    const errs = {
      nome:  form.querySelector('[data-error-for="nome"]'),
      email: form.querySelector('[data-error-for="email"]'),
      tipo:  form.querySelector('[data-error-for="tipo"]'),
    };
    const counter = form.querySelector('[data-counter]');
    const textarea = form.querySelector('[name="mensagem"]');
    const successHref = form.querySelector('[data-success-href]');
    const successOpen = form.querySelector('[data-success-open]');
    const successReset = form.querySelector('[data-success-reset]');

    const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    const setError = (key, msg) => {
      if (!fields[key]) return;
      fields[key].classList.toggle('has-error', !!msg);
      if (errs[key]) errs[key].textContent = msg || '';
    };

    const validateField = (key) => {
      const input = form.querySelector(`[name="${key}"]`);
      if (!input) return true;
      const v = (input.value || '').trim();
      if (key === 'nome') {
        if (!v) return setError('nome', 'Como devo te chamar?'), false;
        if (v.length < 2) return setError('nome', 'Nome muito curto.'), false;
      }
      if (key === 'email') {
        if (!v) return setError('email', 'Preciso de um e-mail para responder.'), false;
        if (!EMAIL_RE.test(v)) return setError('email', 'Esse e-mail não parece válido.'), false;
      }
      if (key === 'tipo') {
        if (!v) return setError('tipo', 'Escolha uma tipologia para começarmos.'), false;
      }
      setError(key, '');
      return true;
    };

    // valida no blur (depois que usuário sai do campo)
    ['nome', 'email', 'tipo'].forEach((key) => {
      const input = form.querySelector(`[name="${key}"]`);
      if (!input) return;
      input.addEventListener('blur', () => {
        if (input.value || fields[key].classList.contains('has-error')) {
          validateField(key);
        }
      });
      // limpa o erro no input se usuário começa a corrigir
      input.addEventListener('input', () => {
        if (fields[key].classList.contains('has-error')) {
          validateField(key);
        }
      });
    });

    // contador de caracteres
    if (counter && textarea) {
      const max = parseInt(textarea.getAttribute('maxlength') || '800', 10);
      const updateCounter = () => {
        const len = textarea.value.length;
        counter.textContent = `${len} / ${max}`;
        counter.classList.toggle('is-warn', len > max * 0.85);
      };
      textarea.addEventListener('input', updateCounter);
      updateCounter();
    }

    let lastMailto = '';

    const buildMailto = () => {
      const data = new FormData(form);
      const nome     = (data.get('nome')     || '').toString().trim();
      const email    = (data.get('email')    || '').toString().trim();
      const tipo     = (data.get('tipo')     || '').toString().trim();
      const mensagem = (data.get('mensagem') || '').toString().trim();

      const tipoLabel = {
        mesa:      'Mesa',
        banco:     'Banco / cadeira',
        aparador:  'Aparador / console',
        estante:   'Estante / livreira',
        cama:      'Cama',
        outro:     'Outro projeto',
      }[tipo] || (tipo || 'Peça por encomenda');

      const subject = `Encomenda — ${tipoLabel}${nome ? ' · ' + nome : ''}`;
      const lines = [
        'Olá, Gabriela.',
        '',
        `Meu nome é ${nome || '—'} (${email || 'sem e-mail informado'}).`,
        `Gostaria de conversar sobre uma encomenda: ${tipoLabel}.`,
        '',
        mensagem || '(sem detalhes adicionais por enquanto)',
        '',
        '— Enviado pelo site',
      ];
      const body = lines.join('\n');

      return `mailto:atelier@gabrielarossi.com.br`
           + `?subject=${encodeURIComponent(subject)}`
           + `&body=${encodeURIComponent(body)}`;
    };

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      // valida todos os campos required de uma vez
      const okNome  = validateField('nome');
      const okEmail = validateField('email');
      const okTipo  = validateField('tipo');
      if (!(okNome && okEmail && okTipo)) {
        // foca o primeiro inválido
        const firstBad = ['nome', 'email', 'tipo'].find((k) => !fields[k]?.classList.contains('has-error') ? false : true);
        if (firstBad) form.querySelector(`[name="${firstBad}"]`)?.focus();
        return;
      }

      lastMailto = buildMailto();
      if (successHref) successHref.textContent = lastMailto;

      form.classList.add('is-sent');
      // scroll suave até o topo do form pro usuário ver a confirmação
      form.scrollIntoView({ behavior: 'smooth', block: 'center' });
      // abre o cliente de e-mail
      window.location.href = lastMailto;
    });

    // "abrir aqui de novo" — reabre o mailto previamente composto
    successOpen?.addEventListener('click', () => {
      if (lastMailto) window.location.href = lastMailto;
    });

    // "enviar outra mensagem" — reseta o form
    successReset?.addEventListener('click', () => {
      form.reset();
      Object.values(fields).forEach((f) => f?.classList.remove('has-error'));
      Object.values(errs).forEach((e) => { if (e) e.textContent = ''; });
      if (counter) {
        counter.textContent = '0 / 800';
        counter.classList.remove('is-warn');
      }
      form.classList.remove('is-sent');
      lastMailto = '';
      form.querySelector('[name="nome"]')?.focus();
    });
  }

  /* ---------- materiais interativos (Método) ---------- */
  const materialButtons = document.querySelectorAll('.material');
  const materialDetail  = document.querySelector('.material-detail');
  if (materialButtons.length && materialDetail) {
    const detailNodes = {
      origem: materialDetail.querySelector('[data-detail="origem"]'),
      cor:    materialDetail.querySelector('[data-detail="cor"]'),
      dens:   materialDetail.querySelector('[data-detail="dens"]'),
      uso:    materialDetail.querySelector('[data-detail="uso"]'),
    };

    const setMaterial = (btn) => {
      if (btn.classList.contains('is-active')) return;
      materialButtons.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');

      // breve flicker pra indicar mudança de conteúdo
      materialDetail.classList.add('is-changing');
      const ds = btn.dataset;
      detailNodes.origem.textContent = ds.origem || '—';
      detailNodes.cor.textContent    = ds.cor    || '—';
      detailNodes.dens.textContent   = ds.dens   || '—';
      detailNodes.uso.textContent    = ds.uso    || '—';
      // tira o flicker no próximo frame para reanimar
      requestAnimationFrame(() => {
        requestAnimationFrame(() => materialDetail.classList.remove('is-changing'));
      });
    };

    materialButtons.forEach((btn) => {
      btn.addEventListener('mouseenter', () => setMaterial(btn));
      btn.addEventListener('focus',      () => setMaterial(btn));
      btn.addEventListener('click',      () => setMaterial(btn));
    });
  }

  /* ---------- scroll progress strip ---------- */
  const scrollFill = document.querySelector('[data-scroll-fill]');
  if (scrollFill) {
    let spRaf = 0;
    const updateScrollProgress = () => {
      spRaf = 0;
      const docH = Math.max(
        document.body.scrollHeight,
        document.documentElement.scrollHeight
      ) - window.innerHeight;
      const progress = docH > 0 ? Math.min(1, Math.max(0, window.scrollY / docH)) : 0;
      scrollFill.style.width = (progress * 100).toFixed(2) + '%';
    };
    const requestScrollProgress = () => {
      if (spRaf) return;
      spRaf = requestAnimationFrame(updateScrollProgress);
    };
    window.addEventListener('scroll', requestScrollProgress, { passive: true });
    window.addEventListener('resize', requestScrollProgress);
    updateScrollProgress();
  }

  /* ---------- parallax suave em imagens-chave ---------- */
  const parallaxEls = document.querySelectorAll('[data-parallax]');
  if (parallaxEls.length && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    // Envolve o <img> num wrapper que recebe o transform (não conflita com a reveal-scale do img)
    parallaxEls.forEach((el) => {
      const img = el.querySelector('img');
      if (!img || img.parentElement.classList.contains('parallax-inner')) return;
      const wrap = document.createElement('span');
      wrap.className = 'parallax-inner';
      img.parentNode.insertBefore(wrap, img);
      wrap.appendChild(img);
    });

    let pRaf = 0;

    const updateParallax = () => {
      pRaf = 0;
      const vh = window.innerHeight;
      parallaxEls.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.bottom < -100 || rect.top > vh + 100) return;
        const strength = parseFloat(el.dataset.parallax) || 0.1;
        const elCenter = rect.top + rect.height / 2;
        const delta = (elCenter - vh / 2);
        const offset = -delta * strength;
        const inner = el.querySelector('.parallax-inner');
        if (inner) inner.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
      });
    };

    const requestParallax = () => {
      if (pRaf) return;
      pRaf = requestAnimationFrame(updateParallax);
    };

    window.addEventListener('scroll', requestParallax, { passive: true });
    window.addEventListener('resize', requestParallax);
    updateParallax();
  }

})();
