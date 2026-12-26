// 찾기: 입력을 읽어 장절인지 낱말인지 가리고, 결과를 돌려준다. 화면은 app.js가 그린다.
// 장절 대조표: data/references.json (형식은 ../gospel-out-of-four/data/README.md)

const NAMES = {
  MAT: '마태오|마태|마|matthew|matt|mat|mt',
  MRK: '마르코|마가|막|mark|mrk|mk',
  LUK: '루가|루카|누가|눅|luke|luk|lk',
  JHN: '요한|요|john|jhn|jn',
};
export const BOOKS = Object.keys(NAMES);
const bookOf = name => BOOKS.find(b => NAMES[b].split('|').includes(name));
const ANY = `(${Object.values(NAMES).join('|')})(?:\\s*의)?(?:\\s*복음서?)?`;
const REF = new RegExp(`^${ANY}\\.?\\s*(\\d+)\\s*(?:(?:장|[:.]|\\s)\\s*(?:(\\d+)\\s*절?(?:\\s*-\\s*(?:(\\d+)\\s*(?:장|:)\\s*)?(\\d+)\\s*절?)?)?)?$`);
const WHOLE = new RegExp(`^(${Object.values(NAMES).join('|')})(?:\\s*의)?\\s*복음서?$`);

// 장절이면 그 내용을, 아니면 null을 돌려준다(낱말로 찾는다).
//   ref  복음서의 장절: 막 4:35, 마가복음 4장 35절, 마르코 4:35-41, Mark 4, 막 4:35-5:1
//   book 복음서 이름만: 마가복음
//   own  이 책의 번호: 5.12, 5.12.4
//   any  복음서 이름이 없는 장절: 4:35
export function parse(q) {
  const s = q.normalize('NFKC').toLowerCase().replace(/[~–—−]/g, '-').replace(/[\s\-:.,]+$/, '').trim();
  let m;
  if ((m = s.match(REF))) {
    const [c, v, c2, v2] = m.slice(2).map(x => (x === undefined ? null : +x));
    return { type: 'ref', book: bookOf(m[1]), c, v, c2: v2 === null ? c : c2 ?? c, v2: v2 ?? v };
  }
  if ((m = s.match(WHOLE))) return { type: 'book', book: bookOf(m[1]) };
  if ((m = s.match(/^(\d+)\.(\d+)(?:[.:-](\d+))?$/))) return { type: 'own', sec: `${+m[1]}.${+m[2]}`, v: m[3] ? +m[3] : null };
  if ((m = s.match(/^(\d+)\s*(?::|장)\s*(\d+)\s*절?$/))) return { type: 'any', c: +m[1], v: +m[2] };
  return null;
}

// 장절 하나 → { kind, ids }. kind: verses(본문에 씀), merged(다른 복음서의 같은 내용에 합침), noted(각주로 옮김)
export function lookup(refs, book, c, v) {
  const b = refs.books[book], k = `${c}:${v}`;
  for (const kind of ['verses', 'merged', 'noted']) if (b[kind][k]) return { kind, ids: b[kind][k] };
  return null;
}

// 장 하나 → 그 장이 들어 있는 단락들: [{ sec, id(첫 절), verses: '1-20, 33' }]
export function chapter(refs, book, c) {
  const secs = new Map();
  for (let v = 1; v <= refs.books[book].chapters[c - 1]; v++) {
    const id = lookup(refs, book, c, v).ids[0], sec = id.slice(0, id.lastIndexOf('.'));
    if (!secs.has(sec)) secs.set(sec, { sec, id, list: [] });
    secs.get(sec).list.push(v);
  }
  return [...secs.values()].map(({ sec, id, list }) => ({ sec, id, verses: ranges(list) }));
}
// [1, 2, 3, 7] → '1-3, 7'
export function ranges(list) {
  const runs = [];
  for (const v of list) { const r = runs.at(-1); if (r && r[1] === v - 1) r[1] = v; else runs.push([v, v]); }
  return runs.map(([a, b]) => (a === b ? a : `${a}-${b}`)).join(', ');
}

// 검색 기록: 찾아서 간 절. 새것이 앞에 오고, 같은 절은 한 번만 남긴다. → 새 목록
export const remember = (list, { q, id, ids }, max = 30) => [{ q, id, ids }, ...list.filter(h => h.id !== id)].slice(0, max);

// ── 낱말 ────────────────────────────────────────────────
// 본문의 표시를 걷어 낸다. 괄호로 덧붙인 풀이(애굽(이집트))는 남긴다.
export const plain = s => s.replace(/\[\^\w+\]|[«»[\]{}]|~~|==/g, '');

const RX = /[.*+?^${}()|[\]\\]/g;
// 글자 사이에 괄호 풀이가 끼어 있어도 찾는다: '구유에' → 구유(여물통)에. loose이면 띄어쓰기도 무시한다.
const toRegExp = (w, loose) => new RegExp((/^[a-z]/i.test(w) ? '\\b' : '') +
  [...w].map(c => c.replace(RX, '\\$&')).join(`(?:\\([^()]*\\))?${loose ? '\\s*' : ''}`), 'gi');

export function words(q) {
  const s = q.normalize('NFKC').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[\u1100-\u11ff\u3131-\u318e]+$/, '').trim();
  const list = [];
  for (const m of s.matchAll(/"([^"]+)"|[^\s"]+/g)) {
    const w = (m[1] ?? m[0]).replace(/^[\s.,!?;:'()]+|[\s.,!?;:'()]+$/g, '');
    if (w && !list.includes(w)) list.push(w);
  }
  return list;
}

// verses: [{ id, text }]. 넣은 낱말이 모두 들어 있는 절을 찾는다. 하나도 없으면 띄어쓰기를 무시하고 한 번 더 찾는다.
export function search(verses, list) {
  if (!list.length) return [];
  for (const loose of [false, true]) {
    const rs = list.map(w => toRegExp(w, loose)), out = [];
    for (const v of verses) {
      const marks = [];
      const all = rs.every(r => { const n = marks.length; for (const m of v.text.matchAll(r)) marks.push([m.index, m.index + m[0].length]); return marks.length > n; });
      if (all) out.push({ id: v.id, text: v.text, marks: merge(marks) });
    }
    if (out.length) return out;
  }
  return [];
}
function merge(marks) {
  const out = [];
  for (const [a, b] of marks.sort((x, y) => x[0] - y[0])) { const l = out.at(-1); if (l && a <= l[1]) l[1] = Math.max(l[1], b); else out.push([a, b]); }
  return out;
}

// 긴 절은 처음 찾은 말의 앞뒤만 보여 준다. → [[글, 강조 여부], …]
export function snippet({ text, marks }, max = 110) {
  let from = 0, to = text.length;
  if (to > max) {
    from = Math.max(0, Math.min(marks[0][0] - 35, to - max));
    if (from) from = Math.min(marks[0][0], text.indexOf(' ', from) + 1 || from);
    to = Math.min(to, Math.max(from + max, marks[0][1]));
    if (to < text.length) to = Math.max(marks[0][1], text.lastIndexOf(' ', to));
  }
  const out = from ? [['… ', false]] : [];
  let p = from;
  for (const [a, b] of marks) {
    if (a >= to) break;
    if (a > p) out.push([text.slice(p, a), false]);
    out.push([text.slice(a, Math.min(b, to)), true]); p = Math.min(b, to);
  }
  if (p < to) out.push([text.slice(p, to), false]);
  if (to < text.length) out.push([' …', false]);
  return out;
}
