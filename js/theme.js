/**
 * 主题管理 - 预设切换、自定义主色/强调色、深色模式，localStorage 持久化
 */
const ThemeManager = (() => {
  const STORAGE_KEY = 'jp_business_theme';

  /** 默认主题 — 商务简洁风 */
  const DEFAULT = {
    primary: '#334e68',
    accent: '#c9aa71',
    dark: false,
    preset: 'default',
  };

  /** 预设主题 */
  const PRESETS = [
    {
      id: 'default',
      name: '商务默认',
      primary: '#334e68',
      accent: '#c9aa71',
      dark: false,
    },
    {
      id: 'ac',
      name: '动森',
      primary: '#72b06f',
      accent: '#f2c94c',
      dark: false,
      theme: {
        bg: '#fff8e7',
        sidebarBg: '#5a8f5a',
        sidebarText: '#e8f5e0',
        text: '#5c4a3a',
        textMuted: '#8b7355',
        border: '#e8dcc8',
      },
    },
    { id: 'ocean', name: '经典蓝', primary: '#2563eb', accent: '#0ea5e9', dark: false },
    { id: 'emerald', name: '翡翠绿', primary: '#059669', accent: '#14b8a6', dark: false },
    { id: 'violet', name: '紫罗兰', primary: '#7c3aed', accent: '#a78bfa', dark: false },
    { id: 'rose', name: '珊瑚红', primary: '#e11d48', accent: '#fb7185', dark: false },
    { id: 'amber', name: '琥珀橙', primary: '#d97706', accent: '#fbbf24', dark: false },
    { id: 'dark', name: '深色', primary: '#3b82f6', accent: '#38bdf8', dark: true },
  ];

  function hexToRgb(hex) {
    const h = hex.replace('#', '');
    const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
    const n = parseInt(full, 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }

  function rgbToHex(r, g, b) {
    return `#${[r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('')}`;
  }

  function adjustHex(hex, amount) {
    const { r, g, b } = hexToRgb(hex);
    const f = amount / 100;
    return rgbToHex(r + (255 - r) * f, g + (255 - g) * f, b + (255 - b) * f);
  }

  function darkenHex(hex, amount) {
    return adjustHex(hex, -amount);
  }

  function hexAlpha(hex, alpha) {
    const { r, g, b } = hexToRgb(hex);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function buildVariables(primary, accent, dark, extras = {}) {
    if (dark) {
      return {
        '--bg': '#0f172a',
        '--surface': '#1e293b',
        '--sidebar-bg': '#020617',
        '--sidebar-text': '#94a3b8',
        '--sidebar-active': '#f8fafc',
        '--primary': primary,
        '--primary-hover': darkenHex(primary, 12),
        '--primary-light': hexAlpha(primary, 0.18),
        '--accent': accent,
        '--success': '#34d399',
        '--error': '#f87171',
        '--warning': '#fbbf24',
        '--text': '#f1f5f9',
        '--text-muted': '#94a3b8',
        '--border': '#334155',
        '--hint-bg': hexAlpha(primary, 0.12),
        '--hint-border': hexAlpha(primary, 0.35),
        '--success-bg': hexAlpha('#34d399', 0.15),
        '--success-border': hexAlpha('#34d399', 0.35),
        '--nav-active-bg': hexAlpha(primary, 0.22),
        '--keyboard-active': hexAlpha(primary, 0.25),
        '--keyboard-pressed': hexAlpha('#34d399', 0.2),
        '--keyboard-shift': hexAlpha('#fbbf24', 0.25),
        '--tag-primary-bg': hexAlpha(primary, 0.2),
        '--tag-primary-text': adjustHex(primary, 25),
        '--tag-success-bg': hexAlpha('#34d399', 0.18),
        '--tag-success-text': '#6ee7b7',
        '--shadow': '0 1px 3px rgba(0, 0, 0, 0.35)',
        '--shadow-md': '0 4px 12px rgba(0, 0, 0, 0.45)',
      };
    }

    return {
      '--bg': extras.bg || '#f7f8fa',
      '--surface': '#ffffff',
      '--sidebar-bg': extras.sidebarBg || '#0f1419',
      '--sidebar-text': extras.sidebarText || '#94a3b8',
      '--sidebar-active': '#ffffff',
      '--primary': primary,
      '--primary-hover': darkenHex(primary, 10),
      '--primary-light': hexAlpha(primary, 0.14),
      '--accent': accent,
      '--success': '#10b981',
      '--error': '#ef4444',
      '--warning': '#f59e0b',
      '--text': extras.text || '#1a2332',
      '--text-muted': extras.textMuted || '#64748b',
      '--border': extras.border || '#e8ecf1',
      '--hint-bg': hexAlpha(primary, 0.08),
      '--hint-border': hexAlpha(primary, 0.25),
      '--success-bg': hexAlpha('#10b981', 0.08),
      '--success-border': hexAlpha('#10b981', 0.35),
      '--nav-active-bg': hexAlpha(accent, 0.16),
      '--keyboard-active': hexAlpha(primary, 0.15),
      '--keyboard-pressed': hexAlpha('#10b981', 0.15),
      '--keyboard-shift': '#fef3c7',
      '--tag-primary-bg': hexAlpha(primary, 0.12),
      '--tag-primary-text': darkenHex(primary, 5),
      '--tag-success-bg': hexAlpha('#10b981', 0.12),
      '--tag-success-text': darkenHex('#10b981', 15),
      '--shadow': '0 1px 3px rgba(0, 0, 0, 0.08)',
      '--shadow-md': '0 4px 12px rgba(0, 0, 0, 0.1)',
    };
  }

  function applyVariables(vars, presetId = '') {
    const root = document.documentElement;
    Object.entries(vars).forEach(([key, val]) => root.style.setProperty(key, val));
    root.dataset.theme = vars['--primary'];
    root.classList.toggle('theme-dark', vars['--bg'] === '#0f172a');
    root.classList.toggle('theme-ac', presetId === 'ac');
  }

  function saveConfig(config) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  }

  function loadConfig() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? { ...DEFAULT, ...JSON.parse(raw) } : { ...DEFAULT };
    } catch {
      return { ...DEFAULT };
    }
  }

  function getPresetExtras(presetId) {
    return PRESETS.find((p) => p.id === presetId)?.theme || {};
  }

  function applyConfig(config) {
    const extras = getPresetExtras(config.preset);
    const vars = buildVariables(config.primary, config.accent, config.dark, extras);
    applyVariables(vars, config.preset);
    saveConfig(config);
    syncUI(config);
  }

  function applyPreset(presetId) {
    const preset = PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    applyConfig({
      preset: preset.id,
      primary: preset.primary,
      accent: preset.accent,
      dark: preset.dark,
    });
  }

  function applyCustom(primary, accent, dark) {
    applyConfig({ preset: 'custom', primary, accent, dark });
  }

  function reset() {
    applyPreset('default');
  }

  function applySaved() {
    const config = loadConfig();
    const extras = getPresetExtras(config.preset);
    const vars = buildVariables(config.primary, config.accent, config.dark, extras);
    applyVariables(vars, config.preset);
  }

  function syncUI(config) {
    const primaryInput = document.getElementById('theme-primary');
    const accentInput = document.getElementById('theme-accent');
    const darkInput = document.getElementById('theme-dark');

    if (primaryInput) primaryInput.value = config.primary;
    if (accentInput) accentInput.value = config.accent;
    if (darkInput) darkInput.checked = config.dark;

    document.querySelectorAll('.theme-preset-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.preset === config.preset);
    });
  }

  function initUI() {
    const presetsEl = document.getElementById('theme-presets');
    if (presetsEl) {
      presetsEl.innerHTML = PRESETS.map(
        (p) => `
          <button type="button" class="theme-preset-btn" data-preset="${p.id}"
            title="${p.name}" aria-label="${p.name}"
            style="--swatch-primary:${p.primary};--swatch-accent:${p.accent}">
            <span class="swatch"></span>
          </button>
        `
      ).join('');

      presetsEl.querySelectorAll('.theme-preset-btn').forEach((btn) => {
        btn.addEventListener('click', () => applyPreset(btn.dataset.preset));
      });
    }

    document.getElementById('theme-primary')?.addEventListener('input', (e) => {
      const config = loadConfig();
      applyCustom(e.target.value, config.accent, config.dark);
    });

    document.getElementById('theme-accent')?.addEventListener('input', (e) => {
      const config = loadConfig();
      applyCustom(config.primary, e.target.value, config.dark);
    });

    document.getElementById('theme-dark')?.addEventListener('change', (e) => {
      const config = loadConfig();
      applyCustom(config.primary, config.accent, e.target.checked);
    });

    document.getElementById('theme-reset')?.addEventListener('click', reset);

    document.getElementById('theme-panel-toggle')?.addEventListener('click', () => {
      const body = document.getElementById('theme-panel-body');
      if (body) body.hidden = !body.hidden;
    });

    syncUI(loadConfig());
  }

  return {
    applySaved,
    initUI,
    reset,
    PRESETS,
  };
})();
