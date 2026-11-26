(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const burger = document.getElementById('burgerBtn');
  const drawer = document.getElementById('mobDrawer');
  burger?.addEventListener('click', () => {
    const open = drawer?.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', String(!!open));
  });
  drawer?.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => drawer.classList.remove('is-open'));
  });

  const makePlaceholder = (title = 'MODUL') => {
    const safe = String(title).replace(/[<>&"']/g, '');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500">
      <rect width="800" height="500" fill="#EDF1F7"/>
      <circle cx="660" cy="110" r="160" fill="#4F46E5" opacity="0.14"/>
      <text x="48" y="265" fill="#0B1120" font-family="sans-serif" font-size="36" font-weight="700">${safe}</text>
    </svg>`;
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  };

  document.querySelectorAll('img[data-fallback]').forEach((img) => {
    img.addEventListener('error', () => {
      if (img.dataset.fbDone) return;
      img.dataset.fbDone = '1';
      img.src = makePlaceholder(img.dataset.fallback);
    });
  });

  const filterPills = document.querySelectorAll('.pill[data-filter]');
  const searchInput = document.getElementById('filterSearch');
  const filterCards = document.querySelectorAll('.card[data-cat]');
  let activeCat = 'all';

  const applyFilter = () => {
    const q = (searchInput?.value || '').trim().toLowerCase();
    const visible = [];
    filterCards.forEach((c) => {
      const catOk = activeCat === 'all' || c.dataset.cat === activeCat;
      const textOk = !q || c.textContent.toLowerCase().includes(q);
      const show = catOk && textOk;
      c.classList.toggle('is-hidden', !show);
      if (show) visible.push(c);
    });
    if (!prefersReducedMotion && typeof gsap !== 'undefined' && visible.length) {
      gsap.fromTo(visible, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.35, stagger: 0.04, overwrite: 'auto', clearProps: 'transform' });
    }
  };

  filterPills.forEach((p) => {
    p.addEventListener('click', () => {
      activeCat = p.dataset.filter || 'all';
      filterPills.forEach((x) => x.classList.toggle('is-active', x === p));
      applyFilter();
    });
  });
  searchInput?.addEventListener('input', applyFilter);

  const simShell = document.getElementById('simShell');
  if (simShell) {
    const tasks = [
      {
        step: 'Задание 1 из 3 · CSS Layout',
        code: `.grid {\n  display: grid;\n  /* Сделайте 3 равные колонки */\n}`,
        question: 'Какое свойство создаст 3 одинаковые колонки?',
        options: ['grid-template-columns: repeat(3, 1fr);', 'flex-direction: 3-columns;', 'columns: 33% 33% 33%;'],
        correct: 0,
        explain: 'Верно! repeat(3, 1fr) делит контейнер на 3 равные доли.',
      },
      {
        step: 'Задание 2 из 3 · JavaScript',
        code: `const scores = [80, 95, 100];\n// Оставьте оценки >= 90`,
        question: 'Какой метод массива вернёт только оценки 90 и выше?',
        options: ['scores.map(x => x >= 90)', 'scores.filter(x => x >= 90)', 'scores.reduce(x => x >= 90)'],
        correct: 1,
        explain: 'Точно! filter() возвращает новый массив с элементами, прошедшими проверку.',
      },
      {
        step: 'Задание 3 из 3 · Motion & 60fps',
        code: `gsap.to('.card', {\n  /* Анимация без reflow */\n});`,
        question: 'Какие свойства анимируются на GPU без пересчёта макета?',
        options: ['width и margin-top', 'transform и opacity', 'top и left'],
        correct: 1,
        explain: 'Отлично! transform и opacity работают на уровне композитинга.',
      },
    ];

    let idx = 0;
    let solved = 0;
    const stepEl = document.getElementById('simStep');
    const scoreEl = document.getElementById('simScore');
    const barEl = document.getElementById('simBar');
    const codeEl = document.getElementById('simCode');
    const qEl = document.getElementById('simQuestion');
    const optsEl = document.getElementById('simOpts');
    const fbEl = document.getElementById('simFeedback');
    const nextBtn = document.getElementById('simNext');

    const renderTask = () => {
      const t = tasks[idx];
      stepEl.textContent = t.step;
      scoreEl.textContent = `Решено: ${solved} / ${tasks.length}`;
      barEl.style.width = `${((idx + 1) / tasks.length) * 100}%`;
      codeEl.textContent = t.code;
      qEl.textContent = t.question;
      fbEl.textContent = '';
      nextBtn.style.display = 'none';

      optsEl.innerHTML = t.options
        .map((opt, i) => `<button type="button" class="sim-opt" data-idx="${i}">${opt}</button>`)
        .join('');

      optsEl.querySelectorAll('.sim-opt').forEach((btn) => {
        btn.addEventListener('click', () => {
          const picked = Number(btn.dataset.idx);
          const ok = picked === t.correct;
          optsEl.querySelectorAll('.sim-opt').forEach((b) => b.classList.remove('is-ok', 'is-bad'));
          btn.classList.add(ok ? 'is-ok' : 'is-bad');
          fbEl.textContent = ok ? t.explain : 'Попробуйте другой вариант.';
          fbEl.style.color = ok ? '#059669' : '#DC2626';
          if (ok) {
            if (!btn.dataset.counted) {
              solved = Math.min(tasks.length, solved + 1);
              btn.dataset.counted = '1';
              scoreEl.textContent = `Решено: ${solved} / ${tasks.length}`;
            }
            nextBtn.style.display = 'inline-flex';
            nextBtn.textContent = idx < tasks.length - 1 ? 'Следующее задание →' : 'Пройти заново';
          }
        });
      });
    };

    nextBtn?.addEventListener('click', () => {
      if (idx < tasks.length - 1) idx++;
      else { idx = 0; solved = 0; }
      renderTask();
    });

    renderTask();
  }

  const caseModal = document.getElementById('caseModal');
  if (caseModal) {
    document.querySelectorAll('[data-case-title]').forEach((card) => {
      card.addEventListener('click', () => {
        document.getElementById('caseImg').src = card.dataset.caseImg || '';
        document.getElementById('caseTitle').textContent = card.dataset.caseTitle || '';
        document.getElementById('caseAuthor').textContent = card.dataset.caseAuthor || '';
        document.getElementById('caseDesc').textContent = card.dataset.caseDesc || '';
        caseModal.classList.add('is-open');
        caseModal.setAttribute('aria-hidden', 'false');
        if (!prefersReducedMotion && typeof gsap !== 'undefined') {
          gsap.fromTo(caseModal, { opacity: 0 }, { opacity: 1, duration: 0.25 });
        } else {
          caseModal.style.opacity = '1';
        }
      });
    });

    const closeCase = () => {
      caseModal.classList.remove('is-open');
      caseModal.setAttribute('aria-hidden', 'true');
      caseModal.style.opacity = '0';
    };
    caseModal.querySelectorAll('[data-close-case]').forEach((el) => el.addEventListener('click', closeCase));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeCase(); });
  }

  let billingMode = 'full';
  let promoApplied = false;

  const updatePrices = () => {
    document.querySelectorAll('[data-full]').forEach((el) => {
      const base = Number(billingMode === 'full' ? el.dataset.full : el.dataset.split);
      const finalVal = promoApplied ? Math.round(base * 0.9) : base;
      el.textContent = billingMode === 'full'
        ? `${finalVal.toLocaleString('ru-RU')} ₽`
        : `${finalVal.toLocaleString('ru-RU')} ₽/мес`;
    });
  };

  document.querySelectorAll('[data-billing]').forEach((btn) => {
    btn.addEventListener('click', () => {
      billingMode = btn.dataset.billing || 'full';
      document.querySelectorAll('[data-billing]').forEach((b) => b.classList.toggle('is-active', b === btn));
      updatePrices();
    });
  });

  document.getElementById('promoApply')?.addEventListener('click', () => {
    const code = (document.getElementById('promoInput')?.value || '').trim().toUpperCase();
    const msg = document.getElementById('promoMsg');
    if (code === 'MODUL10') {
      promoApplied = true;
      updatePrices();
      if (msg) { msg.textContent = 'Промокод MODUL10 активирован (−10%)'; msg.style.color = '#059669'; }
    } else if (msg) {
      msg.textContent = 'Попробуйте промокод MODUL10';
      msg.style.color = '#DC2626';
    }
  });

  document.getElementById('enrollForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const st = document.getElementById('enrollStatus');
    if (st) {
      st.textContent = 'Заявка принята! Доступ к 2 вводным урокам отправлен.';
      st.style.color = '#059669';
    }
    e.target.reset();
  });

  document.querySelectorAll('.faq-q').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const panel = item?.querySelector('.faq-a');
      if (!item || !panel) return;
      const open = item.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', String(open));
      panel.style.maxHeight = open ? `${panel.scrollHeight}px` : '0px';
    });
  });

  if (prefersReducedMotion || typeof gsap === 'undefined') return;
  gsap.registerPlugin(ScrollTrigger);

  gsap.to('.scroll-progress', {
    scaleX: 1,
    ease: 'none',
    scrollTrigger: { trigger: document.documentElement, start: 'top top', end: 'bottom bottom', scrub: true },
  });

  gsap.utils.toArray('.reveal').forEach((el) => {
    gsap.fromTo(
      el,
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.65, ease: 'power3.out', clearProps: 'transform', scrollTrigger: { trigger: el, start: 'top 92%', once: true } }
    );
  });

  document.querySelectorAll('.magnetic').forEach((btn) => {
    const xTo = gsap.quickTo(btn, 'x', { duration: 0.35, ease: 'power3.out' });
    const yTo = gsap.quickTo(btn, 'y', { duration: 0.35, ease: 'power3.out' });
    btn.addEventListener('mousemove', (e) => {
      const r = btn.getBoundingClientRect();
      xTo((e.clientX - r.left - r.width / 2) * 0.22);
      yTo((e.clientY - r.top - r.height / 2) * 0.22);
    });
    btn.addEventListener('mouseleave', () => {
      gsap.to(btn, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1, 0.4)' });
    });
  });
})();
