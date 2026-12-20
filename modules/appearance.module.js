/**
 * MODÜL: Görünüm & Fontlar (appearance.module.js)
 * Tema, vurgu rengi, yazı tipi (Google Fonts) ve köşe yuvarlaklığını
 * tek tıkla canlı olarak özelleştirme stüdyosu.
 */

const ACCENTS = [
  { id: 'indigo',  label: 'İndigo',  color: '#6366f1' },
  { id: 'emerald', label: 'Zümrüt',  color: '#10b981' },
  { id: 'rose',    label: 'Gül',     color: '#f43f5e' },
  { id: 'amber',   label: 'Kehribar', color: '#f59e0b' },
  { id: 'cyan',    label: 'Camgöbeği', color: '#06b6d4' },
];

const RADII = [
  { id: 'sharp',   label: 'Keskin (4px)' },
  { id: 'rounded', label: 'Dengeli (12px)' },
  { id: 'pill',    label: 'Yumuşak (18px)' },
];

export default {
  id: 'appearance',
  title: 'Görünüm & Fontlar',
  group: 'Özelleştirme',
  description: 'Tema, renk, yazı tipi ve köşe stili.',
  icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r=".5"></circle><circle cx="17.5" cy="10.5" r=".5"></circle><circle cx="8.5" cy="7.5" r=".5"></circle><circle cx="6.5" cy="12.5" r=".5"></circle><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"></path></svg>`,

  async render(ctx) {
    const fonts = ctx.themeManager.getFonts();

    function draw() {
      const state = ctx.themeManager.getState();

      ctx.container.innerHTML = `
        <div class="page-header">
          <div>
            <h1>Görünüm & Fontlar</h1>
            <p class="muted-text">Arayüzün görünümünü anında değiştir — tercihlerin tarayıcıda saklanır.</p>
          </div>
          <button type="button" id="reset-appearance-btn" class="btn-secondary btn-compact">Varsayılana Sıfırla</button>
        </div>

        <div class="settings-grid">
          <section class="card">
            <h3>Tema Modu</h3>
            <p class="muted-text" style="margin-bottom: 14px;">Koyu veya açık arayüz arasında geçiş yap.</p>
            <div class="choice-row">
              <button type="button" class="choice-chip${state.theme === 'dark' ? ' active' : ''}" data-theme-choice="dark">Koyu Tema</button>
              <button type="button" class="choice-chip${state.theme === 'light' ? ' active' : ''}" data-theme-choice="light">Açık Tema</button>
            </div>
          </section>

          <section class="card">
            <h3>Vurgu Rengi</h3>
            <p class="muted-text" style="margin-bottom: 14px;">Butonlar, aktif menü ve odak halkaları.</p>
            <div class="swatch-row">
              ${ACCENTS.map(
                (a) => `
                  <button type="button" class="swatch-btn${state.accent === a.id ? ' active' : ''}" data-accent-choice="${a.id}" title="${a.label}">
                    <span class="swatch-dot" style="background: ${a.color};"></span>
                    <span>${a.label}</span>
                  </button>`
              ).join('')}
            </div>
          </section>

          <section class="card">
            <h3>Yazı Tipi (Font)</h3>
            <p class="muted-text" style="margin-bottom: 14px;">Yeni font eklemek için <code>config/site.config.js</code> içine 1 kayıt eklemen yeterli.</p>
            <div class="choice-row wrap">
              ${Object.entries(fonts)
                .map(
                  ([key, f]) => `
                    <button type="button" class="choice-chip${state.font === key ? ' active' : ''}" data-font-choice="${key}">
                      ${ctx.escapeHtml(f.label)}
                    </button>`
                )
                .join('')}
            </div>
          </section>

          <section class="card">
            <h3>Köşe Yuvarlaklığı</h3>
            <p class="muted-text" style="margin-bottom: 14px;">Kartların ve butonların formunu belirle.</p>
            <div class="choice-row wrap">
              ${RADII.map(
                (r) => `
                  <button type="button" class="choice-chip${state.radius === r.id ? ' active' : ''}" data-radius-choice="${r.id}">
                    ${r.label}
                  </button>`
              ).join('')}
            </div>
          </section>
        </div>
      `;

      ctx.container.querySelectorAll('[data-theme-choice]').forEach((btn) => {
        btn.addEventListener('click', () => {
          ctx.themeManager.update({ theme: btn.dataset.themeChoice });
          draw();
        });
      });

      ctx.container.querySelectorAll('[data-accent-choice]').forEach((btn) => {
        btn.addEventListener('click', () => {
          ctx.themeManager.update({ accent: btn.dataset.accentChoice });
          ctx.toast('Vurgu rengi güncellendi.');
          draw();
        });
      });

      ctx.container.querySelectorAll('[data-font-choice]').forEach((btn) => {
        btn.addEventListener('click', () => {
          ctx.themeManager.update({ font: btn.dataset.fontChoice });
          ctx.toast('Yazı tipi değiştirildi.');
          draw();
        });
      });

      ctx.container.querySelectorAll('[data-radius-choice]').forEach((btn) => {
        btn.addEventListener('click', () => {
          ctx.themeManager.update({ radius: btn.dataset.radiusChoice });
          draw();
        });
      });

      ctx.container.querySelector('#reset-appearance-btn').addEventListener('click', () => {
        ctx.themeManager.reset();
        ctx.toast('Görünüm varsayılan ayarlara döndü.');
        draw();
      });
    }

    const unsubscribe = ctx.events.on('appearance:changed', () => draw());
    draw();
    return () => unsubscribe();
  },
};
