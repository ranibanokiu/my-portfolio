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

  techFilters.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.techFilter;
      techFilters.forEach((b) => b.classList.toggle('active', b === btn));
      techItems.forEach((item) => {
        const show = mode === 'all' || item.dataset.techStatus === mode;
        item.classList.toggle('hidden', !show);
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
  // 4. INTERACTIVE AI AGENT & MCP ARCHITECTURE DIAGRAM
  // ==========================================================
  const archInfo = {
    user: {
      title: '1. User / Domain Request',
      status: 'Implemented Pattern',
      badgeClass: 'implemented',
      summary: 'A customer, researcher, or internal operator asks a real-world question (e.g., querying order status, summarizing product stock, or retrieving scientific web sources).',
      trace: `{
  "stage": "client_request",
  "input": "Check pending orders and extract supplier updates",
  "context": "Forward Deployed Workflow"
}`
    },
    agent: {
      title: '2. AI Agent & LLM Core',
      status: 'Actively Building',
      badgeClass: 'learning',
      summary: 'Handles tokenization, system prompt framing, reasoning over context, and deciding which external tool call is needed rather than hallucinating answers.',
      trace: `{
  "stage": "llm_orchestrator",
  "techniques": ["prompt_engineering", "tokenization", "tool_calling"],
  "decision": "invoke_mcp_tools"
}`
    },
    mcp: {
      title: '3. MCP Client & Server Layer',
      status: 'Exploring & Testing',
      badgeClass: 'progress',
      summary: 'Model Context Protocol (MCP) standardizes how the AI agent discovers tool schemas and calls external servers safely with structured JSON-RPC messages.',
      trace: `{
  "protocol": "MCP (JSON-RPC 2.0)",
  "method": "tools/call",
  "targets": ["firecrawl_mcp", "fastapi_backend", "postgres_query"]
}`
    },
    firecrawl: {
      title: '4a. Firecrawl & External Web Tools',
      status: 'In Exploration (Pending Full Test)',
      badgeClass: 'progress',
      summary: 'Explored for converting external web pages and documentation into clean markdown/JSON context for LLM workflows. Marked as in-progress until end-to-end production tests are completed.',
      trace: `{
  "tool": "firecrawl.scrape",
  "status": "prototyping_and_testing",
  "output_format": "structured_markdown"
}`
    },
    api: {
      title: '4b. FastAPI REST Services',
      status: 'Implemented & Tested',
      badgeClass: 'implemented',
      summary: 'Custom Python/FastAPI endpoints (such as Noor Foods Order Management API) enforce authentication, role-based access control, and schema validation before mutating state.',
      trace: `{
  "service": "FastAPI REST API",
  "endpoint": "GET /api/v1/orders?status=pending",
  "auth": "RBAC (Admin / User Token)",
  "http_status": 200
}`
    },
    db: {
      title: '4c. PostgreSQL Database Layer',
      status: 'Implemented & Tested',
      badgeClass: 'implemented',
      summary: 'Relational storage for products, customer accounts, orders, and domain records—ensuring deterministic data integrity behind both APIs and AI-assisted workflows.',
      trace: `{
  "engine": "PostgreSQL",
  "tables": ["users", "products", "orders", "order_items"],
  "query_mode": "parameterized_sql"
}`
    }
  };

  const archNodes = document.querySelectorAll('.arch-node');
  const archEdges = document.querySelectorAll('.arch-edge');
  const detailTitle = document.getElementById('arch-detail-title');
  const detailBadge = document.getElementById('arch-detail-badge');
  const detailText = document.getElementById('arch-detail-text');
  const detailTrace = document.getElementById('arch-detail-trace');
  const simBtn = document.getElementById('arch-simulate-btn');

  function selectArchNode(key) {
    const data = archInfo[key];
    if (!data) return;
    archNodes.forEach((n) => n.classList.toggle('selected', n.dataset.node === key));
    if (detailTitle) detailTitle.textContent = data.title;
    if (detailBadge) {
      detailBadge.textContent = data.status;
      detailBadge.className = `badge ${data.badgeClass}`;
    }
    if (detailText) detailText.textContent = data.summary;
    if (detailTrace) detailTrace.textContent = data.trace;
  }

  archNodes.forEach((node) => {
    node.addEventListener('click', () => selectArchNode(node.dataset.node));
    node.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectArchNode(node.dataset.node);
      }
    });
  });

  // Animated flow simulator
  let simTimer = null;
  if (simBtn) {
    const sequence = [
      { node: 'user', edges: ['e-user-agent'] },
      { node: 'agent', edges: ['e-user-agent', 'e-agent-mcp'] },
      { node: 'mcp', edges: ['e-agent-mcp', 'e-mcp-firecrawl', 'e-mcp-api', 'e-mcp-db'] },
      { node: 'firecrawl', edges: ['e-mcp-firecrawl'] },
      { node: 'api', edges: ['e-mcp-api', 'e-api-db'] },
      { node: 'db', edges: ['e-mcp-db', 'e-api-db'] }
    ];

    simBtn.addEventListener('click', () => {
      if (simTimer) {
        clearInterval(simTimer);
        simTimer = null;
        archNodes.forEach((n) => n.classList.remove('active-step'));
        archEdges.forEach((e) => e.classList.remove('lit'));
        simBtn.textContent = 'Simulate Agent Flow ▶';
        return;
      }

      let step = 0;
      simBtn.textContent = 'Stop Simulation ■';

      const runStep = () => {
        const curr = sequence[step % sequence.length];
        archNodes.forEach((n) => n.classList.toggle('active-step', n.dataset.node === curr.node));
        archEdges.forEach((e) => e.classList.toggle('lit', curr.edges.includes(e.id)));
        selectArchNode(curr.node);
        step++;
      };

      runStep();
      simTimer = setInterval(runStep, 1750);
    });
  }

  // ==========================================================
  // 5. NETLIFY FORM PROGRESSIVE ENHANCEMENT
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
