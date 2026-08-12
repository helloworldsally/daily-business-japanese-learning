/**
 * 虚拟日语键盘（罗马字输入）- 渲染 QWERTY 布局并支持按键高亮
 */
const KeyboardManager = (() => {
  /** QWERTY 键位布局（罗马字 + 平假名提示） */
  const ROWS = [
    [
      { en: 'q', code: 'KeyQ' },
      { en: 'w', code: 'KeyW' },
      { en: 'e', code: 'KeyE', ja: 'え' },
      { en: 'r', code: 'KeyR' },
      { en: 't', code: 'KeyT' },
      { en: 'y', code: 'KeyY' },
      { en: 'u', code: 'KeyU', ja: 'う' },
      { en: 'i', code: 'KeyI', ja: 'い' },
      { en: 'o', code: 'KeyO', ja: 'お' },
      { en: 'p', code: 'KeyP' },
    ],
    [
      { en: 'a', code: 'KeyA', ja: 'あ' },
      { en: 's', code: 'KeyS' },
      { en: 'd', code: 'KeyD' },
      { en: 'f', code: 'KeyF' },
      { en: 'g', code: 'KeyG' },
      { en: 'h', code: 'KeyH' },
      { en: 'j', code: 'KeyJ' },
      { en: 'k', code: 'KeyK' },
      { en: 'l', code: 'KeyL' },
    ],
    [
      { en: 'z', code: 'KeyZ' },
      { en: 'x', code: 'KeyX' },
      { en: 'c', code: 'KeyC' },
      { en: 'v', code: 'KeyV' },
      { en: 'b', code: 'KeyB' },
      { en: 'n', code: 'KeyN', ja: 'ん' },
      { en: 'm', code: 'KeyM' },
    ],
  ];

  const KEY_TO_CODE = {};
  ROWS.flat().forEach((key) => {
    KEY_TO_CODE[key.en.toLowerCase()] = key.code;
  });

  let visible = true;

  function render(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = `
      <div class="vk-header">
        <span class="vk-title">罗马字日语键盘</span>
        <button type="button" class="btn btn-ghost btn-sm" id="vk-toggle">收起</button>
      </div>
      <p class="vk-tip">请切换系统输入法为「日语（罗马字）」后练习 · 大写字母表示 Shift</p>
      <div class="vk-board" id="vk-board"></div>
    `;

    const board = document.getElementById('vk-board');
    if (!board) return;

    board.innerHTML = ROWS.map(
      (row) => `
        <div class="vk-row">
          ${row
            .map(
              (key) => `
            <div class="vk-key" data-code="${key.code}" data-en="${key.en.toLowerCase()}">
              ${key.ja ? `<span class="vk-ja">${key.ja}</span>` : ''}
              <span class="vk-en">${key.en}</span>
            </div>
          `
            )
            .join('')}
        </div>
      `
    ).join('');

    document.getElementById('vk-toggle')?.addEventListener('click', toggle);
  }

  function toggle() {
    visible = !visible;
    const board = document.getElementById('vk-board');
    const tip = document.querySelector('.vk-tip');
    const btn = document.getElementById('vk-toggle');
    if (board) board.hidden = !visible;
    if (tip) tip.hidden = !visible;
    if (btn) btn.textContent = visible ? '收起' : '展开';
  }

  function clearHighlight() {
    document.querySelectorAll('.vk-key.active, .vk-key.pressed').forEach((el) => {
      el.classList.remove('active', 'pressed', 'shift-needed');
    });
  }

  function highlightKey(enKey, shift = false, style = 'active') {
    clearHighlight();
    const code = KEY_TO_CODE[enKey.toLowerCase()];
    if (!code) return;

    const el = document.querySelector(`.vk-key[data-code="${code}"]`);
    if (el) {
      el.classList.add(style);
      if (shift) el.classList.add('shift-needed');
    }
  }

  function parseKeySequence(seq) {
    if (!seq) return [];
    const keys = [];
    for (const ch of seq) {
      if (ch >= 'A' && ch <= 'Z') {
        keys.push({ key: ch.toLowerCase(), shift: true });
      } else if (ch >= 'a' && ch <= 'z') {
        keys.push({ key: ch, shift: false });
      }
    }
    return keys;
  }

  function formatKeyHint(keys, index = 0) {
    if (!keys.length) return '';
    return keys
      .map((k, i) => {
        const label = k.shift ? k.key.toUpperCase() : k.key;
        if (i === index) return `<strong class="key-hint-next">${label}</strong>`;
        if (i < index) return `<span class="key-hint-done">${label}</span>`;
        return `<span class="key-hint-pending">${label}</span>`;
      })
      .join(' → ');
  }

  function updateKeyHint(keySequence, keyIndex, hintElId = 'typing-key-hint') {
    const keys = parseKeySequence(keySequence);
    const hintEl = document.getElementById(hintElId);

    if (!keys.length) {
      if (hintEl) hintEl.innerHTML = '';
      clearHighlight();
      return;
    }

    if (hintEl) {
      hintEl.innerHTML = `按键顺序：${formatKeyHint(keys, keyIndex)}`;
    }

    if (keyIndex < keys.length) {
      const next = keys[keyIndex];
      highlightKey(next.key, next.shift, 'active');
    } else {
      clearHighlight();
    }
  }

  function matchKeyEvent(e, expected) {
    if (!expected) return false;
    const pressed = e.key.length === 1 ? e.key.toLowerCase() : '';
    const shiftMatch = expected.shift ? e.shiftKey : !e.shiftKey;
    return pressed === expected.key && shiftMatch;
  }

  return {
    render,
    toggle,
    clearHighlight,
    highlightKey,
    parseKeySequence,
    formatKeyHint,
    updateKeyHint,
    matchKeyEvent,
    KEY_TO_CODE,
  };
})();
