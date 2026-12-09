(() => {
  // ==========================================================
  // 1. MOBILE DRAWER & 12-SECTION SCROLL SPY
  // ==========================================================
  const menuBtn = document.getElementById('menu-toggle');
  const drawer = document.getElementById('mobile-drawer');

  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', () => {
      const open = drawer.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.textContent = open ? 'Close ✕' : 'All 12 Sections ☰';
    });

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        drawer.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
        menuBtn.textContent = 'All 12 Sections ☰';
      });
    });
  }

  const navLinks = Array.from(document.querySelectorAll('.nav-sections-list a'));
  const sectionMap = navLinks
    .map((a) => ({ a, el: document.querySelector(a.getAttribute('href')) }))
    .filter((item) => item.el);

  if (sectionMap.length && 'IntersectionObserver' in window) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            navLinks.forEach((l) => l.classList.remove('active'));
            const match = sectionMap.find((s) => s.el === entry.target);
            if (match) {
              match.a.classList.add('active');
              match.a.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
            }
          }
        });
      },
      { rootMargin: '-25% 0px -60% 0px', threshold: 0.01 }
    );
    sectionMap.forEach((s) => spy.observe(s.el));
  }

  // Reveal on scroll
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const revObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            revObs.unobserve(e.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    reveals.forEach((el) => revObs.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('in'));
  }

  // ==========================================================
  // 2. FDE TECHNOLOGY FILTER (Implemented vs Learning)
  // ==========================================================
  const techFilters = document.querySelectorAll('[data-tech-filter]');
  const techItems = document.querySelectorAll('[data-tech-status]');
  const techGroups = document.querySelectorAll('[data-tech-group]');

  techFilters.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.techFilter;
      techFilters.forEach((b) => b.classList.toggle('active', b === btn));
      techItems.forEach((item) => {
        const show = mode === 'all' || item.dataset.techStatus === mode;
        item.classList.toggle('hidden', !show);
      });
      techGroups.forEach((group) => {
        const showGroup = mode === 'all' || group.dataset.techGroup === mode;
        group.classList.toggle('hidden', !showGroup);
      });
    });
  });

  // Skills Chart Category Filter (All / Engineering & AI / Science & Lab)
  const chartFilters = document.querySelectorAll('[data-chart-filter]');
  const chartRows = document.querySelectorAll('[data-chart-cat]');
  chartFilters.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.chartFilter;
      chartFilters.forEach((b) => b.classList.toggle('active', b === btn));
      chartRows.forEach((row) => {
        const show = cat === 'all' || row.dataset.chartCat === cat;
        row.classList.toggle('hidden', !show);
      });
    });
  });

  // ==========================================================
  // 3. PROJECT PORTFOLIO FILTERS & INTERACTIVE PREVIEWS
  // ==========================================================
  const projFilters = document.querySelectorAll('[data-project-filter]');
  const projCards = document.querySelectorAll('[data-project-category]');

  projFilters.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.projectFilter;
      projFilters.forEach((b) => b.classList.toggle('active', b === btn));
      projCards.forEach((card) => {
        const cats = card.dataset.projectCategory.split(' ');
        card.classList.toggle('hidden', cat !== 'all' && !cats.includes(cat));
      });
    });
  });

  // Interactive preview tab switching inside project cards
  document.querySelectorAll('[data-preview-group]').forEach((group) => {
    const tabs = group.querySelectorAll('[data-preview-tab]');
    const panels = group.querySelectorAll('[data-preview-panel]');
    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const target = tab.dataset.previewTab;
        tabs.forEach((t) => t.classList.toggle('active', t === tab));
        panels.forEach((p) => {
          p.hidden = p.dataset.previewPanel !== target;
        });
      });
    });
  });

  // ==========================================================
  // 4. NETLIFY FORM PROGRESSIVE ENHANCEMENT
  // ==========================================================
  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');
  if (contactForm && formStatus) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const formData = new FormData(contactForm);
      formStatus.textContent = 'Sending message…';
      try {
        const res = await fetch('/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams(formData).toString()
        });
        if (res.ok) {
          formStatus.textContent = 'Thank you — your message has been sent.';
          contactForm.reset();
        } else {
          formStatus.textContent = 'Could not submit via form right now — please email ranibano.kiu@gmail.com directly.';
        }
      } catch {
        formStatus.textContent = 'Offline or local preview — please email ranibano.kiu@gmail.com directly.';
      }
    });
  }
})();
