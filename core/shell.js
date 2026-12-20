/**
 * ============================================================================
 *  APPLICATION SHELL (shell.js)
 *  Giriş ekranı, kenar çubuğu, yönlendirme (hash routing) ve hata yakalayıcı
 *  modül kapsayıcısını (error boundary) yönetir.
 * ============================================================================
 */

export function createShell({ config, backend, themeManager, moduleLoader, events }) {
  const loginView = document.getElementById('login-view');
  const dashboardView = document.getElementById('dashboard-view');

  const loginForm = document.getElementById('login-form');
  const usernameInput = document.getElementById('username');
  const passwordInput = document.getElementById('password');
  const rememberInput = document.getElementById('remember-me');
  const formAlert = document.getElementById('form-alert');
  const loginSubmitBtn = document.getElementById('login-submit');
  const btnText = loginSubmitBtn.querySelector('.btn-text');
  const btnSpinner = loginSubmitBtn.querySelector('.btn-spinner');

  const togglePasswordBtn = document.getElementById('toggle-password');
  const eyeOpen = togglePasswordBtn.querySelector('.eye-open');
  const eyeClosed = togglePasswordBtn.querySelector('.eye-closed');
  const demoLoginBtn = document.getElementById('demo-login-btn');
  const forgotPasswordBtn = document.getElementById('forgot-password-btn');

  const sidebar = document.getElementById('sidebar');
  const sidebarNav = document.getElementById('sidebar-nav');
  const sidebarBackdrop = document.getElementById('sidebar-backdrop');
  const openSidebarBtn = document.getElementById('open-sidebar-btn');
  const closeSidebarBtn = document.getElementById('close-sidebar-btn');

  const userAvatar = document.getElementById('user-avatar');
  const userDisplayName = document.getElementById('user-display-name');
  const userRoleEl = document.getElementById('user-role');
  const logoutBtn = document.getElementById('logout-btn');

  const activeSectionTitle = document.getElementById('active-section-title');
  const moduleMount = document.getElementById('module-mount');
  const toastEl = document.getElementById('toast');

  let currentSession = null;
  let activeModuleId = null;
  let activeCleanup = null;
  let toastTimer = null;

  /* ---------------- Brand Injection ---------------- */
  function applyBrand() {
    document.querySelectorAll('[data-brand-name]').forEach((el) => {
      el.textContent = config.brand.name;
    });
    const taglineEl = document.getElementById('brand-tagline');
    if (taglineEl) taglineEl.textContent = config.brand.tagline;
  }

  /* ---------------- Toast ---------------- */
  function toast(message) {
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 3200);
  }

  /* ---------------- Mobile Drawer ---------------- */
  function openSidebar() {
    sidebar.classList.add('open');
    sidebarBackdrop.hidden = false;
  }

  function closeSidebar() {
    sidebar.classList.remove('open');
    sidebarBackdrop.hidden = true;
  }

  /* ---------------- Sidebar Rendering ---------------- */
  function renderSidebar() {
    const activeModules = moduleLoader.getActiveModules();
    const groups = new Map();

    for (const mod of activeModules) {
      const groupName = mod.group || 'Genel';
      if (!groups.has(groupName)) groups.set(groupName, []);
      groups.get(groupName).push(mod);
    }

    sidebarNav.innerHTML = '';

    if (activeModules.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'nav-empty';
      empty.textContent = 'Aktif modül yok.';
      sidebarNav.appendChild(empty);
      return;
    }

    for (const [groupName, mods] of groups.entries()) {
      const label = document.createElement('span');
      label.className = 'nav-section-label';
      label.textContent = groupName;
      sidebarNav.appendChild(label);

      for (const mod of mods) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `nav-item${mod.id === activeModuleId ? ' active' : ''}`;
        btn.dataset.moduleId = mod.id;
        btn.innerHTML = `
          <span class="nav-icon">${mod.icon || ''}</span>
          <span>${escapeHtml(mod.title || mod.id)}</span>
        `;
        btn.addEventListener('click', () => {
          navigate(mod.id);
          closeSidebar();
        });
        sidebarNav.appendChild(btn);
      }
    }
  }

  /* ---------------- Safe Module Mounting ---------------- */
  async function navigate(moduleId, { updateHash = true } = {}) {
    const activeModules = moduleLoader.getActiveModules();

    if (typeof activeCleanup === 'function') {
      try {
        activeCleanup();
      } catch (err) {
        console.warn('[Shell] Önceki modül temizlenirken hata:', err);
      }
      activeCleanup = null;
    }

    let target = moduleLoader.getModule(moduleId) || activeModules[0] || null;

    if (!target) {
      activeModuleId = null;
      activeSectionTitle.textContent = 'Boş Panel';
      document.title = `${config.brand.name} — Boş Panel`;
      moduleMount.innerHTML = `
        <section class="empty-state-card">
          <h2>Aktif Modül Bulunamadı</h2>
          <p>Tüm modüller kapatılmış veya kaldırılmış. <code>config/site.config.js</code> dosyasından modül ekleyebilirsin.</p>
        </section>
      `;
      renderSidebar();
      return;
    }

    activeModuleId = target.id;
    activeSectionTitle.textContent = target.title || target.id;
    document.title = `${config.brand.name} — ${target.title || target.id}`;

    if (updateHash) {
      const desiredHash = `#/${target.id}`;
      if (window.location.hash !== desiredHash) {
        window.location.hash = desiredHash;
      }
    }

    renderSidebar();
    moduleMount.innerHTML = '';

    const container = document.createElement('div');
    container.className = 'module-container';
    moduleMount.appendChild(container);

    const ctx = {
      container,
      config,
      backend,
      themeManager,
      moduleLoader,
      events,
      session: currentSession,
      toast,
      navigate,
      reloadModules: async (stayOnId) => {
        await moduleLoader.loadAll();
        renderSidebar();
        await navigate(stayOnId || activeModuleId);
      },
      escapeHtml,
    };

    try {
      const maybeCleanup = await target.render(ctx);
      if (typeof maybeCleanup === 'function') {
        activeCleanup = maybeCleanup;
      }
    } catch (err) {
      console.error(`[Shell] "${target.id}" modülü çalışırken hata verdi:`, err);
      container.innerHTML = `
        <section class="empty-state-card error-card">
          <div class="pill pill-danger">Modül Hatası İzole Edildi</div>
          <h2>"${escapeHtml(target.title || target.id)}" yüklenirken hata oluştu</h2>
          <p>${escapeHtml(err?.message || 'Beklenmeyen bir hata oluştu.')}</p>
          <p class="muted-text">Diğer tüm modüller etkilenmeden çalışmaya devam ediyor.</p>
        </section>
      `;
    }
  }

  /* ---------------- Auth Views ---------------- */
  function showAlert(msg) {
    formAlert.textContent = msg;
    formAlert.hidden = false;
    const card = document.querySelector('.auth-card');
    card.classList.remove('shake');
    void card.offsetWidth;
    card.classList.add('shake');
  }

  function clearAlert() {
    formAlert.hidden = true;
    formAlert.textContent = '';
  }

  function setLoading(loading) {
    loginSubmitBtn.disabled = loading;
    btnText.textContent = loading ? 'Giriş yapılıyor...' : 'Giriş Yap';
    btnSpinner.hidden = !loading;
  }

  async function enterDashboard(session) {
    currentSession = session;
    const name = session.username || 'admin';
    userDisplayName.textContent = name;
    userAvatar.textContent = name.trim().charAt(0).toUpperCase() || 'A';
    if (userRoleEl) userRoleEl.textContent = session.role || 'Yönetici';

    loginView.hidden = true;
    dashboardView.hidden = false;

    const hashId = window.location.hash.replace(/^#\/?/, '');
    await navigate(hashId || 'dashboard', { updateHash: !hashId });
  }

  function enterLogin() {
    currentSession = null;
    dashboardView.hidden = true;
    loginView.hidden = false;
    closeSidebar();
    document.title = `${config.brand.name} — Giriş`;
    usernameInput.focus();
  }

  /* ---------------- Event Wiring ---------------- */
  function bindEvents() {
    document.querySelectorAll('.theme-toggle').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = themeManager.toggleTheme();
        events.emit('appearance:changed', next);
      });
    });

    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearAlert();

      const username = usernameInput.value.trim();
      const password = passwordInput.value;
      if (!username || !password) {
        showAlert('Lütfen kullanıcı adı ve şifre alanlarını doldurun.');
        return;
      }

      setLoading(true);
      try {
        const session = await backend.login({
          username,
          password,
          remember: rememberInput.checked,
        });
        loginForm.reset();
        await enterDashboard(session);
        toast('Hoş geldiniz, oturum açıldı.');
      } catch (err) {
        showAlert(err?.message || 'Giriş başarısız.');
        passwordInput.select();
      } finally {
        setLoading(false);
      }
    });

    demoLoginBtn.addEventListener('click', async () => {
      usernameInput.value = 'admin';
      passwordInput.value = 'admin123';
      loginForm.requestSubmit();
    });

    forgotPasswordBtn.addEventListener('click', () => {
      toast('Şifre sıfırlama, harici backend adaptörü bağlandığında aktif olur.');
    });

    togglePasswordBtn.addEventListener('click', () => {
      const show = passwordInput.type === 'password';
      passwordInput.type = show ? 'text' : 'password';
      eyeOpen.hidden = show;
      eyeClosed.hidden = !show;
    });

    logoutBtn.addEventListener('click', async () => {
      await backend.logout();
      enterLogin();
      toast('Oturum kapatıldı.');
    });

    openSidebarBtn.addEventListener('click', openSidebar);
    closeSidebarBtn.addEventListener('click', closeSidebar);
    sidebarBackdrop.addEventListener('click', closeSidebar);

    window.addEventListener('hashchange', () => {
      if (!currentSession) return;
      const id = window.location.hash.replace(/^#\/?/, '');
      if (id && id !== activeModuleId) {
        navigate(id, { updateHash: false });
      }
    });
  }

  return {
    async start() {
      applyBrand();
      bindEvents();

      const session = await backend.getSession();
      if (session) {
        await enterDashboard(session);
      } else {
        enterLogin();
      }
    },
  };
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
