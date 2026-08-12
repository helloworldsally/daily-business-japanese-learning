/**
 * 主应用入口 - 加载数据、初始化各模块、导航切换
 */
const App = (() => {
  let learningData = [];

  async function loadData() {
    try {
      const res = await fetch('data.json');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      return json.items || [];
    } catch (err) {
      console.error('数据加载失败:', err);
      showLoadError();
      return [];
    }
  }

  /** 从 data/kana-basics.json 加载假名/音节入门数据 */
  async function loadKanaBasics() {
    try {
      const res = await fetch('data/kana-basics.json');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      return json.items || [];
    } catch (err) {
      console.warn('假名入门数据加载失败:', err);
      return [];
    }
  }

  function showLoadError() {
    const main = document.querySelector('.main');
    if (!main) return;
    const banner = document.createElement('div');
    banner.className = 'card';
    banner.style.cssText = 'margin-bottom:1rem;border-color:var(--warning);background:#fffbeb;';
    banner.innerHTML = `
      <strong>⚠️ 数据加载失败</strong>
      <p style="margin-top:0.5rem;font-size:0.9rem;color:var(--text-muted);">
        请通过本地 HTTP 服务器访问本网站（不能直接双击打开 HTML 文件）。<br>
        在项目目录运行：<code style="background:var(--bg);padding:2px 6px;border-radius:4px;">python3 -m http.server 8080</code>
        然后访问 <code style="background:var(--bg);padding:2px 6px;border-radius:4px;">http://localhost:8080</code>
      </p>
    `;
    main.prepend(banner);
  }

  function collectTags(data) {
    const tagSet = new Set();
    data.forEach((item) => item.tags.forEach((t) => tagSet.add(t)));
    return [...tagSet].sort();
  }

  function updateDashboard(data) {
    const vocab = data.filter((i) => i.category === '词汇').length;
    const sentences = data.filter((i) => i.category === '句子').length;
    const emails = data.filter((i) => i.category === '邮件').length;

    const set = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    set('stat-vocab', vocab);
    set('stat-sentences', sentences);
    set('stat-emails', emails);

    const cloud = document.getElementById('tag-cloud');
    if (cloud) {
      const tags = collectTags(data);
      cloud.innerHTML = tags.map((t) => `<span class="tag">${t}</span>`).join('');
    }
  }

  function initNavigation() {
    const navBtns = document.querySelectorAll('.nav-btn');
    const sections = document.querySelectorAll('.section');
    const sidebar = document.getElementById('sidebar');
    const menuToggle = document.getElementById('menu-toggle');

    navBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const sectionId = btn.dataset.section;

        navBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        sections.forEach((s) => s.classList.remove('active'));
        document.getElementById(`section-${sectionId}`)?.classList.add('active');

        sidebar?.classList.remove('open');
      });
    });

    menuToggle?.addEventListener('click', () => {
      sidebar?.classList.toggle('open');
    });

    document.querySelector('.main')?.addEventListener('click', () => {
      if (window.innerWidth <= 768) {
        sidebar?.classList.remove('open');
      }
    });
  }

  async function init() {
    const [learningDataResult, kanaBasics] = await Promise.all([
      loadData(),
      loadKanaBasics(),
    ]);
    learningData = learningDataResult;

    if (learningData.length > 0) {
      const tags = collectTags(learningData);
      updateDashboard(learningData);
      CardManager.init(learningData);
      CardManager.populateTagFilters(tags);
      GlossaryManager.init(learningData);
      EmailManager.init(learningData);
    }

    TypingManager.init(learningData, kanaBasics);

    CheckinManager.init();
    ThemeManager.initUI();
    initNavigation();
  }

  return { init };
})();

document.addEventListener('DOMContentLoaded', () => App.init());
