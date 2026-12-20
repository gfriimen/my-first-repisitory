/**
 * MODÜL: Görevler (tasks.module.js)
 * Tamamen bağımsız yapılacaklar listesi modülü.
 * Söküldüğünde panelin geri kalanı hiçbir şekilde etkilenmez.
 */

const PRIORITY_LABELS = {
  high: 'Yüksek',
  medium: 'Orta',
  low: 'Düşük',
};

export default {
  id: 'tasks',
  title: 'Görevler',
  group: 'Çalışma Alanı',
  description: 'Görev ekle, filtrele ve tamamla.',
  icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 11 12 14 22 4"></polyline><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path></svg>`,

  async render(ctx) {
    let filter = 'all';

    ctx.container.innerHTML = `
      <div class="page-header">
        <div>
          <h1>Görevler</h1>
          <p class="muted-text">Backend adaptörü üzerinden kaydedilen yapılacaklar listesi.</p>
        </div>
        <div class="filter-group" id="task-filters">
          <button type="button" class="filter-btn active" data-filter="all">Tümü</button>
          <button type="button" class="filter-btn" data-filter="open">Bekleyen</button>
          <button type="button" class="filter-btn" data-filter="done">Tamamlanan</button>
        </div>
      </div>

      <section class="card">
        <form id="task-form" class="inline-form">
          <input type="text" id="task-title" class="input" placeholder="Yeni görev yaz..." required />
          <select id="task-priority" class="input select-input" aria-label="Öncelik">
            <option value="medium">Orta Öncelik</option>
            <option value="high">Yüksek Öncelik</option>
            <option value="low">Düşük Öncelik</option>
          </select>
          <button type="submit" class="btn-primary btn-compact">Ekle</button>
        </form>

        <div id="task-list" class="item-list"></div>
      </section>
    `;

    const form = ctx.container.querySelector('#task-form');
    const titleInput = ctx.container.querySelector('#task-title');
    const priorityInput = ctx.container.querySelector('#task-priority');
    const listEl = ctx.container.querySelector('#task-list');
    const filterBtns = ctx.container.querySelectorAll('#task-filters .filter-btn');

    async function drawList() {
      const tasks = await ctx.backend.list('tasks');
      const filtered = tasks.filter((t) => {
        if (filter === 'open') return !t.done;
        if (filter === 'done') return t.done;
        return true;
      });

      if (filtered.length === 0) {
        listEl.innerHTML = `<p class="empty-inline">Bu görünümde görev bulunmuyor.</p>`;
        return;
      }

      listEl.innerHTML = filtered
        .map(
          (t) => `
          <div class="list-row${t.done ? ' is-done' : ''}" data-id="${ctx.escapeHtml(t.id)}">
            <label class="checkbox-label row-check">
              <input type="checkbox" class="task-toggle" ${t.done ? 'checked' : ''} />
              <span class="checkbox-custom"></span>
              <span class="row-title">${ctx.escapeHtml(t.title)}</span>
            </label>
            <div class="row-actions">
              <span class="pill pill-${ctx.escapeHtml(t.priority || 'medium')}">
                ${PRIORITY_LABELS[t.priority] || 'Orta'}
              </span>
              <button type="button" class="icon-btn icon-btn-sm task-delete" aria-label="Sil" title="Sil">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6"></path><path d="M14 11v6"></path></svg>
              </button>
            </div>
          </div>`
        )
        .join('');

      listEl.querySelectorAll('.list-row').forEach((row) => {
        const id = row.dataset.id;
        row.querySelector('.task-toggle').addEventListener('change', async (e) => {
          await ctx.backend.update('tasks', id, { done: e.target.checked });
          await drawList();
        });
        row.querySelector('.task-delete').addEventListener('click', async () => {
          await ctx.backend.remove('tasks', id);
          ctx.toast('Görev silindi.');
          await drawList();
        });
      });
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const title = titleInput.value.trim();
      if (!title) return;
      await ctx.backend.create('tasks', {
        title,
        priority: priorityInput.value,
        done: false,
      });
      titleInput.value = '';
      ctx.toast('Yeni görev eklendi.');
      await drawList();
    });

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', async () => {
        filterBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        filter = btn.dataset.filter;
        await drawList();
      });
    });

    await drawList();
  },
};
