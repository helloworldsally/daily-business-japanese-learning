/**
 * 打字练习模块 - 支持假名/音节入门、词汇/句子进阶，联动虚拟键盘
 */
const TypingManager = (() => {
  let mainData = [];
  let basicsData = [];
  let pool = [];
  let currentItem = null;
  let currentMode = '假名';
  let letterSubtype = '';
  let startTime = null;
  let isAdvancing = false;
  let keyIndex = 0;
  let parsedKeys = [];

  const AUTO_ADVANCE_DELAY_BASICS = 500;
  const AUTO_ADVANCE_DELAY_ADVANCED = 900;
  const BASICS_MODES = ['假名', '音节'];

  function isBasicsMode() {
    return BASICS_MODES.includes(currentMode);
  }

  function updatePool() {
    if (currentMode === '假名') {
      pool = basicsData.filter((item) => item.category === '假名');
      if (letterSubtype) {
        pool = pool.filter((item) => item.subtype === letterSubtype);
      }
    } else if (currentMode === '音节') {
      pool = basicsData.filter((item) => item.category === '音节');
    } else {
      pool = mainData.filter((item) => item.category === currentMode);
    }
  }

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

  function resetKeyProgress() {
    keyIndex = 0;
    parsedKeys = currentItem?.key_sequence
      ? KeyboardManager.parseKeySequence(currentItem.key_sequence)
      : [];
    if (isBasicsMode() && currentItem?.key_sequence) {
      KeyboardManager.updateKeyHint(currentItem.key_sequence, keyIndex);
    } else {
      KeyboardManager.clearHighlight();
      const hintEl = document.getElementById('typing-key-hint');
      if (hintEl) hintEl.innerHTML = '';
    }
  }

  function updateControlsUI() {
    const subtypeEl = document.getElementById('typing-subtype');
    const categoryEl = document.getElementById('typing-category');
    const hintWrap = document.getElementById('typing-key-hint-wrap');
    const inputEl = document.getElementById('typing-input');
    const imeTip = document.getElementById('typing-ime-tip');

    if (subtypeEl) subtypeEl.hidden = currentMode !== '假名';
    if (categoryEl) categoryEl.hidden = true;
    if (hintWrap) hintWrap.hidden = !isBasicsMode();
    if (imeTip) imeTip.hidden = !isBasicsMode();
    if (inputEl) inputEl.rows = isBasicsMode() ? 2 : 4;
  }

  function clearSuccessState() {
    document.querySelector('.typing-panel')?.classList.remove('typing-complete');
    isAdvancing = false;
  }

  function renderExercise() {
    clearSuccessState();

    const targetEl = document.getElementById('typing-target');
    const cnEl = document.getElementById('typing-cn');
    const inputEl = document.getElementById('typing-input');
    const compareEl = document.getElementById('typing-compare');

    if (!currentItem) {
      if (targetEl) targetEl.textContent = '暂无练习题';
      if (cnEl) cnEl.textContent = '';
      KeyboardManager.clearHighlight();
      return;
    }

    if (targetEl) {
      targetEl.textContent = currentItem.content_ja;
      targetEl.classList.toggle('target-large', isBasicsMode());
    }
    if (cnEl) cnEl.textContent = currentItem.content_cn || '';
    if (inputEl) {
      inputEl.value = '';
      inputEl.disabled = false;
      inputEl.focus();
    }
    if (compareEl) compareEl.innerHTML = '';
    startTime = null;
    resetKeyProgress();
    updateStats('', currentItem.content_ja);
  }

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

  function escapeChar(ch) {
    if (ch === '\n') return '↵<br>';
    if (ch === ' ') return '&nbsp;';
    const div = document.createElement('div');
    div.textContent = ch;
    return div.innerHTML;
  }

  function calcWPM(charCount, elapsedMs) {
    if (!elapsedMs || elapsedMs < 100) return 0;
    return Math.round(charCount / (elapsedMs / 60000));
  }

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
    KeyboardManager.clearHighlight();

    setTimeout(newExercise, isBasicsMode() ? AUTO_ADVANCE_DELAY_BASICS : AUTO_ADVANCE_DELAY_ADVANCED);
  }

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
    if (wpmEl) {
      wpmEl.textContent = startTime ? String(calcWPM(total, Date.now() - startTime)) : '0';
    }

    if (accuracyEl) {
      accuracyEl.style.color = input === target && target.length > 0 ? 'var(--success)' : '';
    }

    handleComplete(input, target);
  }

  function onKeyDown(e) {
    if (!currentItem || !isBasicsMode() || isAdvancing) return;
    if (e.key === 'Backspace' && keyIndex > 0) {
      keyIndex = Math.max(0, keyIndex - 1);
      KeyboardManager.updateKeyHint(currentItem.key_sequence, keyIndex);
      return;
    }
    if (parsedKeys.length && keyIndex < parsedKeys.length) {
      const expected = parsedKeys[keyIndex];
      if (KeyboardManager.matchKeyEvent(e, expected)) {
        const next = parsedKeys[keyIndex];
        KeyboardManager.highlightKey(next.key, next.shift, 'pressed');
        keyIndex++;
        KeyboardManager.updateKeyHint(currentItem.key_sequence, keyIndex);
      }
    }
  }

  function onInput(e) {
    if (!currentItem || isAdvancing) return;
    const input = e.target.value;

    if (!startTime && input.length > 0) startTime = Date.now();

    if (isBasicsMode() && parsedKeys.length) {
      const ratio = input.length / currentItem.content_ja.length;
      const estimated = Math.min(
        parsedKeys.length,
        Math.floor(ratio * parsedKeys.length)
      );
      if (estimated < keyIndex) {
        keyIndex = estimated;
        KeyboardManager.updateKeyHint(currentItem.key_sequence, keyIndex);
      }
    }

    updateStats(input, currentItem.content_ja);
  }

  function newExercise() {
    pickRandom();
    renderExercise();
  }

  function reset() {
    clearSuccessState();
    const inputEl = document.getElementById('typing-input');
    if (inputEl) {
      inputEl.value = '';
      inputEl.disabled = false;
    }
    startTime = null;
    resetKeyProgress();
    if (currentItem) updateStats('', currentItem.content_ja);
  }

  function setMode(mode) {
    currentMode = mode;
    document.querySelectorAll('[data-typing-mode]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.typingMode === mode);
    });
    updateControlsUI();
    updatePool();
    newExercise();
  }

  function bindEvents() {
    const inputEl = document.getElementById('typing-input');
    inputEl?.addEventListener('input', onInput);
    inputEl?.addEventListener('keydown', onKeyDown);

    document.getElementById('typing-new')?.addEventListener('click', newExercise);
    document.getElementById('typing-reset')?.addEventListener('click', reset);

    document.getElementById('typing-category')?.addEventListener('change', () => {
      if (!isBasicsMode()) {
        updatePool();
        newExercise();
      }
    });

    document.getElementById('typing-subtype')?.addEventListener('change', (e) => {
      letterSubtype = e.target.value;
      updatePool();
      newExercise();
    });

    document.querySelectorAll('[data-typing-mode]').forEach((btn) => {
      btn.addEventListener('click', () => setMode(btn.dataset.typingMode));
    });
  }

  function init(data, basics) {
    mainData = data || [];
    basicsData = basics || [];
    KeyboardManager.render('typing-keyboard');
    bindEvents();
    setMode('假名');
  }

  return { init };
})();
