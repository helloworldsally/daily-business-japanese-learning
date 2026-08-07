/**
 * 邮件模板模块 - 展示软件行业商务邮件示例
 */
const EmailManager = (() => {
  let emails = [];
  let activeId = null;

  /** 从日文内容提取邮件主题 */
  function extractSubject(contentJa) {
    const match = contentJa.match(/^件名[:：]\s*(.+)/);
    return match ? match[1].trim() : '商务邮件';
  }

  /** 渲染邮件列表 */
  function renderList() {
    const list = document.getElementById('email-list');
    if (!list) return;

    if (emails.length === 0) {
      list.innerHTML = '<p class="empty-hint">暂无邮件模板</p>';
      return;
    }

    list.innerHTML = emails
      .map((email) => {
        const subject = extractSubject(email.content_ja);
        const preview = email.content_ja.replace(/^件名[:：].*\n/, '').slice(0, 40);
        const active = email.id === activeId ? ' active' : '';
        return `
          <div class="email-item${active}" data-id="${email.id}">
            <div class="email-item-title">${subject}</div>
            <div class="email-item-preview">${preview}...</div>
          </div>
        `;
      })
      .join('');

    list.querySelectorAll('.email-item').forEach((el) => {
      el.addEventListener('click', () => {
        showDetail(Number(el.dataset.id));
      });
    });
  }

  /** 展示邮件详情（中日对照） */
  function showDetail(id) {
    const email = emails.find((e) => e.id === id);
    if (!email) return;

    activeId = id;
    renderList();

    const detail = document.getElementById('email-detail');
    if (!detail) return;

    const subject = extractSubject(email.content_ja);
    const bodyJa = email.content_ja.replace(/^件名[:：].*\n\n?/, '');
    const bodyCn = email.content_cn.replace(/^主题：.*\n\n?/, '');

    detail.innerHTML = `
      <div class="email-detail-header">
        <div class="email-detail-title">${subject}</div>
        <div class="card-tags">
          ${email.tags.map((t) => `<span class="tag tag-sm">${t}</span>`).join('')}
        </div>
      </div>
      <div class="email-content-block">
        <label>日语原文</label>
        <div class="email-ja">${escapeHtml(bodyJa)}</div>
      </div>
      <div class="email-content-block">
        <label>中文对照</label>
        <div class="email-cn">${escapeHtml(bodyCn)}</div>
      </div>
    `;
  }

  /** HTML 转义，防止 XSS */
  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  /** 按标签筛选 */
  function filterByTag(tag) {
    const allEmails = EmailManager._allEmails || emails;
    emails = tag
      ? allEmails.filter((e) => e.tags.includes(tag))
      : [...allEmails];
    activeId = emails.length > 0 ? emails[0].id : null;
    renderList();
    if (activeId) showDetail(activeId);
    else {
      const detail = document.getElementById('email-detail');
      if (detail) detail.innerHTML = '<p class="empty-hint">暂无匹配邮件</p>';
    }
  }

  /** 填充标签筛选 */
  function populateTagFilter(tags) {
    const select = document.getElementById('email-tag-filter');
    if (!select) return;
    tags.forEach((tag) => {
      const opt = document.createElement('option');
      opt.value = tag;
      opt.textContent = tag;
      select.appendChild(opt);
    });
    select.addEventListener('change', (e) => filterByTag(e.target.value));
  }

  /** 初始化 */
  function init(data) {
    EmailManager._allEmails = data.filter((item) => item.category === '邮件');
    emails = [...EmailManager._allEmails];
    populateTagFilter(
      [...new Set(emails.flatMap((e) => e.tags))].sort()
    );
    if (emails.length > 0) {
      showDetail(emails[0].id);
    }
  }

  return { init, populateTagFilter };
})();
