/**
 * ============================================================================
 *  MERKEZİ SİTE YAPILANDIRMASI (site.config.js)
 *  Marka adı, varsayılan tema/font, backend adaptörü ve aktif modülleri
 *  tek yerden kolayca değiştirebilirsin.
 * ============================================================================
 */

export const SITE_CONFIG = {
  brand: {
    name: 'AdminCore',
    tagline: 'Modüler Yönetim Merkezi',
    footerNote: 'GitHub Pages uyumlu modüler panel',
  },

  // Kullanılacak backend adaptörü: 'local' (tarayıcı deposu) | 'rest' (harici API)
  backend: {
    adapter: 'local',
    restBaseUrl: 'https://api.ornek-site.com', // 'rest' seçildiğinde kullanılır
  },

  // Varsayılan görünüm ayarları (kullanıcı Görünüm modülünden canlı değiştirebilir)
  appearance: {
    theme: 'dark',          // 'dark' | 'light'
    accent: 'indigo',       // 'indigo' | 'emerald' | 'rose' | 'amber' | 'cyan'
    font: 'jakarta',        // 'jakarta' | 'inter' | 'space' | 'outfit' | 'mono'
    radius: 'rounded',      // 'sharp' | 'rounded' | 'pill'
  },

  // Kullanılabilir yazı tipleri — buraya yeni Google Font ekleyebilirsin
  fonts: {
    jakarta: {
      label: 'Plus Jakarta Sans',
      stack: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
      googleHref: 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap',
    },
    inter: {
      label: 'Inter',
      stack: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      googleHref: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap',
    },
    space: {
      label: 'Space Grotesk',
      stack: "'Space Grotesk', -apple-system, BlinkMacSystemFont, sans-serif",
      googleHref: 'https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&display=swap',
    },
    outfit: {
      label: 'Outfit',
      stack: "'Outfit', -apple-system, BlinkMacSystemFont, sans-serif",
      googleHref: 'https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700&display=swap',
    },
    mono: {
      label: 'JetBrains Mono',
      stack: "'JetBrains Mono', ui-monospace, SFMono-Regular, monospace",
      googleHref: 'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&display=swap',
    },
  },

  // Aktif modüller (sayfalar).
  // Herhangi bir satırı yorum satırı yaparsan veya dosyasını silersen
  // diğer tüm modüller sorunsuz çalışmaya devam eder!
  modules: [
    { id: 'dashboard',  path: '../modules/dashboard.module.js',  enabled: true },
    { id: 'tasks',      path: '../modules/tasks.module.js',      enabled: true },
    { id: 'notes',      path: '../modules/notes.module.js',      enabled: true },
    { id: 'appearance', path: '../modules/appearance.module.js', enabled: true },
    { id: 'system',     path: '../modules/system.module.js',     enabled: true },
  ],
};
