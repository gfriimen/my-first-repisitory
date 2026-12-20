/**
 * ============================================================================
 *  FAULT-TOLERANT MODULE LOADER (module-loader.js)
 *  Her modülü dinamik olarak try/catch içinde yükler.
 *  Bir modül dosyası silinse, bozulsa veya hata fırlatsa bile sistem çökmez;
 *  diğer tüm modüller sorunsuz yüklenip çalışmaya devam eder.
 * ============================================================================
 */

const DISABLED_KEY = 'admincore_disabled_modules';

function getDisabledOverrides() {
  try {
    const raw = localStorage.getItem(DISABLED_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveDisabledOverrides(map) {
  try {
    localStorage.setItem(DISABLED_KEY, JSON.stringify(map));
  } catch {
    // Ignore
  }
}

export function createModuleLoader(config) {
  let registry = [];

  async function loadAll() {
    const overrides = getDisabledOverrides();
    const entries = config?.modules || [];
    const results = [];

    for (const entry of entries) {
      const isEnabled =
        overrides[entry.id] !== undefined ? Boolean(overrides[entry.id]) : entry.enabled !== false;

      if (!isEnabled) {
        results.push({
          id: entry.id,
          path: entry.path,
          status: 'disabled',
          module: null,
          error: null,
        });
        continue;
      }

      try {
        const imported = await import(entry.path);
        const mod = imported.default || imported.module;

        if (!mod || typeof mod.render !== 'function') {
          throw new Error('Modül geçerli bir "render(ctx)" fonksiyonu dışa aktarmıyor.');
        }

        results.push({
          id: mod.id || entry.id,
          path: entry.path,
          status: 'active',
          module: mod,
          error: null,
        });
      } catch (err) {
        console.warn(`[ModuleLoader] "${entry.id}" modülü yüklenemedi (izole edildi):`, err);
        results.push({
          id: entry.id,
          path: entry.path,
          status: 'error',
          module: null,
          error: err?.message || 'Yükleme hatası',
        });
      }
    }

    registry = results;
    return registry;
  }

  return {
    loadAll,

    getRegistry() {
      return registry;
    },

    getActiveModules() {
      return registry.filter((r) => r.status === 'active').map((r) => r.module);
    },

    getModule(id) {
      return registry.find((r) => r.status === 'active' && r.id === id)?.module || null;
    },

    async setModuleEnabled(id, enabled) {
      const overrides = getDisabledOverrides();
      overrides[id] = Boolean(enabled);
      saveDisabledOverrides(overrides);
      return loadAll();
    },

    async resetModuleOverrides() {
      try {
        localStorage.removeItem(DISABLED_KEY);
      } catch {
        // Ignore
      }
      return loadAll();
    },
  };
}
