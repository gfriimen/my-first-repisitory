/**
 * MODÜL: Genel Bakış (dashboard.module.js)
 * Diğer modüllerden bağımsız çalışır; eğer Görevler veya Notlar modülü
 * kaldırılsa bile elindeki verilerle sorunsuz görüntülenir.
 */

export default {
  id: 'dashboard',
  title: 'Genel Bakış',
  group: 'Genel',
  description: 'Özet istatistikler ve hızlı erişim kartları.',
  icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>`,

  async render(ctx) {
    const [tasks, notes] = await Promise.all([
      ctx.backend.list('tasks').catch(() => []),
      ctx.backend.list('notes').catch(() => []),
    ]);

    const activeModules = ctx.moduleLoader.getActiveModules();
    const openTasks = tasks.filter((t) => !t.done).length;
    const completedTasks = tasks.filter((t) => t.done).length;
    const currentAppearance = ctx.themeManager.getState();

    const quickLinks = activeModules.filter((m) => m.id !== 'dashboard');

    ctx.container.innerHTML = `
      <div class="page-header">
        <div>
          <h1>Hoş geldin, ${ctx.escapeHtml(ctx.session?.username || 'admin')}</h1>
          <p class="muted-text">Tüm modüller bağımsız çalışıyor. İstersen Sistem & Modüller ekranından parçaları açıp kapatabilirsin.</p>
        </div>
        <div class="pill pill-accent">${ctx.escapeHtml(ctx.backend.name)}</div>
      </div>

      <section class="kpi-grid">
        <article class="card kpi-card">
          <span class="kpi-label">Aktif Modüller</span>
          <strong class="kpi-value">${activeModules.length}</strong>
          <span class="kpi-sub">Tak-çıkar mimari aktif</span>
        </article>
        <article class="card kpi-card">
          <span class="kpi-label">Açık Görevler</span>
          <strong class="kpi-value">${openTasks}</strong>
          <span class="kpi-sub">${completedTasks} tamamlandı</span>
        </article>
        <article class="card kpi-card">
          <span class="kpi-label">Kayıtlı Notlar</span>
          <strong class="kpi-value">${notes.length}</strong>
          <span class="kpi-sub">Anlık senkronize</span>
        </article>
        <article class="card kpi-card">
          <span class="kpi-label">Aktif Yazı Tipi</span>
          <strong class="kpi-value kpi-value-sm">${ctx.escapeHtml(ctx.themeManager.getFonts()[currentAppearance.font]?.label || currentAppearance.font)}</strong>
          <span class="kpi-sub">Tema: ${currentAppearance.theme === 'dark' ? 'Koyu' : 'Açık'}</span>
        </article>
      </section>

      <section class="card">
        <div class="card-header">
          <div>
            <h3>Hızlı Erişim</h3>
            <p class="muted-text">Sadece şu an aktif olan modüller listelenir.</p>
          </div>
        </div>
        <div class="quick-grid" id="quick-links">
          ${
            quickLinks.length
              ? quickLinks
                  .map(
                    (m) => `
                <button type="button" class="quick-card" data-nav="${ctx.escapeHtml(m.id)}">
                  <div class="quick-icon">${m.icon || ''}</div>
                  <div>
                    <strong>${ctx.escapeHtml(m.title)}</strong>
                    <span>${ctx.escapeHtml(m.description || 'Modülü aç')}</span>
                  </div>
                </button>`
                  )
                  .join('')
              : `<p class="muted-text">Şu an başka aktif modül yok.</p>`
          }
        </div>
      </section>
    `;

    ctx.container.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => ctx.navigate(btn.dataset.nav));
    });
  },
};
