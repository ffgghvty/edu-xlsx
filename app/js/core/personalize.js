/*
 * Персонализация (база, этап 1): размер текста, шрифт, размер кода. Хранится в xl.settings.personalize:
 * { size: 90|100|110|120, font: 'system'|'rounded'|'serif'|'mono', codeSize: 12|13|14|16,
 *   accent: 'blue'|'teal'|'purple'|'orange'|'graphite' (зелёный — по умолчанию), bg: 'warm'|'cool'|'contrast' }, поля необязательные;
 * неизвестное значение отбрасывается (по умолчанию). Старые значения без accent/bg остаются валидными (миграция не нужна).
 * Акцент и фон переопределяют токены ОБЕИХ тем (PALETTE); контраст каждой комбинации проверяет tests/unit-personalize.cjs.
 *
 * Применение: <style id="personalize-vars"> с :root{ --pz-code-size } и html{ font-size } и body{ font-family }.
 * По умолчанию стиль пустой — приложение выглядит как задумано дизайном.
 * API: App.personalize.get() / set(patch) / reset() / apply() / validate(obj) / css(obj); PRESETS (для страницы настроек).
 * Событие App.util.bus 'personalize:change'.
 */
(function () {
  const App = (window.App = window.App || {});
  const KEY = 'personalize';
  const STYLE_ID = 'personalize-vars';

  const PRESETS = {
    size: [[90, '90%'], [100, '100%'], [110, '110%'], [120, '120%']],
    font: [['system', App.t('core.pz.font.system')], ['rounded', App.t('core.pz.font.rounded')], ['serif', App.t('core.pz.font.serif')], ['mono', App.t('core.pz.font.mono')]],
    codeSize: [[12, '12'], [13, '13'], [14, '14'], [16, '16']],
    accent: [['green', App.t('core.pz.accent.green')], ['blue', App.t('core.pz.accent.blue')], ['teal', App.t('core.pz.accent.teal')], ['purple', App.t('core.pz.accent.purple')], ['orange', App.t('core.pz.accent.orange')], ['graphite', App.t('core.pz.accent.graphite')]],
    bg: [['default', App.t('core.pz.bg.default')], ['warm', App.t('core.pz.bg.warm')], ['cool', App.t('core.pz.bg.cool')], ['contrast', App.t('core.pz.bg.contrast')]]
  };
  /* Токены по теме. Акцент: accent (фон кнопки) / hover / text (текст на кнопке) / strong (акцентный текст на фоне) / soft / cell-active.
     Фон: bg, sidebar, elev, code, границы, text-цвета. Зелёный и «default» — значения app.css, не переопределяются. */
  function acc(a, h, t, st, soft, rng) {
    return { '--accent': a, '--accent-hover': h, '--accent-text': t, '--accent-text-strong': st, '--accent-soft': soft, '--cell-active': a, '--cell-range-bg': rng };
  }
  function bgt(bg, sb, el, code, bd, bs, t, t2, t3) {
    return { '--bg': bg, '--bg-sidebar': sb, '--bg-elev': el, '--bg-code': code, '--border': bd, '--border-strong': bs, '--text': t, '--text-2': t2, '--text-3': t3 };
  }
  const PALETTE = {
    accent: {
      blue: { light: acc('#1f5fbf', '#194d9c', '#ffffff', '#174a94', 'rgba(31,95,191,0.09)', 'rgba(31,95,191,0.12)'), dark: acc('#6ea1ff', '#8ab4ff', '#0b1a33', '#a5c4ff', 'rgba(110,161,255,0.15)', 'rgba(110,161,255,0.14)') },
      teal: { light: acc('#0f766e', '#0b5f58', '#ffffff', '#0b5a54', 'rgba(15,118,110,0.09)', 'rgba(15,118,110,0.12)'), dark: acc('#3fbfb0', '#5cd3c5', '#06201d', '#7fe0d4', 'rgba(63,191,176,0.15)', 'rgba(63,191,176,0.14)') },
      purple: { light: acc('#6d3fc0', '#5b32a3', '#ffffff', '#58309f', 'rgba(109,63,192,0.09)', 'rgba(109,63,192,0.12)'), dark: acc('#b394f4', '#c7aef8', '#1a0d33', '#d2bffa', 'rgba(179,148,244,0.15)', 'rgba(179,148,244,0.14)') },
      orange: { light: acc('#b4501e', '#964016', '#ffffff', '#8f3d14', 'rgba(180,80,30,0.09)', 'rgba(180,80,30,0.12)'), dark: acc('#f0925e', '#f5a97c', '#2a1203', '#f7b88f', 'rgba(240,146,94,0.15)', 'rgba(240,146,94,0.14)') },
      graphite: { light: acc('#4a5560', '#373f47', '#ffffff', '#38414a', 'rgba(74,85,96,0.09)', 'rgba(74,85,96,0.12)'), dark: acc('#aab4bd', '#c3cbd2', '#12161a', '#d0d6dc', 'rgba(170,180,189,0.15)', 'rgba(170,180,189,0.14)') }
    },
    bg: {
      warm: { light: bgt('#faf6ef', '#f3ede2', '#fffdf9', '#f4eee3', '#e5dccb', '#d4c8b2', '#1c211d', '#4f5a52', '#5b655d'), dark: bgt('#231f1a', '#1b1814', '#2b2620', '#1a1713', '#3d362d', '#4f463a', '#e8ede9', '#b0bab2', '#929d95') },
      cool: { light: bgt('#f5f8fc', '#eaf0f7', '#ffffff', '#edf2f8', '#d8e1ec', '#c3cfde', '#1c211d', '#4f5a52', '#5b655d'), dark: bgt('#1b212b', '#151a22', '#222a36', '#141922', '#323c4b', '#44505f', '#e8ede9', '#b0bab2', '#929d95') },
      contrast: { light: bgt('#ffffff', '#f2f2f2', '#ffffff', '#f2f2f2', '#8a8a8a', '#595959', '#000000', '#2b2b2b', '#4a4a4a'), dark: bgt('#000000', '#0a0a0a', '#141414', '#0a0a0a', '#6b6b6b', '#8c8c8c', '#ffffff', '#e6e6e6', '#c4c4c4') }
    }
  };
  /* Итоговые токены темы ('light'|'dark') для пары акцент/фон (по умолчанию — пустой объект). */
  function tokens(theme, accent, bg) {
    return Object.assign({}, bg && PALETTE.bg[bg] ? PALETTE.bg[bg][theme] : null, accent && PALETTE.accent[accent] ? PALETTE.accent[accent][theme] : null);
  }
  const FONTS = {
    rounded: 'ui-rounded, "SF Pro Rounded", system-ui, sans-serif',
    serif: 'Georgia, "Times New Roman", serif',
    mono: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace'
  };
  const allowed = (field) => PRESETS[field].map((p) => p[0]);

  /* Проверить объект: оставляем только известные поля с допустимыми значениями, значение по умолчанию не храним. */
  function validate(obj) {
    const out = {};
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return out;
    if (allowed('size').includes(obj.size) && obj.size !== 100) out.size = obj.size;
    if (allowed('font').includes(obj.font) && obj.font !== 'system') out.font = obj.font;
    if (allowed('codeSize').includes(obj.codeSize) && obj.codeSize !== 13) out.codeSize = obj.codeSize;
    if (allowed('accent').includes(obj.accent) && obj.accent !== 'green') out.accent = obj.accent;
    if (allowed('bg').includes(obj.bg) && obj.bg !== 'default') out.bg = obj.bg;
    return out;
  }

  /* CSS по значению; пустая строка, если всё по умолчанию. */
  function css(value) {
    const v = validate(value);
    const out = [];
    if (v.size) out.push('html { font-size: ' + v.size + '%; }');
    if (v.font && FONTS[v.font]) out.push('body { font-family: ' + FONTS[v.font] + '; }');
    if (v.codeSize) out.push(':root { --pz-code-size: ' + v.codeSize + 'px; }');
    if (v.accent || v.bg) {
      const decl = (t) => Object.entries(tokens(t, v.accent, v.bg)).map(([k, x]) => k + ': ' + x + ';').join(' ');
      out.push(':root { ' + decl('light') + ' }');
      out.push('@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { ' + decl('dark') + ' } }');
      out.push(':root[data-theme="dark"] { ' + decl('dark') + ' }');
    }
    return out.join('\n');
  }

  function get() { return validate(App.util.settings.get(KEY, {})); }

  function apply() {
    if (typeof document === 'undefined') return;
    let st = document.getElementById(STYLE_ID);
    if (!st) { st = document.createElement('style'); st.id = STYLE_ID; document.head.appendChild(st); }
    st.textContent = css(get());
  }

  function save(v) {
    App.util.settings.set(KEY, Object.keys(v).length ? v : null);
    apply();
    App.util.bus.emit('personalize:change', v);
  }

  App.personalize = {
    PRESETS, PALETTE, tokens,
    validate,
    css,
    get,
    apply,
    set(patch) { save(validate(Object.assign({}, get(), patch))); return get(); },
    reset() { save({}); }
  };
})();
