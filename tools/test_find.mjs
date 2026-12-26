// 찾기를 검사한다.  실행: node tools/test_find.mjs
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { BOOKS, parse, lookup, chapter, plain, words, search, snippet, ranges, remember } from '../js/find.js';
const json = f => JSON.parse(readFileSync(new URL(`../data/${f}.json`, import.meta.url), 'utf8'));
const refs = json('references'), data = Object.fromEntries(['ko-easy', 'ko', 'en'].map(k => [k, json(k)]));
const flat = d => d.parts.flatMap(p => p.sections.flatMap(s => s.verses));
const term = (s, god, bap) => s.replace(/\{([^{}]+)\}/g, (_, w) => ({ 하나님: god, 세례: bap }[w] ?? w));
const text = (k, god = '하나님', bap = '세례') => flat(data[k]).map(v => ({ id: v.id, text: plain(term(v.text, god, bap)) }));

// 1. 사복음서의 모든 절이 세 본문에 실제로 있는 절로 이어진다
const ids = Object.values(data).map(d => new Set(flat(d).map(v => v.id)));
const NAME = { MAT: '마', MRK: '막', LUK: '눅', JHN: '요' };
let n = 0;
for (const b of BOOKS) refs.books[b].chapters.forEach((last, i) => {
  const seen = new Set();
  for (let v = 1; v <= last; v++, n++) {
    const p = parse(`${NAME[b]} ${i + 1}:${v}`);
    assert.deepEqual([p.type, p.book, p.c, p.v], ['ref', b, i + 1, v]);
    const r = lookup(refs, b, p.c, p.v);
    assert(r && r.ids.length && r.ids.every(x => ids.every(s => s.has(x))), `${b} ${i + 1}:${v}`);
    seen.add(r.ids[0].replace(/\.\d+$/, ''));
  }
  const list = chapter(refs, b, i + 1), count = list.flatMap(x => x.verses.split(', ')).reduce((a, x) => { const [p, q = p] = x.split('-').map(Number); return a + q - p + 1; }, 0);
  assert.equal(list.length, seen.size); assert.equal(count, last);
});
assert.equal(n, 3779);
// 출처에 적힌 곳은 그 출처가 있는 절로 이어진다
for (const v of flat(data.en)) for (const r of v.refs) for (let k = r.verse; k <= (r.verseEnd ?? r.verse); k++) assert(lookup(refs, r.book, r.chapter, k).ids.includes(v.id));

// 2. 입력의 꼴
const ref = (book, c, v = null, c2 = c, v2 = v) => ({ type: 'ref', book, c, v, c2, v2 });
const cases = {
  '막 4:35': ref('MRK', 4, 35), '막4:35': ref('MRK', 4, 35), '막 4장 35절': ref('MRK', 4, 35), '마가 4장 35절': ref('MRK', 4, 35), '마가복음 4:35': ref('MRK', 4, 35),
  '마르코 4:35': ref('MRK', 4, 35), '마르코의 복음서 4:35': ref('MRK', 4, 35), '마르코 복음서 4:35': ref('MRK', 4, 35), '루가 15장': ref('LUK', 15), '루카 15': ref('LUK', 15), '마태오 5:3': ref('MAT', 5, 3),
  'Mark 4:35': ref('MRK', 4, 35), 'mk 4.35': ref('MRK', 4, 35), 'Matt. 5:3': ref('MAT', 5, 3), 'JOHN 3:16': ref('JHN', 3, 16), 'Jn 3 16': ref('JHN', 3, 16),
  '막 4：35': ref('MRK', 4, 35), '막 4:35-41': ref('MRK', 4, 35, 4, 41), '막 4:35~41절': ref('MRK', 4, 35, 4, 41), '막 4:35–5:1': ref('MRK', 4, 35, 5, 1), '막 4:': ref('MRK', 4), '막 4:35-': ref('MRK', 4, 35),
  '요한복음': { type: 'book', book: 'JHN' }, '5.12.4': { type: 'own', sec: '5.12', v: 4 }, '5.12': { type: 'own', sec: '5.12', v: null }, '4:35': { type: 'any', c: 4, v: 35 }, '4장 35절': { type: 'any', c: 4, v: 35 },
};
for (const [q, want] of Object.entries(cases)) assert.deepEqual(parse(q), want, q);
for (const q of ['요한', '막', '마가', '사랑', '하나님 나라', '100', 'john', '열두 제자', '요셉 3']) assert.equal(parse(q), null, q);
assert.deepEqual(parse('막 4:35'.normalize('NFD')), ref('MRK', 4, 35));

// 3. 낱말
const find = (k, q, ...t) => search(text(k, ...t), words(q));
const has = (k, q, ...t) => find(k, q, ...t).length;
assert.equal(has('ko-easy', '하나님'), 228); assert.equal(has('ko-easy', '하느님', '하느님'), 228); assert.equal(has('ko', '침례', '하나님', '침례'), has('ko', '세례'));
assert.equal(has('ko-easy', '떡'), 0); assert.equal(has('ko', '떡'), 55);
assert(has('ko-easy', '하나님 나라') > 30); assert(has('ko-easy', '하나님의나라') > 0); assert.equal(has('ko-easy', '"하나님 나라"'), has('ko-easy', '하나님나라'));
assert.equal(has('ko-easy', '여물통'), 1); assert(find('ko-easy', '구유에').some(h => h.text.includes('구유(')), '괄호 풀이를 건너뛰고 찾는다');
assert.equal(has('ko-easy', '겨자ㅆ'), has('ko-easy', '겨자')); assert.equal(has('ko-easy', '없는말입니다'), 0); assert.deepEqual(words(' . ? '), []);
assert(!find('en', 'art').some(h => /^(?!.*\bart).*$/is.test(h.text))); assert.equal(has('en', 'LOVE'), has('en', 'love')); assert(has('en', 'God’s') > 0);
assert.equal(has('ko-easy', '(*+['), 0);
for (const k of ['ko-easy', 'ko', 'en']) {
  assert(text(k).every(v => !/[«»{}[\]^=]|~~/.test(v.text)), `${k}: 표시가 남아 있음`);
  for (const q of k === 'en' ? ['the', 'kingdom God'] : ['의', '예수', '하나님 나라']) for (const h of find(k, q)) {
    const s = snippet(h), full = s.map(x => x[0]).join('').replace(/^… | …$/g, '');
    assert(h.text.includes(full) && s.some(x => x[1]) && full.length < 200, h.id);
  }
}
assert.equal(ranges([1, 2, 3, 7]), '1-3, 7'); assert.equal(ranges([5]), '5');

// 4. 검색 기록
let log = [];
for (const [q, id] of [['막 4:35', '5.13.2'], ['겨자씨', '5.12.47'], ['막 4:35', '5.13.2']]) log = remember(log, { q, id, ids: [id] });
assert.deepEqual(log.map(h => h.id), ['5.13.2', '5.12.47']);
for (let i = 0; i < 50; i++) log = remember(log, { q: 'x', id: `5.2.${i + 1}`, ids: [] });
assert.equal(log.length, 30); assert.equal(log[0].id, '5.2.50');

const t = performance.now(); has('ko-easy', '예수'); const ms = performance.now() - t; assert(ms < 200);
console.log(`검사를 통과했습니다. 장절 ${n}개, 입력 ${Object.keys(cases).length + 9}가지, 낱말 검색 한 번 ${ms.toFixed(0)}밀리초`);
