#!/usr/bin/env node
/*
 * Генератор учебных книг без зависимостей: datasets/shop.xlsx, datasets/shop/*.csv, app/js/data/datasets/shop.js.
 * Детерминирован (PRNG mulberry32 с фиксированным seed, фиксированная дата в zip): повторный запуск даёт те же байты.
 * Запуск: node tools/gen-workbooks.cjs
 */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');

/* ---------- PRNG ---------- */
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rnd = mulberry32(20250101);
const int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const pick = (arr) => arr[int(0, arr.length - 1)];
const round2 = (x) => Math.round(x * 100) / 100;
const serial = (y, m, d) => Math.round((Date.UTC(y, m - 1, d) - Date.UTC(1899, 11, 30)) / 864e5);

/* ---------- данные ---------- */
const REGIONS = ['North', 'South', 'East', 'West'];
const PRODUCTS = [
  ['Green Tea', 'Tea', 4.5], ['Black Tea', 'Tea', 3.9], ['Earl Grey', 'Tea', 5.2], ['Jasmine Tea', 'Tea', 6.1], ['Herbal Mix', 'Tea', 4.8],
  ['Espresso Beans', 'Coffee', 12.5], ['Ground Coffee', 'Coffee', 9.9], ['Instant Coffee', 'Coffee', 7.3], ['Decaf Coffee', 'Coffee', 10.4], ['Cold Brew', 'Coffee', 8.6],
  ['Dark Chocolate', 'Sweets', 3.2], ['Milk Chocolate', 'Sweets', 2.9], ['Caramel Candy', 'Sweets', 1.8], ['Marshmallow', 'Sweets', 2.4], ['Biscuits', 'Sweets', 2.1],
  ['Whole Milk', 'Dairy', 1.4], ['Yogurt', 'Dairy', 1.1], ['Cheddar', 'Dairy', 6.7], ['Butter', 'Dairy', 3.5], ['Cream', 'Dairy', 2.6]
];
const STOCK = [120, 0, 45, 80, null, 15, 0, 60, 33, null, 200, 90, 0, 150, 75, 40, 0, 28, 55, 18];
const FIRST = ['Anna', 'Ben', 'Clara', 'David', 'Emma', 'Frank', 'Grace', 'Henry', 'Iris', 'Jack', 'Kate', 'Leo', 'Mia', 'Noah', 'Olga', 'Paul', 'Quinn', 'Rose', 'Sam', 'Tina', 'Uma', 'Victor', 'Wendy', 'Xavier', 'Yara'];
const LAST = ['Smith', 'Jones', 'Brown', 'Taylor', 'Wilson', 'Davies', 'Evans', 'Thomas', 'Roberts', 'Walker', 'Wright', 'Green', 'Hall', 'Wood', 'Clarke', 'Hughes'];
const CITIES = { North: ['Leeds', 'York'], South: ['Brighton', 'Bristol'], East: ['Norwich', 'Ipswich'], West: ['Cardiff', 'Exeter'] };
const DEPTS = ['Sales', 'Warehouse', 'Finance', 'Support'];
const name = (i) => FIRST[i % FIRST.length] + ' ' + LAST[(i * 7 + 3) % LAST.length];

const products = [['ProductID', 'Name', 'Category', 'Price', 'Stock']];
PRODUCTS.forEach((p, i) => products.push(['P' + String(i + 1).padStart(2, '0'), p[0], p[1], p[2], STOCK[i]]));

const customers = [['CustomerID', 'Name', 'City', 'Region', 'Segment']];
for (let i = 0; i < 50; i++) {
  const region = REGIONS[i % 4];
  customers.push(['C' + String(i + 1).padStart(3, '0'), name(i + 5), pick(CITIES[region]), region, rnd() < 0.3 ? 'Wholesale' : 'Retail']);
}

const sales = [['OrderID', 'Date', 'Region', 'CustomerID', 'ProductID', 'Qty', 'Price', 'Amount']];
const start = serial(2025, 1, 1);
const dates = [];
for (let i = 0; i < 200; i++) dates.push(start + int(0, 364));
dates.sort((a, b) => a - b);
for (let i = 0; i < 200; i++) {
  const ci = int(0, 49), pi = int(0, 19), qty = int(1, 10), price = PRODUCTS[pi][2];
  sales.push([1001 + i, dates[i], customers[ci + 1][3], customers[ci + 1][0], products[pi + 1][0], qty, price, round2(qty * price)]);
}

const employees = [['EmployeeID', 'Name', 'Department', 'Salary', 'HireDate']];
for (let i = 0; i < 15; i++) {
  employees.push(['E' + String(i + 1).padStart(3, '0'), name(i * 3 + 1), DEPTS[i % 4], int(28, 75) * 100 * 10, serial(int(2015, 2024), int(1, 12), int(1, 28))]);
}
const BOOK = { Sales: sales, Products: products, Customers: customers, Employees: employees };
const DATE_COLS = { Sales: [1], Employees: [4] }; // 0-based индексы столбцов с датами

/* ---------- zip (stored) ---------- */
const CRC_TABLE = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(buf) { let c = 0xFFFFFFFF; for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
function zip(files) {
  const DOS_TIME = 0, DOS_DATE = ((2025 - 1980) << 9) | (1 << 5) | 1;
  const chunks = [], central = [];
  let offset = 0;
  files.forEach(([fname, text]) => {
    const nameBuf = Buffer.from(fname, 'utf8'), data = Buffer.from(text, 'utf8'), crc = crc32(data);
    const h = Buffer.alloc(30);
    h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(0x0800, 6); h.writeUInt16LE(0, 8);
    h.writeUInt16LE(DOS_TIME, 10); h.writeUInt16LE(DOS_DATE, 12); h.writeUInt32LE(crc, 14);
    h.writeUInt32LE(data.length, 18); h.writeUInt32LE(data.length, 22); h.writeUInt16LE(nameBuf.length, 26); h.writeUInt16LE(0, 28);
    chunks.push(h, nameBuf, data);
    const c = Buffer.alloc(46);
    c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); c.writeUInt16LE(20, 6); c.writeUInt16LE(0x0800, 8); c.writeUInt16LE(0, 10);
    c.writeUInt16LE(DOS_TIME, 12); c.writeUInt16LE(DOS_DATE, 14); c.writeUInt32LE(crc, 16);
    c.writeUInt32LE(data.length, 20); c.writeUInt32LE(data.length, 24); c.writeUInt16LE(nameBuf.length, 28);
    c.writeUInt32LE(offset, 42);
    central.push(c, nameBuf);
    offset += 30 + nameBuf.length + data.length;
  });
  const cd = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(offset, 16);
  return Buffer.concat(chunks.concat([cd, end]));
}

/* ---------- xlsx ---------- */
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const colName = (i) => String.fromCharCode(65 + i);
function xlsx(book, dateCols) {
  const names = Object.keys(book);
  const sst = [], sstIdx = new Map();
  const si = (s) => { if (!sstIdx.has(s)) { sstIdx.set(s, sst.length); sst.push(s); } return sstIdx.get(s); };
  const sheets = names.map((n) => {
    const rows = book[n].map((row, r) => {
      const cells = row.map((v, c) => {
        if (v === null || v === undefined) return '';
        const ref = colName(c) + (r + 1);
        if (typeof v === 'number') return `<c r="${ref}"${r > 0 && (dateCols[n] || []).includes(c) ? ' s="2"' : ''}><v>${v}</v></c>`;
        return `<c r="${ref}" t="s"${r === 0 ? ' s="1"' : ''}><v>${si(v)}</v></c>`;
      }).join('');
      return `<row r="${r + 1}">${cells}</row>`;
    }).join('');
    const cols = book[n][0].map((_, c) => `<col min="${c + 1}" max="${c + 1}" width="14" customWidth="1"/>`).join('');
    const last = colName(book[n][0].length - 1) + book[n].length;
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
      `<dimension ref="A1:${last}"/><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>` +
      `<sheetFormatPr defaultRowHeight="15"/><cols>${cols}</cols><sheetData>${rows}</sheetData></worksheet>`;
  });
  const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
  const files = [
    ['[Content_Types].xml', X + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>' +
      '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
      names.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('') +
      '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
      '<Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/></Types>'],
    ['_rels/.rels', X + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
    ['xl/workbook.xml', X + '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><bookViews><workbookView/></bookViews><sheets>' +
      names.map((n, i) => `<sheet name="${esc(n)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('') + '</sheets></workbook>'],
    ['xl/_rels/workbook.xml.rels', X + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      names.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('') +
      `<Relationship Id="rId${names.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>` +
      `<Relationship Id="rId${names.length + 2}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings" Target="sharedStrings.xml"/></Relationships>`],
    ['xl/styles.xml', X + '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts>' +
      '<fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>' +
      '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
      '<cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="14" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs>' +
      '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>']
  ].concat(sheets.map((x, i) => [`xl/worksheets/sheet${i + 1}.xml`, x]));
  files.push(['xl/sharedStrings.xml', X + `<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" count="${sst.length}" uniqueCount="${sst.length}">` +
    sst.map((s) => `<si><t xml:space="preserve">${esc(s)}</t></si>`).join('') + '</sst>']);
  return zip(files);
}

/* ---------- вывод ---------- */
const csvCell = (v, isDate) => {
  if (v === null || v === undefined) return '';
  if (isDate) { const d = new Date(Date.UTC(1899, 11, 30) + v * 864e5); return d.toISOString().slice(0, 10); }
  return /[",\n]/.test(String(v)) ? '"' + String(v).replace(/"/g, '""') + '"' : String(v);
};
const cellsOf = (rows) => {
  const out = {};
  rows.forEach((row, r) => row.forEach((v, c) => { if (v !== null && v !== undefined) out[colName(c) + (r + 1)] = v; }));
  return out;
};
function writeBook(key, book, dateCols, label) {
  fs.mkdirSync(path.join(ROOT, 'datasets', key), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'datasets', key + '.xlsx'), xlsx(book, dateCols));
  Object.keys(book).forEach((n) => {
    const csv = book[n].map((row, r) => row.map((v, c) => csvCell(v, r > 0 && (dateCols[n] || []).includes(c))).join(',')).join('\n') + '\n';
    fs.writeFileSync(path.join(ROOT, 'datasets', key, n + '.csv'), csv);
  });
  const js = '/* Учебная книга ' + key + ' — ГЕНЕРИРУЕТСЯ tools/gen-workbooks.cjs, руками не править. ' + label + ' */\n' +
    'App.datasets = App.datasets || {};\nApp.datasets.' + key + ' = {\n' +
    Object.keys(book).map((n) => `  ${n}: ${JSON.stringify(cellsOf(book[n]))}`).join(',\n') + '\n};\n';
  fs.writeFileSync(path.join(ROOT, 'app/js/data/datasets', key + '.js'), js);
  console.log(key + '.xlsx: ' + Object.keys(book).map((n) => n + ' ' + (book[n].length - 1)).join(', '));
}
writeBook('shop', BOOK, DATE_COLS, 'Даты — серийные числа 1900.');

/* ---------- messy: «грязные» данные для уроков по очистке (свой PRNG, shop не затрагивает) ---------- */
{
  const r2 = mulberry32(777001);
  const i2 = (a, b) => a + Math.floor(r2() * (b - a + 1));
  const p2 = (arr) => arr[i2(0, arr.length - 1)];
  const SUR = ['Ivanov', 'Petrov', 'Sidorov', 'Smirnov', 'Kuznetsov', 'Popov', 'Volkov', 'Sokolov', 'Lebedev', 'Kozlov'];
  const GIV = ['Ivan', 'Anna', 'Petr', 'Olga', 'Sergey', 'Maria', 'Dmitry', 'Elena', 'Alex', 'Nina'];
  const MCITY = ['Moscow', 'Kazan', 'Samara', 'Omsk', 'Perm'];
  const MPROD = [['Notebook', 4.5], ['Pen', 1.2], ['Folder', 2.8], ['Stapler', 7.5], ['Marker', 1.9], ['Tape', 2.2]];
  const STATUS = ['New', 'Paid', 'Shipped', 'Closed'];
  const BASE = 108;
  const mstart = serial(2025, 1, 1);
  const od = [];
  for (let i = 0; i < BASE; i++) od.push(mstart + i2(0, 179));
  od.sort((a, b) => a - b);
  const rows = [];
  for (let i = 0; i < BASE; i++) {
    const pr = p2(MPROD);
    rows.push([2001 + i, od[i], p2(SUR) + ' ' + p2(GIV), p2(MCITY), pr[0], i2(1, 12), pr[1], p2(STATUS)]);
  }
  // непересекающиеся индексы базовых строк (0-based) под разные проблемы
  const idx = Array.from({ length: BASE }, (_, i) => i);
  for (let i = BASE - 1; i > 0; i--) { const j = i2(0, i); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  const take = (n) => idx.splice(0, n);
  const lower = take(6), upper = take(6), trail = take(5), lead = take(4), dbl = take(4), blanks = take(4), qtxt = take(3);
  lower.forEach((k) => { rows[k][3] = rows[k][3].toLowerCase(); });
  upper.forEach((k) => { rows[k][3] = rows[k][3].toUpperCase(); });
  trail.forEach((k) => { rows[k][2] += ' '; });
  lead.forEach((k) => { rows[k][4] = ' ' + rows[k][4]; });
  dbl.forEach((k) => { rows[k][2] = rows[k][2].replace(' ', '  '); });
  const blankCols = [2, 3, 6, 7];
  blanks.forEach((k, n) => { rows[k][blankCols[n]] = null; });
  qtxt.forEach((k) => { rows[k][5] = String(rows[k][5]); });
  // 12 полных дублей: копия строки вставляется позже оригинала
  const dupSrc = take(12).sort((a, b) => a - b);
  const out = rows.map((r) => ({ r, dup: false }));
  const ins = [];
  dupSrc.forEach((k) => { ins.push({ at: Math.min(BASE - 1, k + i2(1, 8)), k }); });
  ins.sort((a, b) => b.at - a.at);
  ins.forEach((o) => out.splice(o.at + 1, 0, { r: rows[o.k].slice(), dup: true }));
  const orders = [['OrderID', 'OrderDate', 'Customer', 'City', 'Product', 'Qty', 'Price', 'Status']].concat(out.map((o) => o.r));
  const rowOf = (arr) => arr.map((k) => { const id = rows[k][0]; return orders.findIndex((r, n) => n > 0 && r[0] === id) + 1; }).sort((a, b) => a - b);
  const dupRows = out.map((o, n) => o.dup ? n + 2 : 0).filter(Boolean);
  const origRows = dupSrc.map((k) => rowOf([k])[0]);
  const msg = { lower: rowOf(lower), upper: rowOf(upper), trail: rowOf(trail), lead: rowOf(lead), dbl: rowOf(dbl), blanks: rowOf(blanks), qtxt: rowOf(qtxt), dupCopies: dupRows, dupOriginals: origRows };
  // Contacts
  const PH = [(a, b, c) => `+7 (${a}) ${b}-${String(c).slice(0, 2)}-${String(c).slice(2)}`, (a, b, c) => `8${a}${b}${c}`, (a, b, c) => `+7${a}${b}${c}`, (a, b, c) => `${a}-${b}-${c}`];
  const CITYCODE = ['MSK', 'SPB', 'KZN', 'NSK'];
  const contacts = [['FullName', 'Email', 'Phone', 'Code']];
  for (let i = 0; i < 40; i++) {
    const sn = SUR[(i * 3) % 10], gn = GIV[(i * 7 + 2) % 10];
    // Код оператора 0xx в российской нумерации не выделяется никому — номера заведомо несуществующие
    // (этап 28). Вызов i2(900, 999) сохранён, чтобы не сдвинуть остальные случайные данные.
    const phone = PH[i % 4]('0' + String(i2(900, 999)).slice(1), i2(100, 999), i2(1000, 9999));
    contacts.push([sn + ' ' + gn, gn.toLowerCase() + '.' + sn.toLowerCase() + (i >= 10 ? i : '') + '@example.com', phone, 'RU-' + CITYCODE[i % 4] + '-' + String(i2(1, 99) + i * 3).padStart(4, '0')]);
  }
  writeBook('messy', { Orders: orders, Contacts: contacts }, { Orders: [1] }, 'Даты — серийные числа 1900.');
  console.log('messy rows: ' + orders.length + ', unique after dedupe: ' + new Set(orders.slice(1).map((r) => JSON.stringify(r))).size);
  console.log(JSON.stringify(msg));
}
