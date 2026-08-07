/**
 * 打字练习模块 - 实时对比输入与目标文本，100% 完成后自动换题
 */
const TypingManager = (() => {
  let pool = [];
  let currentItem = null;
  let startTime = null;
  let isAdvancing = false;

  const AUTO_ADVANCE_DELAY = 2000;

  /** 按类别更新练习题池 */
  function updatePool(category) {
    pool = TypingManager._allData
      ? TypingManager._allData.filter((item) => item.category === category)
      : [];
  }

  /** 随机选取一题 */
  function pickRandom() {
    if (pool.length === 0) {
      currentItem = null;
      return;
    }
    if (pool.length === 1) {
      currentItem = pool[0];
      return;
    }
    let next;
    do {
      next = pool[Math.floor(Math.random() * pool.length)];
    } while (currentItem && next.id === currentItem.id);
    currentItem = next;
  }

  /** 清除完成状态样式 */
  function clearSuccessState() {
    const panel = document.querySelector('.typing-panel');
    panel?.classList.remove('typing-complete');
    isAdvancing = false;
  }

  /** 渲染目标文本与重置输入 */
  function renderExercise() {
    clearSuccessState();

    const targetEl = document.getElementById('typing-target');
    const cnEl = document.getElementById('typing-cn');
    const inputEl = document.getElementById('typing-input');
    const compareEl = document.getElementById('typing-compare');

    if (!currentItem) {
      if (targetEl) targetEl.textContent = '暂无练习题';
      if (cnEl) cnEl.textContent = '';
      return;
    }

    if (targetEl) targetEl.textContent = currentItem.content_ja;
    if (cnEl) cnEl.textContent = currentItem.content_cn;
    if (inputEl) {
      inputEl.value = '';
      inputEl.disabled = false;
      inputEl.focus();
    }
    if (compareEl) compareEl.innerHTML = '';
    startTime = null;

    updateStats('', currentItem.content_ja);
  }

  /** 逐字对比输入与目标 */
  function compareInput(input, target) {
    let correct = 0;
    const maxLen = Math.max(input.length, target.length);
    let html = '';

    for (let i = 0; i < maxLen; i++) {
      const targetChar = target[i];
      const inputChar = input[i];

      if (i < input.length) {
        if (inputChar === targetChar) {
          html += `<span class="char-correct">${escapeChar(inputChar)}</span>`;
          correct++;
        } else {
          html += `<span class="char-incorrect">${escapeChar(inputChar || ' ')}</span>`;
        }
      } else if (i < target.length) {
        html += `<span class="char-pending">${escapeChar(targetChar)}</span>`;
      }
    }

    const typedLen = input.length;
    const accuracy = typedLen > 0 ? Math.round((correct / typedLen) * 100) : 0;

    return { correct, total: typedLen, accuracy, html };
  }

  /** 转义特殊字符用于 HTML 展示 */
  function escapeChar(ch) {
    if (ch === '\n') return '↵<br>';
    if (ch === ' ') return '&nbsp;';
    const div = document.createElement('div');
    div.textContent = ch;
    return div.innerHTML;
  }

  /** 计算打字速度（字/分钟） */
  function calcWPM(charCount, elapsedMs) {
    if (!elapsedMs || elapsedMs < 100) return 0;
    const minutes = elapsedMs / 60000;
    return Math.round(charCount / minutes);
  }

  /** 100% 完成时触发自动换题 */
  function handleComplete(input, target) {
    if (isAdvancing) return;
    if (input !== target || target.length === 0) return;

    isAdvancing = true;
    const panel = document.querySelector('.typing-panel');
    const inputEl = document.getElementById('typing-input');
    const accuracyEl = document.getElementById('typing-accuracy');

    panel?.classList.add('typing-complete');
    if (accuracyEl) accuracyEl.style.color = 'var(--success)';
    if (inputEl) inputEl.disabled = true;

    setTimeout(() => {
      newExercise();
    }, AUTO_ADVANCE_DELAY);
  }

  /** 更新统计面板 */
  function updateStats(input, target) {
    const { correct, total, accuracy, html } = compareInput(input, target);

    const compareEl = document.getElementById('typing-compare');
    const accuracyEl = document.getElementById('typing-accuracy');
    const progressEl = document.getElementById('typing-progress');
    const wpmEl = document.getElementById('typing-wpm');

    if (compareEl) {
      compareEl.innerHTML = html || '<span class="char-pending">开始输入...</span>';
    }
    if (accuracyEl) accuracyEl.textContent = `${accuracy}%`;
    if (progressEl) progressEl.textContent = `${correct} / ${target.length}`;

    if (wpmEl && startTime) {
      wpmEl.textContent = String(calcWPM(total, Date.now() - startTime));
    } else if (wpmEl) {
      wpmEl.textContent = '0';
    }

    if (accuracyEl && input === target && target.length > 0) {
      accuracyEl.style.color = 'var(--success)';
    } else if (accuracyEl) {
      accuracyEl.style.color = '';
    }

    handleComplete(input, target);
  }

  /** 处理输入事件 */
  function onInput(e) {
    if (!currentItem || isAdvancing) return;
    const input = e.target.value;

    if (!startTime && input.length > 0) {
      startTime = Date.now();
    }

    updateStats(input, currentItem.content_ja);
  }

  /** 换一题 */
  function newExercise() {
    pickRandom();
    renderExercise();
  }

  /** 重置当前题 */
  function reset() {
    clearSuccessState();
    const inputEl = document.getElementById('typing-input');
    if (inputEl) {
      inputEl.value = '';
      inputEl.disabled = false;
    }
    startTime = null;
    if (currentItem) {
      updateStats('', currentItem.content_ja);
    }
  }

  /** 绑定事件 */
  function bindEvents() {
    document.getElementById('typing-input')?.addEventListener('input', onInput);
    document.getElementById('typing-new')?.addEventListener('click', newExercise);
    document.getElementById('typing-reset')?.addEventListener('click', reset);

    document.getElementById('typing-category')?.addEventListener('change', (e) => {
      updatePool(e.target.value);
      newExercise();
    });
  }

  /** 初始化 */
  function init(data) {
    TypingManager._allData = data;
    updatePool('词汇');
    bindEvents();
    newExercise();
  }

  return { init };
})();
