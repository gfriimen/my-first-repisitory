/**
 * MODÜL: Sistem & Modüller (system.module.js)
 * Modülleri canlı olarak açıp kapatmanı, aktif backend adaptörünü görmeni
 * ve verileri JSON olarak dışa aktarmanı sağlar.
 */

export default {
  id: 'system',
  title: 'Sistem & Modüller',
  group: 'Sistem',
  description: 'Modülleri aç/kapat, veriyi yedekle.',
  icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="2" ry="2"></rect><rect x="9" y="9" width="6" height="6"></rect><line x1="9" y1="1" x2="9" y2="4"></line><line x1="15" y1="1" x2="15" y2="4"></line><line x1="9" y1="20" x2="9" y2="23"></line><line x1="15" y1="20" x2="15" y2="23"></line><line x1="20" y1="9" x2="23" y2="9"></line><line x1="20" y1="14" x2="23" y2="14"></line><line x1="1" y1="9" x2="4" y2="9"></line><line x1="1" y1="14" x2="4" y2="14"></line></svg>`,

  async render(ctx) {
    const registry = ctx.moduleLoader.getRegistry();

    const statusBadge = (status) => {
      if (status === 'active') return '<span class="pill pill-low">Aktif</span>';
      if (status === 'disabled') return '<span class="pill">Devre Dışı</span>';
      return '<span class="pill pill-high">Hata (İzole)</span>';
    };

    ctx.container.innerHTML = `
      <div class="page-header">
        <div>
          <h1>Sistem & Modüller</h1>
          <p class="muted-text">İstediğin modülü kapatıp açabilirsin — diğer tüm parçalar kesintisiz çalışmaya devam eder.</p>
        </div>
      </div>

      <section class="card">
        <div class="card-header">
          <div>
            <h3>Kayıtlı Modüller</h3>
            <p class="muted-text">Kaynak: <code>config/site.config.js</code></p>
          </div>
          <button type="button" id="reset-modules-btn" class="btn-secondary btn-compact">Tümünü Varsayılana Al</button>
        </div>

        <div class="item-list">
          ${registry
            .map((entry) => {
              const isSelf = entry.id === 'system';
              const title = entry.module?.title || entry.id;
              return `
                <div class="list-row">
                  <div>
                    <strong>${ctx.escapeHtml(title)}</strong>
                    <div class="muted-text" style="font-size: 0.78rem;">
                      <code>${ctx.escapeHtml(entry.path)}</code>
                      ${entry.error ? ` — ${ctx.escapeHtml(entry.error)}` : ''}
                    </div>
                  </div>
                  <div class="row-actions">
                    ${statusBadge(entry.status)}
                    <button
                      type="button"
                      class="btn-secondary btn-compact toggle-mod-btn"
                      data-mod-id="${ctx.escapeHtml(entry.id)}"
                      data-next-state="${entry.status === 'active' ? 'off' : 'on'}"
                      ${isSelf ? 'disabled title="Sistem modülü buradan kapatılamaz"' : ''}
                    >
                      ${entry.status === 'active' ? 'Kapat' : 'Aç'}
                    </button>
                  </div>
                </div>`;
            })
            .join('')}
        </div>
      </section>

      <section class="card">
        <div class="card-header">
          <div>
            <h3>Backend Adaptörü & Veri Yönetimi</h3>
            <p class="muted-text">Aktif adaptör: <strong>${ctx.escapeHtml(ctx.backend.name)}</strong></p>
          </div>
        </div>
        <div class="btn-row">
          <button type="button" id="export-data-btn" class="btn-secondary btn-compact">Verileri JSON Olarak İndir</button>
          <button type="button" id="reset-demo-btn" class="btn-secondary btn-compact text-danger">Demo Verilerini Sıfırla</button>
        </div>
      </section>
    `;

    ctx.container.querySelectorAll('.toggle-mod-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.modId;
        const enable = btn.dataset.nextState === 'on';
        await ctx.moduleLoader.setModuleEnabled(id, enable);
        ctx.toast(`"${id}" modülü ${enable ? 'açıldı' : 'kapatıldı'}.`);
        await ctx.reloadModules('system');
      });
    });

    ctx.container.querySelector('#reset-modules-btn').addEventListener('click', async () => {
      await ctx.moduleLoader.resetModuleOverrides();
      ctx.toast('Tüm modüller varsayılan durumuna getirildi.');
      await ctx.reloadModules('system');
    });

    ctx.container.querySelector('#export-data-btn').addEventListener('click', async () => {
      const data = await ctx.backend.exportAll();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `admincore-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      ctx.toast('Yedek dosyası indirildi.');
    });

    ctx.container.querySelector('#reset-demo-btn').addEventListener('click', async () => {
      await ctx.backend.resetDemoData();
      ctx.toast('Demo verileri sıfırlandı.');
    });
  },
};
