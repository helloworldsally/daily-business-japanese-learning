/**
 * 词汇/句子卡片模块 - 支持随机与顺序模式、标签筛选
 */
const CardManager = (() => {
  let allData = [];
  const state = {
    vocab: { items: [], index: 0, mode: 'random', tag: '', showCn: false },
    sentence: { items: [], index: 0, mode: 'random', tag: '', showCn: false },
  };

  /** 按类别和标签筛选条目 */
  function filterItems(category, tag) {
    return allData.filter((item) => {
      if (item.category !== category) return false;
      if (tag && !item.tags.includes(tag)) return false;
      return true;
    });
  }

  /** 随机获取下一个索引 */
  function nextRandomIndex(items, currentIndex) {
    if (items.length <= 1) return 0;
    let idx;
    do {
      idx = Math.floor(Math.random() * items.length);
    } while (idx === currentIndex);
    return idx;
  }

  /** 渲染单张卡片内容 */
  function renderCard(type) {
    const s = state[type];
    const prefix = type === 'vocab' ? 'vocab' : 'sentence';
    const jaEl = document.getElementById(`${prefix}-ja`);
    const cnEl = document.getElementById(`${prefix}-cn`);
    const tagsEl = document.getElementById(`${prefix}-tags`);
    const counterEl = document.getElementById(`${prefix}-counter`);

    if (s.items.length === 0) {
      if (jaEl) jaEl.textContent = '暂无匹配内容';
      if (cnEl) cnEl.textContent = '';
      if (tagsEl) tagsEl.innerHTML = '';
      if (counterEl) counterEl.textContent = '0 / 0';
      s.showCn = false;
      updateCardView(type);
      return;
    }

    const item = s.items[s.index];
    if (jaEl) jaEl.textContent = item.content_ja;
    if (cnEl) cnEl.textContent = item.content_cn;
    if (tagsEl) {
      tagsEl.innerHTML = item.tags
        .map((t) => `<span class="tag tag-sm">${t}</span>`)
        .join('');
    }
    if (counterEl) {
      counterEl.textContent = `${s.index + 1} / ${s.items.length}`;
    }
    s.showCn = false;
    updateCardView(type);
  }

  /** 切换中日显示 */
  function updateCardView(type) {
    const prefix = type === 'vocab' ? 'vocab' : 'sentence';
    const s = state[type];
    const jaEl = document.getElementById(`${prefix}-ja`);
    const cnEl = document.getElementById(`${prefix}-cn`);
    const labelEl = document.getElementById(`${prefix}-category-label`);
    const toggleBtn = document.querySelector(`[data-toggle="${type}"]`);

    const categoryLabel = type === 'vocab' ? '词汇' : '句子';
    if (labelEl) labelEl.textContent = s.showCn ? '释义' : categoryLabel;
    if (jaEl) jaEl.hidden = s.showCn;
    if (cnEl) cnEl.hidden = !s.showCn;
    if (toggleBtn) toggleBtn.textContent = s.showCn ? '显示日语' : '显示中文';
  }

  /** 刷新某类卡片的条目列表 */
  function refreshItems(type) {
    const category = type === 'vocab' ? '词汇' : '句子';
    const s = state[type];
    s.items = filterItems(category, s.tag);
    s.index = 0;
    renderCard(type);
  }

  /** 导航：上一个 / 下一个 */
  function navigate(type, direction) {
    const s = state[type];
    if (s.items.length === 0) return;

    if (s.mode === 'random') {
      s.index = nextRandomIndex(s.items, s.index);
    } else {
      s.index = (s.index + direction + s.items.length) % s.items.length;
    }
    renderCard(type);
  }

  /** 切换中日显示 */
  function toggleCard(type) {
    state[type].showCn = !state[type].showCn;
    updateCardView(type);
  }

  /** 填充标签筛选下拉框 */
  function populateTagFilters(tags) {
    ['vocab-tag-filter', 'sentence-tag-filter'].forEach((id) => {
      const select = document.getElementById(id);
      if (!select) return;
      tags.forEach((tag) => {
        const opt = document.createElement('option');
        opt.value = tag;
        opt.textContent = tag;
        select.appendChild(opt);
      });
    });
  }

  /** 绑定事件 */
  function bindEvents() {
    document.querySelectorAll('.mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.target;
        const mode = btn.dataset.mode;
        const type = target === 'vocab' ? 'vocab' : 'sentence';
        state[type].mode = mode;

        document
          .querySelectorAll(`.mode-btn[data-target="${target}"]`)
          .forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });

    document.getElementById('vocab-tag-filter')?.addEventListener('change', (e) => {
      state.vocab.tag = e.target.value;
      refreshItems('vocab');
    });
    document.getElementById('sentence-tag-filter')?.addEventListener('change', (e) => {
      state.sentence.tag = e.target.value;
      refreshItems('sentence');
    });

    document.getElementById('vocab-prev')?.addEventListener('click', () => navigate('vocab', -1));
    document.getElementById('vocab-next')?.addEventListener('click', () => navigate('vocab', 1));
    document.getElementById('sentence-prev')?.addEventListener('click', () => navigate('sentence', -1));
    document.getElementById('sentence-next')?.addEventListener('click', () => navigate('sentence', 1));

    document.querySelectorAll('[data-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => toggleCard(btn.dataset.toggle));
    });
  }

  /** 初始化 */
  function init(data) {
    allData = data;
    refreshItems('vocab');
    refreshItems('sentence');
    bindEvents();
  }

  return { init, populateTagFilters, filterItems };
})();
