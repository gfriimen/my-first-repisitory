/**
 * ============================================================================
 *  REST / HARİCİ API ADAPTER ŞABLONU (rest.adapter.js)
 *  İleride gerçek bir backend'e (Node.js, Python FastAPI, Supabase, Firebase vb.)
 *  geçmek istediğinde sadece bu dosyadaki endpoint'leri kendi API'ne göre
 *  doldurup config/site.config.js içinde adapter: 'rest' yapman yeterli!
 * ============================================================================
 */

export function createRestAdapter(baseUrl) {
  async function request(path, options = {}) {
    const token = sessionStorage.getItem('admincore_token') || localStorage.getItem('admincore_token');
    const res = await fetch(`${baseUrl}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
      },
      ...options,
    });

    if (!res.ok) {
      const text = await res.text().catch(() => '');
      throw new Error(text || `API Hatası (${res.status})`);
    }
    return res.status === 204 ? null : res.json();
  }

  return {
    name: `REST API Adapter (${baseUrl})`,

    async getSession() {
      const token = sessionStorage.getItem('admincore_token') || localStorage.getItem('admincore_token');
      if (!token) return null;
      return request('/auth/me').catch(() => null);
    },

    async login({ username, password, remember = false }) {
      const data = await request('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      });
      if (data?.token) {
        (remember ? localStorage : sessionStorage).setItem('admincore_token', data.token);
      }
      return data.user || { username, role: 'Yönetici' };
    },

    async logout() {
      sessionStorage.removeItem('admincore_token');
      localStorage.removeItem('admincore_token');
    },

    async list(collection) {
      return request(`/api/${collection}`);
    },

    async create(collection, item) {
      return request(`/api/${collection}`, {
        method: 'POST',
        body: JSON.stringify(item),
      });
    },

    async update(collection, id, patch) {
      return request(`/api/${collection}/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
    },

    async remove(collection, id) {
      return request(`/api/${collection}/${id}`, { method: 'DELETE' });
    },

    async exportAll() {
      return request('/api/export');
    },

    async resetDemoData() {
      throw new Error('REST adaptöründe demo sıfırlama devre dışıdır.');
    },
  };
}
