/**
 * 词库大全模块 - 浏览全部词汇与句子，支持搜索和筛选
 */
const GlossaryManager = (() => {
  let allItems = [];
  let filteredItems = [];

  const state = {
    search: '',
    category: '',
    tag: '',
  };

  /** HTML 转义 */
  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  /** 按条件筛选 */
  function applyFilter() {
    const keyword = state.search.trim().toLowerCase();

    filteredItems = allItems.filter((item) => {
      if (state.category && item.category !== state.category) return false;
      if (state.tag && !item.tags.includes(state.tag)) return false;
      if (keyword) {
        const inJa = item.content_ja.toLowerCase().includes(keyword);
        const inCn = item.content_cn.toLowerCase().includes(keyword);
        const inTags = item.tags.some((t) => t.toLowerCase().includes(keyword));
        if (!inJa && !inCn && !inTags) return false;
      }
      return true;
    });

    render();
  }

  /** 渲染表格 */
  function render() {
    const tbody = document.getElementById('glossary-tbody');
    const emptyEl = document.getElementById('glossary-empty');
    const countEl = document.getElementById('glossary-count');
    const table = document.getElementById('glossary-table');

    if (!tbody) return;

    if (countEl) {
      countEl.textContent = `共 ${filteredItems.length} 条`;
    }

    if (filteredItems.length === 0) {
      tbody.innerHTML = '';
      if (emptyEl) emptyEl.hidden = false;
      if (table) table.hidden = true;
      return;
    }

    if (emptyEl) emptyEl.hidden = true;
    if (table) table.hidden = false;

    tbody.innerHTML = filteredItems
      .map((item) => {
        const typeClass = item.category === '词汇' ? 'type-vocab' : 'type-sentence';
        const tagsHtml = item.tags
          .map((t) => `<span class="tag tag-sm">${escapeHtml(t)}</span>`)
          .join('');
        return `
          <tr>
            <td class="col-type"><span class="type-badge ${typeClass}">${escapeHtml(item.category)}</span></td>
            <td class="col-ja"><span class="glossary-ja">${escapeHtml(item.content_ja)}</span></td>
            <td class="col-cn">${escapeHtml(item.content_cn)}</td>
            <td class="col-tags"><div class="card-tags">${tagsHtml}</div></td>
          </tr>
        `;
      })
      .join('');
  }

  /** 填充标签下拉 */
  function populateTagFilter(tags) {
    const select = document.getElementById('glossary-tag-filter');
    if (!select) return;
    tags.forEach((tag) => {
      const opt = document.createElement('option');
      opt.value = tag;
      opt.textContent = tag;
      select.appendChild(opt);
    });
  }

  /** 绑定事件 */
  function bindEvents() {
    const searchEl = document.getElementById('glossary-search');
    const categoryEl = document.getElementById('glossary-category');
    const tagEl = document.getElementById('glossary-tag-filter');

    let debounceTimer;
    searchEl?.addEventListener('input', (e) => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        state.search = e.target.value;
        applyFilter();
      }, 200);
    });

    categoryEl?.addEventListener('change', (e) => {
      state.category = e.target.value;
      applyFilter();
    });

    tagEl?.addEventListener('change', (e) => {
      state.tag = e.target.value;
      applyFilter();
    });
  }

  /** 初始化 */
  function init(data) {
    allItems = data.filter((item) => item.category === '词汇' || item.category === '句子');
    filteredItems = [...allItems];

    const tags = [...new Set(allItems.flatMap((i) => i.tags))].sort();
    populateTagFilter(tags);
    bindEvents();
    render();
  }

  return { init };
})();
