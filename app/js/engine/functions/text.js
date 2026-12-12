/* Движок формул — функции Text: LEFT, RIGHT, MID, LEN, FIND, SEARCH, TRIM, CLEAN, UPPER, LOWER, PROPER, SUBSTITUTE,
   REPLACE, REPT, VALUE, CONCAT, CONCATENATE, TEXTJOIN, EXACT, TEXTBEFORE, TEXTAFTER, CHAR, CODE, TEXT.
   Скалярные аргументы — поэлементно по массивам/диапазонам (=LEN(A1:A3) → массив), как в Excel. */
(function () {
  const E = window.App.engine;
  const fx = E.fx;
  const isErr = E.isError;
  const VALUE = () => E.err('#VALUE!');
  const MAX_TEXT = 32767; // предел длины текста в ячейке Excel

  /* Приведение аргументов: ошибка — наружу. */
  const T = (v) => (isErr(v) ? v : E.toText(v));
  const N = (v) => (isErr(v) ? v : E.toNumber(v));
  const out = (s) => (s.length > MAX_TEXT ? VALUE() : s);

  /* Скалярная текстовая функция: conv — список приведений ('t' | 'n' | 'v') для аргументов по порядку,
     defaults — значения отсутствующих необязательных аргументов. */
  function textFn(conv, defaults, fn) {
    return (args, ctx) => {
      const a = args.slice();
      while (a.length < conv.length && defaults[a.length] !== undefined) a.push(defaults[a.length]);
      return fx.scalar(a, ctx, (...vals) => {
        const xs = [];
        for (let i = 0; i < vals.length; i++) {
          const c = conv[i] || 'v';
          const x = c === 't' ? T(vals[i]) : c === 'n' ? N(vals[i]) : vals[i];
          if (c !== 'v' && isErr(x)) return x;
          xs.push(x);
        }
        return fn(...xs);
      });
    };
  }

  /* Регистро-независимые версии строк с сохранением длины (ß → SS ломал бы позиции). */
  const mapChars = (s, f) => { let r = ''; for (const ch of s) { const u = f(ch); r += u.length === ch.length ? u : ch; } return r; };
  const upper = (s) => mapChars(s, (c) => c.toUpperCase());
  const lower = (s) => { const t = s.toLowerCase(); return t.length === s.length ? t : mapChars(s, (c) => c.toLowerCase()); };

  /* ---------- LEFT, RIGHT, MID, LEN ---------- */
  E.define('LEFT', { min: 1, max: 2, impl: textFn(['t', 'n'], [undefined, 1], (s, n) => {
    n = Math.trunc(n); return n < 0 ? VALUE() : s.slice(0, n);
  }) });
  E.define('RIGHT', { min: 1, max: 2, impl: textFn(['t', 'n'], [undefined, 1], (s, n) => {
    n = Math.trunc(n); return n < 0 ? VALUE() : n === 0 ? '' : s.slice(Math.max(0, s.length - n));
  }) });
  E.define('MID', { min: 3, max: 3, impl: textFn(['t', 'n', 'n'], [], (s, st, n) => {
    st = Math.trunc(st); n = Math.trunc(n);
    if (st < 1 || n < 0) return VALUE();
    return s.substr(st - 1, n);
  }) });
  E.define('LEN', { min: 1, max: 1, impl: textFn(['t'], [], (s) => s.length) });

  /* ---------- FIND (с учётом регистра), SEARCH (без регистра, * ? ~) ---------- */
  function finder(caseSensitive) {
    return textFn(['t', 't', 'n'], [undefined, undefined, 1], (find, within, st) => {
      st = Math.trunc(st);
      // Пустой find_text совпадает с символом start_num; start_num = длина+1 допустим только для пустого.
      if (st < 1 || st > within.length + (find === '' ? 1 : 0)) return VALUE();
      if (find === '') return st;
      if (caseSensitive) {
        const i = within.indexOf(find, st - 1);
        return i < 0 ? VALUE() : i + 1;
      }
      const i = wildcardFind(find, within, st - 1);
      return i < 0 ? VALUE() : i + 1;
    });
  }
  /* Подстановочные знаки Excel (* — любые символы, ? — один, ~ — экранирование) без регулярных выражений
     и без возвратов: шаблон режется по *, сегменты ищутся по очереди слева направо (жадно-левый поиск
     даёт самое раннее совпадение) — O(длина текста × длина шаблона), без зависаний на "*a*a*b". */
  function compileWildcard(p) {
    const segs = [[]];
    for (let i = 0; i < p.length; i++) {
      const c = p[i];
      if (c === '~' && i + 1 < p.length && '*?~'.includes(p[i + 1])) { segs[segs.length - 1].push(lower(p[++i])); continue; }
      if (c === '*') segs.push([]);
      else if (c === '?') segs[segs.length - 1].push(null); // null — любой символ
      else segs[segs.length - 1].push(lower(c));
    }
    return segs;
  }
  const segAt = (seg, hay, i) => { for (let k = 0; k < seg.length; k++) if (seg[k] !== null && seg[k] !== hay[i + k]) return false; return true; };
  function segFind(seg, hay, from) {
    for (let i = from; i + seg.length <= hay.length; i++) if (segAt(seg, hay, i)) return i;
    return -1;
  }
  /* Позиция (с 0) самого раннего вхождения шаблона в text начиная с from, или -1 (поиск как в SEARCH). */
  function wildcardFind(pattern, text, from) {
    const segs = compileWildcard(pattern);
    const hay = lower(text);
    let start = -1, pos = from || 0;
    for (let s = 0; s < segs.length; s++) {
      const i = segFind(segs[s], hay, pos);
      if (i < 0) return -1;
      if (s === 0) start = i;
      pos = i + segs[s].length;
    }
    return start;
  }
  /* Полное совпадение текста с шаблоном без учёта регистра (для COUNTIF/MATCH/XLOOKUP с подстановочными). */
  function wildcardMatch(pattern, text) { return wildcardMatcher(pattern)(text); }
  /* Предикат с разобранным один раз шаблоном (для COUNTIF и поиска по большим диапазонам). */
  function wildcardMatcher(pattern) {
    const segs = compileWildcard(pattern);
    const first = segs[0], last = segs[segs.length - 1];
    // low — уже приведённый к нижнему регистру текст (необязательно; экономит работу на больших диапазонах).
    return function (text, low) {
      const hay = low !== undefined ? low : lower(String(text));
      if (segs.length === 1) return hay.length === first.length && segAt(first, hay, 0);
      if (first.length + last.length > hay.length) return false;
      if (!segAt(first, hay, 0) || !segAt(last, hay, hay.length - last.length)) return false;
      let pos = first.length;
      const end = hay.length - last.length;
      for (let s = 1; s < segs.length - 1; s++) {
        const i = segFind(segs[s], hay, pos);
        if (i < 0 || i + segs[s].length > end) return false;
        pos = i + segs[s].length;
      }
      return true;
    };
  }
  E.wildcardMatcher = wildcardMatcher;
  E.lowerText = lower;
  E.wildcardFind = wildcardFind;
  E.wildcardMatch = wildcardMatch;
  E.define('FIND', { min: 2, max: 3, impl: finder(true) });
  E.define('SEARCH', { min: 2, max: 3, impl: finder(false) });

  /* ---------- Очистка и регистр ---------- */
  // TRIM убирает только обычный пробел (код 32); неразрывный CHAR(160) и табуляцию оставляет.
  E.define('TRIM', { min: 1, max: 1, impl: textFn(['t'], [], (s) => s.replace(/^ +| +$/g, '').replace(/ {2,}/g, ' ')) });
  // CLEAN — управляющие символы 0–31 (7-битный ASCII).
  E.define('CLEAN', { min: 1, max: 1, impl: textFn(['t'], [], (s) => s.replace(/[\x00-\x1f]/g, '')) });
  E.define('UPPER', { min: 1, max: 1, impl: textFn(['t'], [], upper) });
  E.define('LOWER', { min: 1, max: 1, impl: textFn(['t'], [], lower) });
  // PROPER: буква после не-буквы (цифры, апострофа, пробела…) — заглавная, остальные — строчные.
  E.define('PROPER', { min: 1, max: 1, impl: textFn(['t'], [], (s) => {
    let r = '', prevLetter = false;
    for (const ch of s) {
      const letter = /\p{L}/u.test(ch);
      const u = letter ? (prevLetter ? lower(ch) : upper(ch)) : ch;
      r += u;
      prevLetter = letter;
    }
    return r;
  }) });

  /* ---------- SUBSTITUTE, REPLACE, REPT ---------- */
  E.define('SUBSTITUTE', {
    min: 3, max: 4,
    impl: textFn(['t', 't', 't', 'n'], [], (s, oldT, newT, inst) => {
      if (inst !== undefined) {
        inst = Math.trunc(inst);
        if (inst < 1) return VALUE();
      }
      if (oldT === '') return s;
      if (inst === undefined) return out(s.split(oldT).join(newT));
      let pos = -1;
      for (let k = 0; k < inst; k++) {
        pos = s.indexOf(oldT, pos < 0 ? 0 : pos + oldT.length);
        if (pos < 0) return s;
      }
      return out(s.slice(0, pos) + newT + s.slice(pos + oldT.length));
    })
  });
  E.define('REPLACE', {
    min: 4, max: 4,
    impl: textFn(['t', 'n', 'n', 't'], [], (s, st, n, newT) => {
      st = Math.trunc(st); n = Math.trunc(n);
      if (st < 1 || n < 0) return VALUE();
      return out(s.slice(0, st - 1) + newT + s.slice(st - 1 + n));
    })
  });
  E.define('REPT', {
    min: 2, max: 2,
    impl: textFn(['t', 'n'], [], (s, n) => {
      n = Math.trunc(n);
      if (n < 0 || s.length * n > MAX_TEXT) return VALUE();
      return s.repeat(n);
    })
  });

  /* ---------- VALUE: текст-число, дата, время → число ---------- */
  E.define('VALUE', {
    min: 1, max: 1,
    impl: textFn(['v'], [], (v) => {
      if (isErr(v)) return v;
      if (typeof v === 'number') return v;
      if (v === E.BLANK) return 0;
      if (typeof v !== 'string') return VALUE(); // VALUE(TRUE) → #VALUE!
      const n = E.textToNumber ? E.textToNumber(v) : E.parseNumber(v);
      return n === null ? VALUE() : n;
    })
  });

  /* ---------- CONCAT, CONCATENATE, TEXTJOIN, EXACT ---------- */
  /* Все значения аргументов (ссылки и массивы — по строкам) или первая ошибка. */
  function flatValues(args, ctx) {
    const vals = [];
    let e = null;
    for (const a of args) {
      fx.eachValue(ctx, a, (x) => { if (isErr(x)) { e = x; return false; } vals.push(x); return true; });
      if (e) return e;
    }
    return vals;
  }
  E.define('CONCAT', {
    min: 1, max: 253,
    impl(args, ctx) {
      const vals = flatValues(args, ctx);
      if (isErr(vals)) return vals;
      return out(vals.map((x) => E.toText(x)).join(''));
    }
  });
  E.define('CONCATENATE', {
    min: 1, max: 255,
    impl: (args, ctx) => fx.scalar(args, ctx, (...vals) => {
      let s = '';
      for (const v of vals) { const t = T(v); if (isErr(t)) return t; s += t; }
      return out(s);
    })
  });
  E.define('TEXTJOIN', {
    min: 3, max: 254,
    impl(args, ctx) {
      const d = flatValues([args[0]], ctx);
      if (isErr(d)) return d;
      const delims = d.map((x) => E.toText(x));
      const ig = fx.deref(ctx, args[1]);
      if (E.isArray(ig)) return VALUE();
      if (isErr(ig)) return ig;
      const ignore = E.toBool(ig);
      if (isErr(ignore)) return ignore;
      const vals = flatValues(args.slice(2), ctx);
      if (isErr(vals)) return vals;
      let s = '', k = 0;
      for (const v of vals) {
        const t = E.toText(v);
        if (ignore && t === '') continue;
        if (k > 0) s += delims[(k - 1) % delims.length];
        s += t;
        k++;
      }
      return out(s);
    }
  });
  E.define('EXACT', { min: 2, max: 2, impl: textFn(['t', 't'], [], (a, b) => a === b) });

  /* ---------- TEXTBEFORE, TEXTAFTER ---------- */
  /* Позиции разделителя: [начало, конец] n-го вхождения (n < 0 — с конца) или null. */
  function locate(text, delims, n, ci, matchEnd) {
    const hay = ci ? lower(text) : text;
    const ds = delims.map((d) => (ci ? lower(d) : d));
    const L = text.length;
    if (ds.some((d) => d === '')) return n > 0 ? [0, 0] : [L, L]; // пустой разделитель — в начале / в конце
    let count = 0;
    if (n > 0) {
      let i = 0;
      while (i <= L) {
        let best = -1, len = 0;
        for (const d of ds) {
          const p = hay.indexOf(d, i);
          if (p >= 0 && (best < 0 || p < best || (p === best && d.length > len))) { best = p; len = d.length; }
        }
        if (best < 0) break;
        if (++count === n) return [best, best + len];
        i = best + len;
      }
      if (matchEnd && count + 1 === n) return [L, L];
    } else {
      let i = L;
      while (i >= 0) {
        let best = -1, len = 0;
        for (const d of ds) {
          if (d.length > i) continue;
          const p = hay.lastIndexOf(d, i - d.length);
          if (p >= 0 && (best < 0 || p + d.length > best + len || (p + d.length === best + len && d.length > len))) { best = p; len = d.length; }
        }
        if (best < 0) break;
        if (++count === -n) return [best, best + len];
        i = best;
      }
      if (matchEnd && count + 1 === -n) return [0, 0];
    }
    return null;
  }
  function textSplit(before) {
    return {
      min: 2, max: 6,
      impl(args, ctx) {
        const dv = fx.deref(ctx, args[1]);
        const dl = flatValues([dv], ctx);
        if (isErr(dl)) return dl;
        const delims = dl.map((x) => E.toText(x));
        const rest = args.slice(2, 5).map((a) => fx.deref(ctx, a));
        const missing = args.missing || [];
        const notFound = args.length > 5 && !missing[5] ? fx.deref(ctx, args[5]) : E.err('#N/A');
        const text = fx.deref(ctx, args[0]);
        const inst = rest[0] === undefined || missing[2] ? 1 : rest[0];
        const mm = rest[1] === undefined ? 0 : rest[1];
        const me = rest[2] === undefined ? 0 : rest[2];
        return fx.lift([text, inst, mm, me], (t, n, m, e) => {
          t = T(t); if (isErr(t)) return t;
          n = N(n); if (isErr(n)) return n;
          m = N(m); if (isErr(m)) return m;
          const eb = isErr(e) ? e : E.toBool(e); if (isErr(eb)) return eb;
          n = Math.trunc(n);
          if (n === 0 || Math.abs(n) > t.length + 1 || (m !== 0 && m !== 1)) return VALUE();
          if (!delims.length) return VALUE();
          const pos = locate(t, delims, n, m === 1, eb);
          if (!pos) return notFound;
          return before ? t.slice(0, pos[0]) : t.slice(pos[1]);
        });
      }
    };
  }
  E.define('TEXTBEFORE', textSplit(true));
  E.define('TEXTAFTER', textSplit(false));

  /* ---------- CHAR, CODE (Windows-1252, как Excel для Windows) ---------- */
  const CP1252 = { 128: 0x20ac, 130: 0x201a, 131: 0x0192, 132: 0x201e, 133: 0x2026, 134: 0x2020, 135: 0x2021,
    136: 0x02c6, 137: 0x2030, 138: 0x0160, 139: 0x2039, 140: 0x0152, 142: 0x017d, 145: 0x2018, 146: 0x2019,
    147: 0x201c, 148: 0x201d, 149: 0x2022, 150: 0x2013, 151: 0x2014, 152: 0x02dc, 153: 0x2122, 154: 0x0161,
    155: 0x203a, 156: 0x0153, 158: 0x017e, 159: 0x0178 };
  const FROM_UNI = {};
  Object.keys(CP1252).forEach((k) => { FROM_UNI[CP1252[k]] = Number(k); });
  E.define('CHAR', { min: 1, max: 1, impl: textFn(['n'], [], (n) => {
    n = Math.trunc(n);
    if (n < 1 || n > 255) return VALUE();
    return String.fromCharCode(CP1252[n] || n);
  }) });
  E.define('CODE', { min: 1, max: 1, impl: textFn(['t'], [], (s) => {
    if (s === '') return VALUE();
    const u = s.charCodeAt(0);
    if (u < 128 || (u >= 160 && u <= 255) || (u < 160 && !CP1252[u])) return u;
    return FROM_UNI[u] || 63; // нет в кодировке — «?»
  }) });

  /* ---------- TEXT(value, format_text) ---------- */
  /* Разбор формата на секции (через ;) и токены. Возвращает массив секций или null (ошибка формата). */
  function tokenize(fmt) {
    const sections = [[]];
    let cur = sections[0];
    const lit = (s) => { const last = cur[cur.length - 1]; if (last && last.t === 'lit') last.v += s; else cur.push({ t: 'lit', v: s }); };
    for (let i = 0; i < fmt.length; i++) {
      const c = fmt[i];
      if (c === '"') {
        const j = fmt.indexOf('"', i + 1);
        if (j < 0) return null;
        lit(fmt.slice(i + 1, j)); i = j;
      } else if (c === '\\') {
        if (i + 1 < fmt.length) lit(fmt[++i]);
      } else if (c === ';') {
        cur = []; sections.push(cur);
      } else if (c === '_') {
        if (i + 1 < fmt.length) i++;
        lit(' ');
      } else if (c === '*') {
        if (i + 1 < fmt.length) i++; // заполнение до ширины ячейки — в TEXT не действует
      } else if (c === '[') {
        const j = fmt.indexOf(']', i + 1);
        if (j < 0) return null;
        const inner = fmt.slice(i + 1, j);
        if (/^(h+|m+|s+)$/i.test(inner)) cur.push({ t: 'elapsed', v: inner.toLowerCase() });
        // цвета [Red], условия [>100], локаль [$-409] — пропускаем; [$€-x] — символ валюты
        else if (/^\$[^-]*/.test(inner)) { const sym = /^\$([^-]*)/.exec(inner)[1]; if (sym) lit(sym); }
        i = j;
      } else if ('0#?'.includes(c)) cur.push({ t: 'ph', v: c });
      else if (c === '.') cur.push({ t: 'dot' });
      else if (c === ',') cur.push({ t: 'comma' });
      else if (c === '%') cur.push({ t: 'pct' });
      else if (c === '@') cur.push({ t: 'at' });
      else if ((c === 'E' || c === 'e') && (fmt[i + 1] === '+' || fmt[i + 1] === '-')) { cur.push({ t: 'exp', v: fmt[i + 1] }); i++; }
      else if (/^(am\/pm)$/i.test(fmt.slice(i, i + 5))) { cur.push({ t: 'ampm', v: fmt.slice(i, i + 5) }); i += 4; }
      else if (/^(a\/p)$/i.test(fmt.slice(i, i + 3))) { cur.push({ t: 'ampm', v: fmt.slice(i, i + 3) }); i += 2; }
      else if (/[ymdhsYMDHS]/.test(c)) {
        let j = i; while (j < fmt.length && fmt[j].toLowerCase() === c.toLowerCase()) j++;
        cur.push({ t: 'date', v: c.toLowerCase(), n: j - i }); i = j - 1;
      } else lit(c);
    }
    return sections;
  }

  const isDateSection = (sec) => sec.some((k) => k.t === 'date' || k.t === 'elapsed' || k.t === 'ampm');

  /* General: как в ячейке стандартной ширины — до 11 символов, иначе экспонента. */
  function general(n) {
    const s = E.numberToText(n);
    const a = Math.abs(n);
    if (s.replace('-', '').length <= 11) return s;
    if (a >= 1e11 || a < 1e-9) {
      let [m, e] = a.toExponential(5).split('e');
      m = m.replace(/\.?0+$/, '');
      const en = Number(e);
      return (n < 0 ? '-' : '') + m + 'E' + (en < 0 ? '-' : '+') + String(Math.abs(en)).padStart(2, '0');
    }
    const intLen = Math.floor(a) === 0 ? 1 : String(Math.floor(a)).length;
    const dec = Math.max(0, 10 - intLen);
    return E.numberToText(Number((n < 0 ? -1 : 1) * Number(a.toFixed(dec))));
  }

  /* Десятичная запись |x| (до 15 значащих цифр, как Excel) с округлением до dec знаков → { int, frac }. */
  function decimal(a, dec) {
    if (a === 0) return { int: '', frac: '0'.repeat(dec) };
    const [m, e] = a.toExponential(14).split('e');
    const digits = m.replace('.', '');
    const exp = Number(e);
    // цифры с позицией: число = 0.digits × 10^(exp+1)
    let intPart, fracPart;
    if (exp >= 0) {
      const d = digits.padEnd(exp + 1, '0');
      intPart = d.slice(0, exp + 1); fracPart = d.slice(exp + 1);
    } else {
      intPart = ''; fracPart = '0'.repeat(-exp - 1) + digits;
    }
    // округление половины от нуля по строке цифр
    let all = intPart + fracPart.padEnd(dec + 1, '0');
    const cut = intPart.length + dec;
    const roundUp = all[cut] >= '5';
    let keep = all.slice(0, cut).split('');
    if (roundUp) {
      let k = keep.length - 1;
      while (k >= 0) { if (keep[k] === '9') { keep[k] = '0'; k--; } else { keep[k] = String(+keep[k] + 1); break; } }
      if (k < 0) { keep.unshift('1'); intPart = '1' + intPart; }
    }
    keep = keep.join('');
    const il = keep.length - dec;
    return { int: keep.slice(0, il).replace(/^0+/, ''), frac: keep.slice(il) };
  }

  function formatNumber(sec, x, autoMinus) {
    let a = Math.abs(x);
    const toks = sec.slice();
    const pct = toks.filter((k) => k.t === 'pct').length;
    for (let i = 0; i < pct; i++) a *= 100;
    const expIdx = toks.findIndex((k) => k.t === 'exp');
    const body = expIdx >= 0 ? toks.slice(0, expIdx) : toks;
    const expToks = expIdx >= 0 ? toks.slice(expIdx + 1) : [];
    const dotIdx = body.findIndex((k) => k.t === 'dot');
    const intToks = dotIdx >= 0 ? body.slice(0, dotIdx) : body;
    const fracToks = dotIdx >= 0 ? body.slice(dotIdx + 1) : [];
    const phCount = (ts) => ts.filter((k) => k.t === 'ph').length;
    const nInt = phCount(intToks), nFrac = phCount(fracToks);
    // запятые: между цифрами — разделитель тысяч; сразу после последней цифры целой части — деление на 1000
    // (и после дробной: "0.0," тоже делит на 1000)
    let grouping = false, scale = 0;
    const lastPh = intToks.map((k) => k.t).lastIndexOf('ph');
    const firstPh = intToks.findIndex((k) => k.t === 'ph');
    const lastBodyPh = body.map((k) => k.t).lastIndexOf('ph');
    intToks.forEach((k, i) => {
      if (k.t === 'comma' && firstPh >= 0 && i > firstPh && i < lastPh) grouping = true;
    });
    body.forEach((k, i) => { if (k.t === 'comma' && lastBodyPh >= 0 && i > lastBodyPh) scale++; });
    for (let i = 0; i < scale; i++) a /= 1000;
    if (nInt + nFrac === 0 && expIdx < 0) {
      // формат без цифр: только литералы
      return (autoMinus && x < 0 ? '-' : '') + body.filter((k) => k.t === 'lit' || k.t === 'pct').map((k) => (k.t === 'pct' ? '%' : k.v)).join('');
    }
    let expStr = '';
    if (expIdx >= 0) {
      let e = a === 0 ? 0 : Math.floor(Math.log10(E.round15(a))) - (Math.max(1, nInt) - 1);
      a = a === 0 ? 0 : E.round15(a / Math.pow(10, e));
      const dTest = decimal(a, nFrac);
      if (dTest.int.length > Math.max(1, nInt)) { e++; a = E.round15(a / 10); }
      const nExp = Math.max(1, phCount(expToks));
      const es = String(Math.abs(e)).padStart(nExp, '0');
      expStr = 'E' + (e < 0 ? '-' : toks[expIdx].v === '+' ? '+' : '') + es;
    }
    const d = decimal(a, nFrac);
    // целая часть: цифры справа налево по местам
    const digits = d.int;
    const parts = [];
    let di = digits.length;
    let phSeen = 0;
    for (let i = intToks.length - 1; i >= 0; i--) {
      const k = intToks[i];
      if (k.t === 'ph') {
        phSeen++;
        if (phSeen === nInt && di > 1) { parts.unshift({ digits: digits.slice(0, di) }); di = 0; continue; }
        if (di > 0) { parts.unshift({ digits: digits[di - 1] }); di--; }
        else parts.unshift({ pad: k.v === '0' ? '0' : k.v === '?' ? ' ' : '' });
      } else if (k.t === 'lit') parts.unshift({ lit: k.v });
      else if (k.t === 'pct') parts.unshift({ lit: '%' });
    }
    // места цифр (для разделителя тысяч): справа налево
    let place = 0;
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      if (p.digits !== undefined || p.pad !== undefined) {
        const s = p.digits !== undefined ? p.digits : p.pad;
        let r = '';
        for (let j = s.length - 1; j >= 0; j--) {
          if (grouping && place > 0 && place % 3 === 0 && /\d/.test(s[j]) && (r === '' ? true : true)) r = ',' + r;
          r = s[j] + r;
          place++;
        }
        if (p.pad === '' ) place++;
        p.out = r;
      } else p.out = p.lit;
    }
    // убираем запятую, если левее неё не оказалось цифр (результат "0,123" не возникает: запятые ставятся внутри строки цифр)
    let intStr = parts.map((p) => p.out).join('');
    if (grouping) intStr = intStr.replace(/^,/, '');
    // дробная часть
    let fracDigits = d.frac.split('');
    const fracPh = fracToks.filter((k) => k.t === 'ph').map((k) => k.v);
    for (let j = fracDigits.length - 1; j >= 0; j--) {
      if (fracDigits[j] !== '0' || fracPh[j] === '0') break;
      fracDigits[j] = fracPh[j] === '?' ? ' ' : '';
    }
    let fi = 0, fracStr = '';
    for (const k of fracToks) {
      if (k.t === 'ph') fracStr += fracDigits[fi++];
      else if (k.t === 'lit') fracStr += k.v;
      else if (k.t === 'pct') fracStr += '%';
    }
    let expTail = '';
    if (expIdx >= 0) expTail = expStr + expToks.filter((k) => k.t === 'lit').map((k) => k.v).join('');
    return (autoMinus && x < 0 ? '-' : '') + intStr + (dotIdx >= 0 ? '.' : '') + fracStr + expTail;
  }

  function formatDate(sec, x) {
    if (x < 0 || x > (E.MAX_DATE || 2958465.99999)) return VALUE();
    const fracSec = (() => { // знаков долей секунды: s.00
      for (let i = 0; i < sec.length - 1; i++) {
        if (sec[i].t === 'date' && sec[i].v === 's' && sec[i + 1].t === 'dot' && sec[i + 2] && sec[i + 2].t === 'ph') {
          let n = 0; for (let j = i + 2; j < sec.length && sec[j].t === 'ph'; j++) n++; return n;
        }
      }
      return 0;
    })();
    const unit = 86400 * Math.pow(10, fracSec);
    const total = Math.round(E.round15(x * unit)); // в единицах «долей секунды»
    const days = Math.floor(total / unit);
    const daySecs = (total - days * unit) / Math.pow(10, fracSec);
    const ymd = E.serialToDate(days) || { y: 1900, m: 1, d: 0 };
    const dow = E.weekdayOf ? E.weekdayOf(days) - 1 : ((((days - 1) % 7) + 7) % 7);
    const secs = Math.floor(daySecs);
    const h = Math.floor(secs / 3600), mi = Math.floor((secs % 3600) / 60), s = secs % 60;
    const subsec = total - Math.floor(total / Math.pow(10, fracSec)) * Math.pow(10, fracSec);
    const hasAmPm = sec.some((k) => k.t === 'ampm');
    const MN = E.MONTH_NAMES, DN = E.DAY_NAMES;
    const p2 = (n) => String(n).padStart(2, '0');
    // m — минуты, если сразу после часов или перед секундами (через литералы)
    const idx = sec.map((k, i) => i).filter((i) => sec[i].t === 'date' || sec[i].t === 'elapsed');
    const isMinute = (i) => {
      const pos = idx.indexOf(i);
      const prev = pos > 0 ? sec[idx[pos - 1]] : null;
      const next = pos < idx.length - 1 ? sec[idx[pos + 1]] : null;
      return (prev && (prev.v === 'h' || /^h/.test(prev.v))) || (next && (next.v === 's' || /^s/.test(next.v)));
    };
    let r = '';
    let skipFrac = 0;
    for (let i = 0; i < sec.length; i++) {
      const k = sec[i];
      if (skipFrac > 0) { // доли секунды после s
        if (k.t === 'dot') { r += '.'; continue; }
        if (k.t === 'ph') { skipFrac--; if (skipFrac === 0) r += String(subsec).padStart(fracSec, '0'); continue; }
      }
      if (k.t === 'lit') r += k.v;
      else if (k.t === 'elapsed') {
        const totSec = Math.floor(total / Math.pow(10, fracSec));
        const v = k.v[0] === 'h' ? Math.floor(totSec / 3600) : k.v[0] === 'm' ? Math.floor(totSec / 60) : totSec;
        r += String(v).padStart(k.v.length, '0');
      } else if (k.t === 'ampm') {
        const pm = h >= 12;
        if (k.v.length === 5) r += k.v[0] === 'a' || k.v[0] === 'p' ? (pm ? 'pm' : 'am') : (pm ? 'PM' : 'AM');
        else r += pm ? (k.v[0] === 'a' ? 'p' : 'P') : (k.v[0] === 'a' ? 'a' : 'A');
      } else if (k.t === 'date') {
        const n = k.n;
        switch (k.v) {
          case 'y': r += n <= 2 ? p2(ymd.y % 100) : String(ymd.y); break;
          case 'd':
            r += n === 1 ? String(ymd.d) : n === 2 ? p2(ymd.d) : n === 3 ? DN[dow].slice(0, 3) : DN[dow];
            break;
          case 'm':
            if (n <= 2 && isMinute(i)) r += n === 1 ? String(mi) : p2(mi);
            else r += n === 1 ? String(ymd.m) : n === 2 ? p2(ymd.m) : n === 3 ? MN[ymd.m - 1].slice(0, 3)
              : n === 5 ? MN[ymd.m - 1][0] : MN[ymd.m - 1];
            break;
          case 'h': {
            const hh = hasAmPm ? (h % 12 === 0 ? 12 : h % 12) : h;
            r += n === 1 ? String(hh) : p2(hh);
            break;
          }
          case 's':
            r += n === 1 ? String(s) : p2(s);
            if (fracSec && sec[i + 1] && sec[i + 1].t === 'dot') skipFrac = fracSec;
            break;
        }
      } else if (k.t === 'dot') r += '.';
      else if (k.t === 'ph') r += k.v === '#' ? '' : k.v;
      else if (k.t === 'comma') r += ',';
      else if (k.t === 'pct') r += '%';
    }
    return r;
  }

  function textFormat(v, fmt) {
    if (fmt === '') return '';
    if (/^general$/i.test(fmt)) {
      if (typeof v === 'number') return general(v);
      return v;
    }
    const sections = tokenize(fmt);
    if (!sections || sections.length > 4) return VALUE();
    if (typeof v === 'string') {
      // текстовая секция: 4-я или единственная с @; иначе текст как есть
      const ts = sections.length === 4 ? sections[3] : sections.find((s) => s.some((k) => k.t === 'at'));
      if (!ts) return v;
      return ts.map((k) => (k.t === 'at' ? v : k.t === 'lit' ? k.v : '')).join('');
    }
    let sec, autoMinus = false;
    const usable = sections.slice(0, 3);
    if (v > 0 || (v === 0 && usable.length < 3) || usable.length === 1) {
      sec = usable[0]; autoMinus = true;
    } else if (v < 0) sec = usable[1];
    else sec = usable[2];
    if (!sec.length) return '';
    if (sec.some((k) => k.t === 'at') && !isDateSection(sec)) {
      // @ в числовой секции — число по General вместо @
      return sec.map((k) => (k.t === 'at' ? general(v) : k.t === 'lit' ? k.v : '')).join('');
    }
    if (isDateSection(sec)) return formatDate(sec, v);
    return formatNumber(sec, v, autoMinus);
  }

  E.define('TEXT', {
    min: 2, max: 2,
    impl: textFn(['v', 't'], [], (v, fmt) => {
      if (isErr(v)) return v;
      if (isErr(fmt)) return fmt;
      if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
      if (v === E.BLANK) v = 0;
      if (typeof v === 'string') {
        const n = E.textToNumber ? E.textToNumber(v) : E.parseNumber(v);
        if (n !== null) v = n;
      }
      const r = textFormat(v, fmt);
      return typeof r === 'string' ? out(r) : r;
    })
  });
  E.formatText = (v, fmt) => textFormat(v, fmt);
})();
