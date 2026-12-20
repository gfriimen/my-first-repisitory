/**
 * ============================================================================
 *  THEME & FONT MANAGER (theme-manager.js)
 *  Tema (dark/light), vurgu rengi, yazı tipi (Google Fonts dahil) ve köşe
 *  yuvarlaklığını canlı olarak değiştirir ve tarayıcıda saklar.
 * ============================================================================
 */

const STORAGE_KEY = 'admincore_appearance';

export function createThemeManager(config) {
  const defaults = {
    theme: config?.appearance?.theme || 'dark',
    accent: config?.appearance?.accent || 'indigo',
    font: config?.appearance?.font || 'jakarta',
    radius: config?.appearance?.radius || 'rounded',
  };

  let state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? { ...defaults, ...JSON.parse(raw) } : { ...defaults };
    } catch {
      return { ...defaults };
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage errors
    }
  }

  function ensureFontLoaded(fontKey) {
    const fontDef = config?.fonts?.[fontKey];
    if (!fontDef) return;

    if (fontDef.googleHref) {
      const linkId = `font-link-${fontKey}`;
      if (!document.getElementById(linkId)) {
        const link = document.createElement('link');
        link.id = linkId;
        link.rel = 'stylesheet';
        link.href = fontDef.googleHref;
        document.head.appendChild(link);
      }
    }

    document.documentElement.style.setProperty('--font-sans', fontDef.stack);
  }

  function apply() {
    const root = document.documentElement;
    root.setAttribute('data-theme', state.theme);
    root.setAttribute('data-accent', state.accent);
    root.setAttribute('data-radius', state.radius);
    ensureFontLoaded(state.font);
  }

  return {
    init() {
      apply();
    },

    getState() {
      return { ...state };
    },

    getFonts() {
      return config?.fonts || {};
    },

    update(patch) {
      state = { ...state, ...patch };
      saveState();
      apply();
      return this.getState();
    },

    toggleTheme() {
      return this.update({ theme: state.theme === 'dark' ? 'light' : 'dark' });
    },

    reset() {
      state = { ...defaults };
      saveState();
      apply();
      return this.getState();
    },
  };
}
