/**
 * 每日打卡系统 - 使用 localStorage 记录学习打卡
 */
const CheckinManager = (() => {
  const STORAGE_KEY = 'jp_business_checkin';

  /** 获取今日日期字符串 YYYY-MM-DD */
  function getToday() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  /** 从 localStorage 读取打卡记录数组 */
  function loadRecords() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  /** 保存打卡记录 */
  function saveRecords(records) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  }

  /** 今日是否已打卡 */
  function isCheckedInToday() {
    return loadRecords().includes(getToday());
  }

  /** 执行今日打卡 */
  function checkIn() {
    const records = loadRecords();
    const today = getToday();
    if (records.includes(today)) return false;
    records.push(today);
    records.sort();
    saveRecords(records);
    return true;
  }

  /** 计算连续学习天数 */
  function getStreak() {
    const records = loadRecords();
    if (records.length === 0) return 0;

    const today = getToday();
    const recordSet = new Set(records);
    let streak = 0;
    let cursor = new Date();

    if (!recordSet.has(today)) {
      cursor.setDate(cursor.getDate() - 1);
    }

    while (true) {
      const y = cursor.getFullYear();
      const m = String(cursor.getMonth() + 1).padStart(2, '0');
      const d = String(cursor.getDate()).padStart(2, '0');
      const key = `${y}-${m}-${d}`;
      if (recordSet.has(key)) {
        streak++;
        cursor.setDate(cursor.getDate() - 1);
      } else {
        break;
      }
    }
    return streak;
  }

  /** 获取最近 N 天的打卡记录 */
  function getRecentRecords(limit = 14) {
    return loadRecords().slice(-limit);
  }

  /** 更新页面上的打卡 UI */
  function updateUI() {
    const streak = getStreak();
    const checked = isCheckedInToday();

    const streakEls = [
      document.getElementById('streak-days'),
      document.getElementById('stat-streak'),
    ];
    streakEls.forEach((el) => {
      if (el) el.textContent = streak;
    });

    const btn = document.getElementById('btn-checkin');
    const status = document.getElementById('checkin-status');
    if (btn) {
      btn.disabled = checked;
      btn.textContent = checked ? '今日已打卡 ✓' : '今日打卡';
    }
    if (status) {
      status.textContent = checked ? '继续保持，明天见！' : '点击按钮记录今日学习';
      status.className = checked ? 'checkin-status done' : 'checkin-status';
    }

    renderHistory();
  }

  /** 渲染打卡历史 */
  function renderHistory() {
    const container = document.getElementById('checkin-history');
    if (!container) return;

    const records = getRecentRecords(14);
    const today = getToday();

    if (records.length === 0) {
      container.innerHTML = '<p class="empty-hint">暂无打卡记录，点击「今日打卡」开始吧！</p>';
      return;
    }

    container.innerHTML = records
      .map((date) => {
        const [, month, day] = date.split('-');
        const isToday = date === today;
        return `<div class="checkin-day${isToday ? ' today' : ''}" title="${date}">${month}/${day}</div>`;
      })
      .join('');
  }

  /** 绑定打卡按钮事件 */
  function init() {
    const btn = document.getElementById('btn-checkin');
    if (btn) {
      btn.addEventListener('click', () => {
        if (checkIn()) {
          updateUI();
        }
      });
    }
    updateUI();
  }

  return { init, getStreak, isCheckedInToday, checkIn, getRecentRecords };
})();
