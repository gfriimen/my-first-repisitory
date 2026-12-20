/**
 * MODÜL: Hızlı Notlar (notes.module.js)
 * Bağımsız not defteri modülü. Not ekle, düzenle veya sil.
 */

export default {
  id: 'notes',
  title: 'Hızlı Notlar',
  group: 'Çalışma Alanı',
  description: 'Kısa notlar al ve düzenle.',
  icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>`,

  async render(ctx) {
    let editingId = null;

    ctx.container.innerHTML = `
      <div class="page-header">
        <div>
          <h1>Hızlı Notlar</h1>
          <p class="muted-text">Fikirlerini ve proje notlarını burada sakla.</p>
        </div>
      </div>

      <div class="split-module">
        <section class="card">
          <h3 id="note-form-title" style="margin-bottom: 14px;">Yeni Not</h3>
          <form id="note-form" class="stack-form">
            <input type="text" id="note-title" class="input" placeholder="Not başlığı..." required />
            <textarea id="note-content" class="input textarea" rows="5" placeholder="Not içeriğini yaz..." required></textarea>
            <div class="btn-row">
              <button type="submit" class="btn-primary btn-compact" id="note-save-btn">Kaydet</button>
              <button type="button" class="btn-secondary btn-compact" id="note-cancel-btn" hidden>İptal</button>
            </div>
          </form>
        </section>

        <section class="notes-grid" id="notes-grid"></section>
      </div>
    `;

    const form = ctx.container.querySelector('#note-form');
    const formTitle = ctx.container.querySelector('#note-form-title');
    const titleInput = ctx.container.querySelector('#note-title');
    const contentInput = ctx.container.querySelector('#note-content');
    const saveBtn = ctx.container.querySelector('#note-save-btn');
    const cancelBtn = ctx.container.querySelector('#note-cancel-btn');
    const gridEl = ctx.container.querySelector('#notes-grid');

    function resetForm() {
      editingId = null;
      form.reset();
      formTitle.textContent = 'Yeni Not';
      saveBtn.textContent = 'Kaydet';
      cancelBtn.hidden = true;
    }

    async function drawNotes() {
      const notes = await ctx.backend.list('notes');
      if (notes.length === 0) {
        gridEl.innerHTML = `<div class="card"><p class="empty-inline">Henüz kayıtlı not yok.</p></div>`;
        return;
      }

      gridEl.innerHTML = notes
        .map((n) => {
          const dateStr = new Date(n.updatedAt || n.createdAt || Date.now()).toLocaleDateString('tr-TR', {
            day: '2-digit',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit',
          });
          return `
            <article class="card note-card" data-id="${ctx.escapeHtml(n.id)}">
              <div class="note-card-top">
                <h4>${ctx.escapeHtml(n.title)}</h4>
                <div class="row-actions">
                  <button type="button" class="text-link note-edit">Düzenle</button>
                  <button type="button" class="text-link text-danger note-delete">Sil</button>
                </div>
              </div>
              <p class="note-body">${ctx.escapeHtml(n.content)}</p>
              <span class="note-date">${dateStr}</span>
            </article>`;
        })
        .join('');

      gridEl.querySelectorAll('.note-card').forEach((card) => {
        const id = card.dataset.id;
        card.querySelector('.note-edit').addEventListener('click', () => {
          const item = notes.find((x) => x.id === id);
          if (!item) return;
          editingId = id;
          titleInput.value = item.title;
          contentInput.value = item.content;
          formTitle.textContent = 'Notu Düzenle';
          saveBtn.textContent = 'Güncelle';
          cancelBtn.hidden = false;
          titleInput.focus();
        });
        card.querySelector('.note-delete').addEventListener('click', async () => {
          await ctx.backend.remove('notes', id);
          if (editingId === id) resetForm();
          ctx.toast('Not silindi.');
          await drawNotes();
        });
      });
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const title = titleInput.value.trim();
      const content = contentInput.value.trim();
      if (!title || !content) return;

      if (editingId) {
        await ctx.backend.update('notes', editingId, { title, content });
        ctx.toast('Not güncellendi.');
      } else {
        await ctx.backend.create('notes', { title, content });
        ctx.toast('Not kaydedildi.');
      }
      resetForm();
      await drawNotes();
    });

    cancelBtn.addEventListener('click', resetForm);
    await drawNotes();
  },
};
