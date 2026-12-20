/**
 * ============================================================================
 *  LOCAL BACKEND ADAPTER (local.adapter.js)
 *  GitHub Pages üzerinde sunucusuz anında çalışması için localStorage tabanlı
 *  tam CRUD + Auth adaptörü. Tüm metotlar async'tir; böylece yarın gerçek bir
 *  backend'e (REST / Supabase / Firebase) geçerken hiçbir modülü değiştirmen
 *  gerekmez.
 * ============================================================================
 */

const PREFIX = 'admincore_db_';
const SESSION_KEY = 'admincore_session';

const DEMO_USERS = [
  { username: 'admin', email: 'admin@site.com', password: 'admin123', role: 'Yönetici' },
  { username: 'user', email: 'usermail@test.com', password: 'ABCD123456789abcd.', role: 'Halk' },
];

const SEED_DATA = {
  tasks: [
    {
      id: 't-1',
      title: 'Siteyi GitHub Pages üzerinden yayınla',
      done: false,
      priority: 'high',
      createdAt: Date.now() - 86400000,
    },
    {
      id: 't-2',
      title: 'Görünüm & Fontlar sayfasından favori yazı tipini seç',
      done: false,
      priority: 'medium',
      createdAt: Date.now() - 43200000,
    },
    {
      id: 't-3',
      title: 'Modüler sistem kurulumunu tamamla',
      done: true,
      priority: 'low',
      createdAt: Date.now() - 172800000,
    },
  ],
  notes: [
    {
      id: 'n-1',
      title: 'Hoş Geldin Notu',
      content: 'Bu panel tamamen modülerdir. config/site.config.js içinden herhangi bir modülü kapatabilir veya modules/ klasörüne yeni bir sayfa ekleyebilirsin.',
      updatedAt: Date.now() - 3600000,
    },
  ],
};

function readCollection(collection) {
  try {
    const raw = localStorage.getItem(PREFIX + collection);
    if (raw === null) {
      const seed = SEED_DATA[collection] ? structuredClone(SEED_DATA[collection]) : [];
      localStorage.setItem(PREFIX + collection, JSON.stringify(seed));
      return seed;
    }
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function writeCollection(collection, items) {
  try {
    localStorage.setItem(PREFIX + collection, JSON.stringify(items));
  } catch {
    // Storage quota or private mode fallback
  }
}

export function createLocalAdapter() {
  return {
    name: 'LocalStorage Adapter (Demo / Offline)',

    /* ---------------- Auth ---------------- */
    async getSession() {
      try {
        const raw = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch {
        return null;
      }
    },

    async login({ username, password, remember = false }) {
      await new Promise((r) => setTimeout(r, 300));
      const input = String(username || '').trim().toLowerCase();
      const match = DEMO_USERS.find(
        (u) => (u.username === input || u.email === input) && u.password === password
      );

      if (!match) {
        throw new Error('Kullanıcı adı veya şifre hatalı. (Demo: admin / admin123)');
      }

      const session = {
        username: match.username,
        email: match.email,
        role: match.role,
        loggedInAt: Date.now(),
      };

      const serialized = JSON.stringify(session);
      try {
        if (remember) localStorage.setItem(SESSION_KEY, serialized);
        else sessionStorage.setItem(SESSION_KEY, serialized);
      } catch {
        // Ignore storage restrictions
      }
      return session;
    },

    async logout() {
      try {
        sessionStorage.removeItem(SESSION_KEY);
        localStorage.removeItem(SESSION_KEY);
      } catch {
        // Ignore
      }
    },

    /* ---------------- Generic Collection CRUD ---------------- */
    async list(collection) {
      return readCollection(collection);
    },

    async create(collection, item) {
      const items = readCollection(collection);
      const record = {
        id: `${collection[0] || 'x'}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        ...item,
        createdAt: item.createdAt || Date.now(),
        updatedAt: Date.now(),
      };
      items.unshift(record);
      writeCollection(collection, items);
      return record;
    },

    async update(collection, id, patch) {
      const items = readCollection(collection);
      const idx = items.findIndex((x) => x.id === id);
      if (idx === -1) return null;
      items[idx] = { ...items[idx], ...patch, updatedAt: Date.now() };
      writeCollection(collection, items);
      return items[idx];
    },

    async remove(collection, id) {
      const items = readCollection(collection);
      const next = items.filter((x) => x.id !== id);
      writeCollection(collection, next);
      return true;
    },

    /* ---------------- Utilities ---------------- */
    async exportAll() {
      const data = {};
      for (const key of Object.keys(localStorage)) {
        if (key.startsWith(PREFIX)) {
          data[key.slice(PREFIX.length)] = readCollection(key.slice(PREFIX.length));
        }
      }
      return data;
    },

    async resetDemoData() {
      for (const key of Object.keys(localStorage)) {
        if (key.startsWith(PREFIX)) {
          localStorage.removeItem(key);
        }
      }
      return true;
    },
  };
}
