// 넷이 전한 복음서 — 웹앱 프로토타입
// 데이터: data/ko.json, data/ko-easy.json(쉬운말), data/en.json (형식은 ../gospel-out-of-four/data/README.md)

import { BOOKS, parse, lookup, chapter, plain, words, search, snippet, ranges, remember } from './find.js?v=7f831e41';

// 올린 판의 번호와 본문 표시. tools/build_pages.py가 적어 넣고, 미리보기에서는 비어 있다.
const { content: VERSION = '', dataset: { text: T_ = '' } = {} } = document.querySelector('meta[name="app-version"]') ?? {};
const TEXT = T_ && `?v=${T_}`;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ── 설정 ────────────────────────────────────────────────
const DEFAULTS = { lang: 'ko', ver: 'easy', god: '하나님', bap: '세례', red: true, flow: false, size: 0, font: 'sans', theme: 'auto' };
const SIZES = [0.85, 0.92, 1, 1.1, 1.22, 1.36, 1.52];
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('gof.' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('gof.' + k, JSON.stringify(v)); return true; } catch { return false; /* 저장할 수 없는 환경 */ } },
};
const S = { ...DEFAULTS, ...store.get('settings', {}) };
const save = () => store.set('settings', S);

// 숫자로 끝나는 말 뒤의 조사: 막 1:3은, 막 1:4는
const josa = (s, a, b) => s + (/[2459]$/.test(s) ? b : a);

const UI = {
  ko: {
    toc: '목차', settings: '설정', terms: '한국어', ver: '본문', std: '전통', easy: '쉬운말', verHint: '쉬운말은 청소년과 새신자를 위한 본문, 전통은 교회에서 써 온 말을 살린 본문입니다.',
    godTerm: '하나님 / 하느님', bapTerm: '세례 / 침례', display: '본문 표시', red: '예수님 말씀을 붉은 글자로', flow: '문단으로 이어 보기', type: '글자', size: '크기', font: '글꼴',
    sans: '고딕', serif: '명조', theme: '화면', auto: '자동', light: '밝게', dark: '어둡게',
    prev: '이전', next: '다음', source: '출처', note: '출처와 각주', part: n => (n ? `${n}부` : ''),
    app: '앱처럼 쓰기', install: '홈 화면에 추가하는 방법', installTitle: '앱처럼 쓰는 방법', installLead: '홈 화면에 추가하면 주소창 없이 앱처럼 열립니다.',
    ios: '아이폰·아이패드', android: '안드로이드', installNow: '바로 설치', never: '다시는 보지 않기', close: '닫기',
    inApp: '지금은 다른 앱 안에서 열려 있어 추가할 수 없을 수 있습니다. 메뉴에서 사파리나 크롬으로 연 뒤에 따라 해 주세요.',
    guide: '이 앱에서 쓰는 표시', loading: '불러오는 중…', error: '본문을 불러오지 못했습니다.',
    find: '찾기', findHint: '장절이나 낱말', findLead: '장절을 넣으면 그 절로 가고, 낱말을 넣으면 본문에서 찾습니다.', findTry: ['막 4:35', '누가 15장', '5.12.4', '겨자씨'],
    book: { MAT: '마태복음', MRK: '마가복음', LUK: '누가복음', JHN: '요한복음' }, ch: n => `${n}장`,
    merged: r => `${josa(r, '은', '는')} 다른 복음서의 같은 내용과 합쳐, 아래 절에 담았습니다.`, split: r => `${josa(r, '은', '는')} 아래의 여러 절에 나뉘어 있습니다.`,
    noted: r => `${josa(r, '은', '는')} 본문에 두지 않고 아래 절의 각주에 옮겼습니다.`, someMerged: n => `이 가운데 ${n}절은 다른 복음서의 같은 내용과 합쳐져 있습니다.`,
    noCh: (b, n) => `${b}은 ${n}장까지 있습니다.`, noV: (b, c, n) => `${b} ${c}장은 ${n}절까지 있습니다.`, noSec: s => `이 책에는 ${josa(s, '이', '가')} 없습니다.`, noAny: s => `${josa(s, '이', '가')} 있는 복음서가 없습니다.`,
    count: n => `${n.toLocaleString()}절`, more: n => `${n.toLocaleString()}절 더 보기`, none: '찾는 말이 없습니다.', other: (a, b, n) => `${a} 본문에는 없고, ${b} 본문에 ${n.toLocaleString()}절 있습니다.`,
    names: { 'ko-easy': '쉬운말', ko: '전통', en: '영어' }, toFind: '찾은 결과', toSpot: '읽던 자리',
    history: '최근에 찾은 절', forget: '검색 기록 지우기',
    bm: '책갈피', hl: '하이라이트', colors: { y: '노랑', p: '분홍', b: '파랑', g: '초록' }, erase: '지우기', copy: '복사', copied: '복사했습니다.', copyFail: '복사하지 못했습니다.', saveFail: '저장하지 못했습니다. 이 브라우저가 저장을 막고 있습니다.',
    bmOn: '책갈피', bmOff: '책갈피 빼기', bmHere: '지금 읽는 자리에 책갈피', all: '모두', remove: '빼기', picked: n => `${n}절 선택`,
    bmNone: '책갈피가 없습니다. 본문의 절을 길게 누르거나 두 번 누르면 넣을 수 있습니다.', hlNone: '하이라이트가 없습니다. 본문의 절을 길게 누르거나 두 번 누르고 색을 고르세요.', local: '이 기기의 이 브라우저에만 저장됩니다.',
    fn: { s: '사본', t: '전승', n: '병행', h: '해설', m: '단위', w: '낱말', a: '설명' },
  },
  en: {
    toc: 'Contents', settings: 'Settings', terms: 'Korean', ver: 'Text', std: 'Traditional', easy: 'Easy', verHint: 'Easy: Korean in plainer words. Traditional: the vocabulary long used in Korean churches.',
    godTerm: '하나님 / 하느님', bapTerm: '세례 / 침례',
    display: 'Text', red: 'Words of Jesus in red', flow: 'Flowing paragraphs', type: 'Type', size: 'Size', font: 'Font',
    sans: 'Sans', serif: 'Serif', theme: 'Theme', auto: 'Auto', light: 'Light', dark: 'Dark',
    prev: 'Previous', next: 'Next', source: 'Source', note: 'Sources and notes', part: n => (n ? `Part ${n}` : ''),
    app: 'Use as an app', install: 'How to add to the home screen', installTitle: 'Use it like an app', installLead: 'Add it to your home screen and it opens like an app, without the address bar.',
    ios: 'iPhone · iPad', android: 'Android', installNow: 'Install now', never: 'Don’t show again', close: 'Close',
    inApp: 'This page is open inside another app, where adding may not work. Open it in Safari or Chrome first.',
    guide: 'Marks used in this app', loading: 'Loading…', error: 'Could not load the text.',
    find: 'Find', findHint: 'Verse or word', findLead: 'Enter a chapter and verse to go there, or a word to search the text.', findTry: ['Mark 4:35', 'Luke 15', '5.12.4', 'mustard'],
    book: { MAT: 'Matthew', MRK: 'Mark', LUK: 'Luke', JHN: 'John' }, ch: n => `${n}`,
    merged: r => `${r} is joined with the same account in another Gospel, given below.`, split: r => `${r} is divided among the verses below.`,
    noted: r => `${r} is not in the text; it is given in the note to the verse below.`, someMerged: n => `${n} of these are joined with the same account in another Gospel.`,
    noCh: (b, n) => `${b} has ${n} chapters.`, noV: (b, c, n) => `${b} ${c} has ${n} verses.`, noSec: s => `There is no ${s} in this book.`, noAny: s => `No Gospel has ${s}.`,
    count: n => `${n.toLocaleString()} verse${n === 1 ? '' : 's'}`, more: n => `Show ${n.toLocaleString()} more`, none: 'Nothing found.', other: (a, b, n) => `Not in the ${a} text; ${n.toLocaleString()} in the ${b} text.`,
    names: { 'ko-easy': 'Easy Korean', ko: 'Traditional Korean', en: 'English' }, toFind: 'Results', toSpot: 'Where I was',
    history: 'Recently found', forget: 'Clear search history',
    bm: 'Bookmarks', hl: 'Highlights', colors: { y: 'Yellow', p: 'Pink', b: 'Blue', g: 'Green' }, erase: 'Clear', copy: 'Copy', copied: 'Copied.', copyFail: 'Could not copy.', saveFail: 'Could not save. This browser is blocking storage.',
    bmOn: 'Bookmark', bmOff: 'Unbookmark', bmHere: 'Bookmark this place', all: 'All', remove: 'Remove', picked: n => `${n} verses`,
    bmNone: 'No bookmarks yet. Press and hold a verse, or tap it twice, to add one.', hlNone: 'No highlights yet. Press and hold a verse, or tap it twice, and choose a color.', local: 'Saved only in this browser on this device.',
    fn: { s: 'Manuscripts', t: 'Tradition', n: 'Parallel', h: 'Note', m: 'Measure', w: 'Word', a: 'Note' },
  },
};
const SHARE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3m-4 4 4-4 4 4M7 11H5v10h14V11h-2"/></svg>';
const STEPS = {
  ko: {
    ios: [`<b>사파리</b>에서 공유 단추 ${SHARE}를 누릅니다.<small>보이지 않으면 ⋯ 단추를 먼저 누르세요.</small>`,
      '<b>홈 화면에 추가</b>를 누릅니다.<small>보이지 않으면 목록을 아래로 내리거나 더 보기를 누르세요.</small>',
      '<b>추가</b>를 누릅니다.<small>‘웹 앱으로 열기’가 보이면 켜 두세요.</small>'],
    android: ['<b>크롬</b>에서 오른쪽 위의 ⋮ 단추를 누릅니다.<small>삼성 인터넷은 ☰ 단추를 누르고 ‘현재 페이지 추가’를 고르세요.</small>',
      '<b>홈 화면에 추가</b> 또는 <b>앱 설치</b>를 누릅니다.', '<b>설치</b> 또는 <b>추가</b>를 누릅니다.'],
  },
  en: {
    ios: [`In <b>Safari</b>, tap the Share button ${SHARE}.<small>If you don’t see it, tap ⋯ first.</small>`,
      'Tap <b>Add to Home Screen</b>.<small>If you don’t see it, scroll down or tap More.</small>',
      'Tap <b>Add</b>.<small>If you see “Open as Web App,” leave it on.</small>'],
    android: ['In <b>Chrome</b>, tap ⋮ at the top right.<small>In Samsung Internet, tap ☰ and choose “Add page to.”</small>',
      'Tap <b>Add to Home screen</b> or <b>Install app</b>.', 'Tap <b>Install</b> or <b>Add</b>.'],
  },
};
const BOOK = { ko: { MAT: '마', MRK: '막', LUK: '눅', JHN: '요' }, en: { MAT: 'Matt', MRK: 'Mark', LUK: 'Luke', JHN: 'John' } };
const GUIDE = {
  ko: [
    ['<span class="j">"붉은 글자"</span>', '예수님의 말씀. 설정에서 끌 수 있습니다.'],
    ['절을 누르기', '한 번 누르면 그 절을 고르고, 한 번 더 누르거나 길게 누르면 색을 칠하고 책갈피를 넣을 수 있습니다. 목차 단추를 누르면 모아 볼 수 있습니다.'],
    ['<span class="mark">◦</span> <span class="mark fn">※</span>', '절 끝의 기호. 누르면 그 절의 출처가 펼쳐집니다. ※는 각주도 있는 절입니다.'],
    ['<span class="tr">점선 밑줄</span>', '공인본문(TR)에는 있지만 이 판이 따른 그리스어 본문(SBLGNT)에는 없는 말. 지운 글이 아니라 본문입니다.'],
    ['<span class="trad-b">〚</span>글자<span class="trad-b">〛</span>', '가장 오래된 사본들에는 없지만, 교회가 예부터 성경 본문으로 읽어 온 대목.'],
    ['[글자]', '여러 복음서를 엮으면서 앞뒤가 이어지도록 넣은 말.'],
    ['애굽<span class="gloss">(이집트)</span>', '개역성경의 이름 뒤에 요즘 널리 쓰는 이름을 덧붙인 것.'],
  ],
  en: [
    ['<span class="j">"Red letters"</span>', 'Words of Jesus. This can be turned off in Settings.'],
    ['Tapping a verse', 'Tap once to select it. Tap again, or press and hold, to highlight or bookmark it. The contents button also lists what you have marked.'],
    ['<span class="mark">◦</span> <span class="mark fn">※</span>', 'The mark at the end of a verse. Tap it to see where the verse comes from. ※ means the verse also has a note.'],
    ['<span class="tr">Dotted underline</span>', 'Words found in the Textus Receptus but not in the Greek text this edition follows (SBLGNT). They are part of the text, not deletions.'],
    ['<span class="trad-b">〚</span>words<span class="trad-b">〛</span>', 'Passages absent from the earliest manuscripts but long read by the church as Scripture.'],
    ['[words]', 'Words supplied to join the Gospels together.'],
  ],
};

const GUIDE_EASY = [
  ['구유<span class="gloss">(여물통)</span>', '낱말의 풀이나 다른 이름을 덧붙인 것. 어려운 말은 처음 나오는 곳의 ※에도 풀이가 있습니다.'],
];

// ── 데이터 ──────────────────────────────────────────────
// 이름(key)은 'ko', 'ko-easy', 'en'. 화면의 말과 글꼴은 앞의 두 글자(base)를 따른다.
const base = k => k.slice(0, 2);
const DATA = {};      // key → json
const INDEX = {};     // key → { secs: Map(id → {sec, part}), verses: Set }
let ORDER = [];       // ['preface', '0.1', '0.2', …]

async function load(lang) {
  if (DATA[lang]) return;
  const r = await fetch(`data/${lang}.json${TEXT}`);
  if (!r.ok) throw new Error(r.status);
  const d = await r.json();
  const secs = new Map(), verses = new Set();
  for (const part of d.parts) for (const sec of part.sections) {
    secs.set(sec.id, { sec, part });
    for (const v of sec.verses) verses.add(v.id);
  }
  DATA[lang] = d; INDEX[lang] = { secs, verses };
  if (!ORDER.length) ORDER = ['preface', ...secs.keys()];
}
// 주소: #s5-12(단락), #s5-12-v4(절), #preface(엮은이의 말). 글자, 숫자, 붙임표만 쓴다.
const href = (id, v) => '#' + (id === 'preface' ? id : 's' + id.replace('.', '-') + (v ? '-v' + v : ''));
const koKey = () => (S.ver === 'easy' ? 'ko-easy' : 'ko');
const langs = () => ({ both: [koKey(), 'en'], en: ['en'] }[S.lang] ?? [koKey()]);
const uiLang = () => (S.lang === 'en' ? 'en' : 'ko');
const T = () => UI[uiLang()];

// ── 본문 표시를 HTML로 ──────────────────────────────────
const terms = s => s.replace(/\{([^{}]+)\}/g, (_, w) => ({ '하나님': S.god, '세례': S.bap }[w] ?? w));

// == == 묶음이 문장마다, 절마다 따로 있으므로, 잇닿은 묶음은 하나로 보고 겹대괄호를 처음과 끝에만 둔다.
function tradPlan(verses) {
  const flat = verses.map(v => v.text.replace(/\[\^\w+\]|[«»]/g, '')).join(' ');
  const open = [], close = [];
  let i = 0;
  for (const m of flat.matchAll(/==/g)) (i++ % 2 ? close : open).push(m.index);
  const skipOpen = new Set(), skipClose = new Set();
  for (let k = 0; k + 1 < open.length; k++) {
    if (!flat.slice(close[k] + 2, open[k + 1]).trim()) { skipClose.add(k); skipOpen.add(k + 1); }
  }
  return { n: 0, skipOpen, skipClose };
}

const TOKEN = /«|»|~~|==|\[\^(\w+)\]|\{([^{}]+)\}|\(([^()]*)\)|[^«»~=[{(]+|[\s\S]/g;
function markup(raw, lang, plan) {
  let j = false, tr = false, html = '';
  const notes = [];
  const wrap = s => { const c = [j && 'j', tr && 'tr'].filter(Boolean).join(' '); return c ? `<span class="${c}">${s}</span>` : s; };
  let trad = false;
  for (const m of raw.matchAll(TOKEN)) {
    const t = m[0];
    if (t === '«') j = true;
    else if (t === '»') j = false;
    else if (t === '~~') tr = !tr;
    else if (t === '==') {
      if (!trad) { if (!plan.skipOpen.has(plan.n)) html += '<span class="trad-b">〚</span>'; }
      else { if (!plan.skipClose.has(plan.n)) html += '<span class="trad-b">〛</span>'; plan.n++; }
      trad = !trad;
    }
    else if (m[1]) notes.push(m[1]);
    else if (m[2] !== undefined) html += wrap(esc(terms(t)));
    else if (m[3] !== undefined && base(lang) === 'ko') html += `<span class="gloss${j ? ' j' : ''}">${esc(terms(t))}</span>`;
    else html += wrap(esc(t));
  }
  return { html, notes };
}

const refText = (refs, lang) => refs.map(r => `${BOOK[base(lang)][r.book]} ${r.chapter}:${r.verse}${r.verseEnd ? '-' + r.verseEnd : ''}`).join('; ');

function noteText(s, lang) {
  return esc(terms(s))
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/(?<![:\d])\b(\d+\.\d+)(?:\.(\d+))?\b/g, (m, sec, v) =>
      INDEX[lang].secs.has(sec) ? `<a href="${href(sec, v)}">${m}</a>` : m);
}

function verseHTML(v, lang, plan, lead = '') {
  const { html, notes } = markup(v.text, lang, plan);
  const t = UI[base(lang)], d = DATA[lang];
  const fns = notes.map(k => d.notes[k]).filter(Boolean);
  const body = `<span><b>${t.source}</b>${esc(refText(v.refs, lang))}</span>` +
    fns.map(f => `<span><b>${t.fn[f.type] ?? t.fn.a}</b>${noteText(f.text, lang)}</span>`).join('');
  return `<span class="tx">${lead}${html}</span>\u2060<button class="mark${fns.length ? ' fn' : ''}" aria-expanded="false" aria-label="${t.note}" title="${t.note}">${fns.length ? '※' : '◦'}</button>` +
    `<span class="note" lang="${base(lang)}" hidden>${body}</span>`;
}

// ── 화면 ────────────────────────────────────────────────
function sectionHTML(id) {
  const L = langs(), main = L[0];
  const { sec, part } = INDEX[main].secs.get(id);
  const head = `<p class="part">${[UI[uiLang()].part(part.n), esc(terms(part.title))].filter(Boolean).join(' · ')}</p>` +
    `<h1 lang="${base(main)}"><span class="sid">${id}</span>${esc(terms(sec.title))}` +
    (L[1] ? `<span class="sub" lang="en">${esc(INDEX.en.secs.get(id).sec.title)}</span>` : '') + '</h1>';

  // 절 단위(기본값): 절마다 한 줄. 한영 대조는 늘 이 모양이다.
  if (L.length === 2 || !S.flow) {
    const secs = L.map(l => INDEX[l].secs.get(id).sec), plans = secs.map(s => tradPlan(s.verses));
    return head + sec.verses.map((v, i) =>
      `<div class="pv v" data-n="${v.n}"><div class="pv-n">${v.n}</div><div>` +
      L.map((l, k) => `<p lang="${base(l)}">${verseHTML(secs[k].verses[i], l, plans[k])}</p>`).join('') + '</div></div>').join('');
  }
  // 문단으로 이어 보기(옵션)
  const plan = tradPlan(sec.verses);
  let cont = false;   // 앞 문단에서 말이 끝나지 않았으면, 새 문단 첫머리에 여는 따옴표를 다시 붙인다
  return head + `<div lang="${base(main)}">` + sec.paragraphs.map(p => {
    const vs = sec.verses.slice(p.from - 1, p.to);
    const html = vs.map((v, i) => {
      const q = cont && i === 0 ? (v.text.startsWith('«') ? '<span class="j">"</span>' : '"') : '';
      return `<span class="v" data-n="${v.n}">${verseHTML(v, main, plan, `<sup class="vn">${v.n}</sup>${q}`)}</span>`;
    }).join(' ');
    cont = !!p.speechContinues;
    return `<p>${html}</p>`;
  }).join('') + '</div>';
}

function prefaceHTML() {
  const inline = s => esc(s).replace(/\*([^*]+)\*/g, '<em>$1</em>');
  return langs().map(l => {
    const d = DATA[l], p = d.preface, sig = base(l) === 'ko' ? [p.date, p.signature] : [p.signature, p.date];
    return `<div class="preface" lang="${base(l)}"><p class="part">${esc(d.title)} · ${esc(d.subtitle)}</p><h1>${esc(p.title)}</h1>` +
      p.paragraphs.map(x => `<p>${inline(x)}</p>`).join('') + sig.map(x => `<p class="sig">${inline(x)}</p>`).join('') +
      `<h2>${UI[base(l)].guide}</h2><ul class="legend">${[...GUIDE[base(l)], ...(l === 'ko-easy' ? GUIDE_EASY : [])].map(([a, b]) => `<li><span>${a}</span><span>${b}</span></li>`).join('')}</ul></div>`;
  }).join('');
}

const titleOf = (id, lang = langs()[0]) =>
  id === 'preface' ? DATA[lang].preface.title : `${id} ${terms(INDEX[lang].secs.get(id).sec.title)}`;

let current = null;
function route() {
  const m = location.hash.match(/^#(?:(preface)|s(\d+)-(\d+)(?:-v(\d+))?)$/);
  let id = m && (m[1] ?? `${m[2]}.${m[3]}`);
  if (!ORDER.includes(id)) id = ORDER.includes(store.get('last')) ? store.get('last') : '0.1';
  return { id, verse: m?.[4] };
}

function render(dir = 0) {
  const { id, verse } = route();
  const page = $('#page'), i = ORDER.indexOf(id), t = T();
  current = id; store.set('last', id);
  page.innerHTML = id === 'preface' ? prefaceHTML() : sectionHTML(id);
  dropPick(); document.body.style.paddingBottom = '';
  page.className = 'page' + (dir > 0 ? ' in-next' : dir < 0 ? ' in-prev' : '');

  const prev = ORDER[i - 1], next = ORDER[i + 1];
  $('#pager').innerHTML =
    (prev ? `<a class="prev" href="${href(prev)}"><small>‹ ${t.prev}</small><span>${esc(titleOf(prev))}</span></a>` : '') +
    (next ? `<a class="next" href="${href(next)}"><small>${t.next} ›</small><span>${esc(titleOf(next))}</span></a>` : '');
  $('#edgePrev').disabled = !prev; $('#edgeNext').disabled = !next;
  $('#barTitle').textContent = titleOf(id);
  const d = DATA[langs()[0]];
  document.title = `${titleOf(id)} — ${d.title}`;
  $('#foot').innerHTML = `${esc(d.title)}${d.edition === 'easy' ? ' (쉬운말)' : d.lang === 'ko' ? ' (전통)' : ''} ${VERSION ? 'v' + esc(VERSION) : '미리보기'}<br>© 2026 ${esc(d.author)} · <a href="https://creativecommons.org/licenses/by-nc-nd/4.0/" target="_blank" rel="noopener">${esc(d.license)}</a>`;

  const hit = verse && $(`.v[data-n="${verse}"]`, page);
  if (hit) {
    const more = found.hash === location.hash ? found.ids : [];     // 찾은 절이 여럿이면 함께 표시한다
    hit.classList.add('hit'); more.forEach(v => v.startsWith(id + '.') && $(`.v[data-n="${v.split('.')[2]}"]`, page)?.classList.add('hit'));
    hit.scrollIntoView({ block: hit.offsetHeight > innerHeight * .6 ? 'start' : 'center' });
  }
  else window.scrollTo(0, 0);
  saveSpot();
}

// 읽던 자리: 상단 막대 바로 아래에 있는 절(n)과, 그 절을 얼마나 지나왔는지(f, 0~1).
// 비율로 적으므로 글자 크기나 화면 너비가 달라져도 같은 절로 돌아온다. 엮은이의 말에는 절이 없어 글 전체에 대한 비율을 적는다.
let spotReady = false;
const barBottom = () => $('.bar').getBoundingClientRect().bottom + 8;
function saveSpot() {
  if (!spotReady) return;
  const line = barBottom(), page = $('#page');
  const v = scrollY > 8 && $$('.v', page).find(x => x.getBoundingClientRect().bottom > line);
  const r = (v || page).getBoundingClientRect();
  store.set('spot', { id: current, n: v ? v.dataset.n : null, f: scrollY > 8 ? Math.max(0, (line - r.top) / r.height) : 0 });
}
function restoreSpot(s = store.get('spot')) {
  if (!s || s.id !== current || route().verse || !(s.f > 0 || s.n)) return;
  const el = s.n ? $(`.v[data-n="${s.n}"]`, $('#page')) : $('#page');
  if (!el) return;
  const r = el.getBoundingClientRect();
  scrollTo(0, scrollY + r.top + s.f * r.height - barBottom());
}

function go(delta) {
  const id = ORDER[ORDER.indexOf(current) + delta];
  if (id) location.hash = href(id);
}

function buildToc() {
  const lang = langs()[0], d = DATA[lang], t = T();
  const link = (id, n, title) => `<a href="${href(id)}"${id === current ? ' aria-current="page"' : ''}><i>${n}</i><span>${esc(title)}</span></a>`;
  if ($('#tocHead')) $('#tocHead').textContent = t.toc;      // 옛 index.html
  $('#tocBody').innerHTML = link('preface', '·', d.preface.title) + d.parts.map(p => {
    const open = p.sections.some(s => s.id === current);
    return `<details${open ? ' open' : ''}><summary><i>${p.n}</i><span>${esc(terms(p.title))}</span></summary>` +
      p.sections.map(s => link(s.id, s.id, terms(s.title))).join('') + '</details>';
  }).join('');
}

// ── 찾기 ────────────────────────────────────────────────
let REFS = null;                       // data/references.json
let found = { hash: '', ids: [] };     // 찾아서 간 절들
let origin = null;                     // 찾기 전에 읽던 자리
let seekNo = 0;
const PAGE = 50;
const secOf = v => v.slice(0, v.lastIndexOf('.')), nOf = v => v.slice(v.lastIndexOf('.') + 1);
const verseOf = (v, lang) => INDEX[lang].secs.get(secOf(v)).sec.verses[nOf(v) - 1];
const exists = v => !!INDEX[langs()[0]].secs.get(secOf(v))?.sec.verses[nOf(v) - 1];
const say = s => `<p class="find-say">${esc(s)}</p>`;

// 결과의 줄: 단락 제목 아래에 절을 늘어놓는다. rows: [{ id, html }]
function rowsHTML(rows, lang) {
  let last = '';
  return rows.map(({ id, html, tail }) => {
    const sec = secOf(id), head = sec === last ? '' : `<h3 lang="${base(lang)}">${esc(titleOf(sec, lang))}</h3>`;
    last = sec;
    const a = `<a href="${href(sec, nOf(id))}" data-v="${id}"><i>${nOf(id)}</i><span lang="${base(lang)}">${html}<small>${esc(refText(verseOf(id, lang).refs, lang))}</small></span></a>`;
    return head + (tail ? `<div class="with-tail">${a}${tail}</div>` : a);
  }).join('');
}
const verseRows = (ids, lang) => rowsHTML(ids.map(id => ({ id, html: esc(plain(terms(verseOf(id, lang).text))) })), lang);

function findRef(p) {
  const t = T(), lang = langs()[0], name = t.book[p.book], ch = REFS.books[p.book]?.chapters;
  const label = (c, v) => `${BOOK[uiLang()][p.book]} ${c}:${v}`;
  if (p.type === 'book') return `<h3>${name}</h3><div class="chips">${ch.map((_, i) => `<button data-q="${name} ${i + 1}">${i + 1}</button>`).join('')}</div>`;
  if (!ch[p.c - 1]) return say(t.noCh(name, ch.length));
  if (p.v === null) {
    return `<h3>${name} ${t.ch(p.c)}</h3>` + chapter(REFS, p.book, p.c).map(x =>
      `<a href="${href(x.sec, nOf(x.id))}" data-v="${x.id}"><i>${x.sec}</i><span lang="${base(lang)}">${esc(terms(INDEX[lang].secs.get(x.sec).sec.title))}<small>${label(p.c, x.verses)}</small></span></a>`).join('');
  }
  if (p.v < 1 || p.v > ch[p.c - 1]) return say(t.noV(name, p.c, ch[p.c - 1]));
  const ids = [];
  let merged = 0, n = 0, one = null;
  for (let c = p.c, v = p.v; c <= ch.length && (c < p.c2 || (c === p.c2 && v <= p.v2)) || !n;) {
    one = lookup(REFS, p.book, c, v); n++; merged += one.kind !== 'verses';
    one.ids.forEach(x => ids.includes(x) || ids.push(x));
    if (++v > ch[c - 1]) { c++; v = 1; }
  }
  const r = label(p.c, p.v);
  const msg = n > 1 ? (merged ? t.someMerged(merged) : '') : one.kind === 'merged' ? t.merged(r) : one.kind === 'noted' ? t.noted(r) : ids.length > 1 ? t.split(r) : '';
  return (msg ? say(msg) : '') + `<div data-all="${n > 1 ? '' : ids.join(' ')}">${verseRows(ids, lang)}</div>`;
}

function findOwn(p) {
  const lang = langs()[0], s = INDEX[lang].secs.get(p.sec);
  if (!s && p.v === null) return findAny({ c: +p.sec.split('.')[0], v: +p.sec.split('.')[1] }, p.sec);   // 4.35를 4:35의 뜻으로 넣은 경우
  if (!s || (p.v !== null && !s.sec.verses[p.v - 1])) return say(T().noSec(p.sec + (p.v === null ? '' : '.' + p.v)));
  return verseRows([`${p.sec}.${p.v ?? 1}`], lang);
}

function findAny(p, asOwn) {
  const lang = langs()[0], hits = BOOKS.map(b => [b, lookup(REFS, b, p.c, p.v)]).filter(x => x[1]);
  if (!hits.length) return say(asOwn ? T().noSec(asOwn) : T().noAny(`${p.c}:${p.v}`));
  return hits.map(([b, r]) => `<h3>${BOOK[uiLang()][b]} ${p.c}:${p.v}</h3><div data-all="${r.ids.join(' ')}">` +
    r.ids.map(id => `<a href="${href(secOf(id), nOf(id))}" data-v="${id}"><i>${id}</i><span lang="${base(lang)}">${esc(plain(terms(verseOf(id, lang).text)))}</span></a>`).join('') + '</div>').join('');
}

// 지금 보는 본문에서 찾고, 없으면 다른 본문에서 찾아 알려 준다. 한·EN에서는 넣은 글자에 따라 한국어나 영어에서 찾는다.
async function findWords(q) {
  const t = T(), list = words(q.replace(/하나님|하느님/g, S.god).replace(/세례|침례/g, S.bap));
  if (!list.length) return '';
  const hangul = /[가-힣]/.test(q), L = langs(), main = L.length > 1 && !hangul ? 'en' : L[0];
  const others = (hangul ? ['ko-easy', 'ko'] : ['en']).filter(k => k !== main);
  for (const lang of [main, ...others]) {
    try { await load(lang); } catch { continue; }
    const verses = [...INDEX[lang].secs.values()].flatMap(({ sec }) => sec.verses.map(v => ({ id: v.id, text: plain(terms(v.text)) })));
    const hits = search(verses, list);
    if (!hits.length) continue;
    const row = h => ({ id: h.id, html: snippet(h).map(([s, on]) => (on ? `<mark>${esc(s)}</mark>` : esc(s))).join('') });
    const html = (lang === main ? `<p class="find-count">${t.count(hits.length)}</p>` : say(t.other(t.names[main], t.names[lang], hits.length)));
    return { html, rows: hits.map(row), lang };
  }
  return say(t.none);
}

// 찾아서 간 절들. 칸이 비어 있을 때 보여 준다.
function historyHTML() {
  const t = T(), lang = langs()[0];
  const list = store.get('history', []).filter(h => exists(h.id));
  return `<h3>${t.history}</h3>` + list.map(h => `<a href="${href(secOf(h.id), nOf(h.id))}" data-v="${h.id}" data-h="${esc(h.q)}"><i>${h.id}</i>` +
    `<span lang="${base(lang)}"><b>${esc(h.q)}</b><span class="clip">${esc(plain(terms(verseOf(h.id, lang).text)))}</span></span></a>`).join('') +
    `<button class="btn find-more" id="forget">${t.forget}</button>`;
}

let rest = null;     // 아직 그리지 않은 결과
function drawRows(el, rows, lang) {
  $('.find-more', el)?.remove();
  const lastSec = $$('a[data-v]', el).at(-1)?.dataset.v, part = rows.slice(0, PAGE);
  let html = rowsHTML(part, lang);
  if (lastSec && secOf(lastSec) === secOf(part[0].id)) html = html.replace(/^<h3.*?<\/h3>/, '');
  el.insertAdjacentHTML('beforeend', html);
  rest = rows.length > PAGE ? { rows: rows.slice(PAGE), lang } : null;
  if (rest) el.insertAdjacentHTML('beforeend', `<button class="btn find-more">${T().more(rest.rows.length)}</button>`);
}

async function seek() {
  const no = ++seekNo, q = $('#findInput').value.trim(), body = $('#findBody'), t = T();
  let r;
  try {
    if (!q && store.get('history', []).length) r = historyHTML();
    else if (!q) r = `<p class="find-lead">${t.findLead}</p><div class="chips">${t.findTry.map(x => `<button data-q="${x}">${x}</button>`).join('')}</div>`;
    else {
      const p = parse(q);
      if (p) REFS ??= await fetch(`data/references.json${TEXT}`).then(x => { if (!x.ok) throw new Error(x.status); return x.json(); });
      r = !p ? await findWords(q) : p.type === 'own' ? findOwn(p) : p.type === 'any' ? findAny(p) : findRef(p);
    }
  } catch (e) { console.error(e); r = say(t.error); }
  if (no !== seekNo) return;           // 그사이에 다른 말을 넣었다
  body.innerHTML = r.html ?? r; body.scrollTop = 0; rest = null;
  if (r.rows) drawRows(body, r.rows, r.lang);
}

function openFind(focus = true) {
  // 읽던 자리를 여기서 적어 둔다. 앱을 열자마자 찾으면 아직 저장된 자리가 없거나 예전 자리이다.
  if ($('#back').hidden) { spotReady = true; saveSpot(); origin = store.get('spot'); }
  $('#find').showModal();
  if (focus) { $('#findInput').focus(); $('#findInput').select(); }
  else { if (!$('#findInput').value.trim()) seek(); $('#findBody').focus({ preventScroll: true }); }       // 결과를 다시 볼 때는 자판을 띄우지 않는다
}
// 주소가 그대로이면 hashchange가 일어나지 않으므로 바로 그린다
function visit(hash) {
  if (location.hash === hash) { $$('dialog[open]').forEach(d => d.close()); render(); }
  else location.hash = hash;
}
function jump(id, ids = [id]) {
  found = { hash: href(secOf(id), nOf(id)), ids };
  $('#back').hidden = false;
  visit(found.hash);
}

// 찾은 표시를 거두고 여기서부터 읽는다. 주소의 절 번호도 떼어, 다음에 열 때 찾은 절이 아니라 읽던 자리가 나오게 한다. → 거둘 것이 있었는지
function readOn() {
  const hits = $$('.hit', $('#page'));
  if ($('#back').hidden && !hits.length) return false;
  $('#back').hidden = true; hits.forEach(v => v.classList.remove('hit')); found = { hash: '', ids: [] };
  if (route().verse) history.replaceState(null, '', href(current));
  spotReady = true; saveSpot();
  return true;
}

// ── 절 고르기, 하이라이트, 책갈피 ───────────────────────
// gof.marks: { hl: { '5.12.4': { c: 색, t: 때, r: 출처 } }, bm: { '5.12.4': { t, r } } }
// 출처(r)를 함께 적어 두면, 나중에 역본의 절 번호가 바뀌어도 옮길 수 있다.
const COLORS = ['y', 'p', 'b', 'g'];
const MARKS = { hl: {}, bm: {}, ...store.get('marks', {}) };
let picked = [];       // 고른 절
let colorOnly = '';    // 하이라이트 목록에서 고른 색
const byText = (a, b) => ORDER.indexOf(secOf(a)) - ORDER.indexOf(secOf(b)) || nOf(a) - nOf(b);
const idLabel = ids => [...new Set(ids.map(secOf))].map(s => `${s}.${ranges(ids.filter(x => secOf(x) === s).map(x => +nOf(x)))}`).join('; ');

function paint() {
  $$('.v', $('#page')).forEach(el => {
    const id = `${current}.${el.dataset.n}`, c = MARKS.hl[id]?.c;
    if (c) el.dataset.hl = c; else delete el.dataset.hl;
    el.classList.toggle('bm', !!MARKS.bm[id]); el.classList.toggle('sel', picked.includes(id));
  });
}
function dropPick() { picked = []; if ($('#pick')) $('#pick').hidden = true; paint(); }
function openPick(id) {
  $('#pick').hidden = false; drawPick(); paint();
  // 방금 누른 절이 단추에 가리면 그만큼 밀어 올린다. 절이 길면 첫 줄이 위로 넘어가지 않는 데까지만 민다.
  const r = $(`.v[data-n="${nOf(id)}"]`, $('#page'))?.getBoundingClientRect();
  if (!r) return;
  const by = Math.min(r.bottom - (innerHeight - parseFloat(getComputedStyle($('#pick')).bottom) - $('#pick').offsetHeight) + 16, r.top - 72);     // 상자는 나타나는 동안 움직이므로 자리 잡을 곳으로 셈한다
  // 글의 끝이라 더 밀 수 없으면 아래에 빈자리를 만든다. 상자를 닫을 때 글이 출렁이지 않도록 다른 단락으로 갈 때까지 둔다.
  const lack = by - (document.documentElement.scrollHeight - innerHeight - scrollY);
  if (lack > 0) document.body.style.paddingBottom = `${parseFloat(document.body.style.paddingBottom || 0) + Math.ceil(lack)}px`;
  if (by > 0) scrollBy({ top: by, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}
function drawPick(message) {
  const t = T(), one = picked.length === 1 && verseOf(picked[0], langs()[0]);
  $('#pickLabel').textContent = message ?? (one ? `${picked[0]} · ${refText(one.refs, langs()[0])}` : `${idLabel(picked)} · ${t.picked(picked.length)}`);
  $$('#pick .dot').forEach(b => { b.setAttribute('aria-label', t.colors[b.dataset.c]); b.title = t.colors[b.dataset.c]; b.setAttribute('aria-pressed', picked.every(v => MARKS.hl[v]?.c === b.dataset.c)); });
  $('#pickErase').textContent = t.erase; $('#pickErase').hidden = !picked.some(v => MARKS.hl[v]);
  $('#pickBm').textContent = picked.every(v => MARKS.bm[v]) ? t.bmOff : t.bmOn;
  $('#pickCopy').textContent = t.copy;
}
function setMark(kind, ids, value) {
  for (const id of ids) {
    if (!value) { delete MARKS[kind][id]; continue; }
    const r = verseOf(id, langs()[0]).refs[0];
    MARKS[kind][id] = { ...value, t: Date.now(), r: `${r.book} ${r.chapter}:${r.verse}` };
  }
  navigator.storage?.persist?.().catch(() => {});     // 브라우저가 스스로 지우지 않게 부탁한다
  return store.set('marks', MARKS);
}
const finishPick = ok => (ok ? dropPick() : (paint(), drawPick(T().saveFail)));
async function copyPick() {
  const lines = langs().map(l => picked.map(id => plain(terms(verseOf(id, l).text))).join(' '));
  const refs = refText(picked.flatMap(id => verseOf(id, langs()[0]).refs), langs()[0]);
  try { await navigator.clipboard.writeText(`${lines.join('\n')}\n— ${DATA[langs()[0]].title} ${idLabel(picked)} (${refs})`); drawPick(T().copied); setTimeout(dropPick, 900); }
  catch { drawPick(T().copyFail); }
}

// 목차 창의 책갈피와 하이라이트
function drawMarks(kind) {
  const t = T(), lang = langs()[0], box = $('#marksBody');
  let ids = Object.keys(MARKS[kind]).filter(exists), top = '';
  if (kind === 'bm') {
    ids.sort((a, b) => MARKS.bm[b].t - MARKS.bm[a].t);
    if (current !== 'preface') top = `<button class="btn find-more" id="bmHere">${t.bmHere}</button>`;
  } else {
    ids.sort(byText);
    const used = COLORS.filter(c => ids.some(v => MARKS.hl[v].c === c));
    if (!used.includes(colorOnly)) colorOnly = '';
    if (used.length > 1) top = `<div class="chips"><button data-only="" aria-pressed="${!colorOnly}">${t.all}</button>${used.map(c => `<button class="dot" data-c="${c}" data-only="${c}" aria-label="${t.colors[c]}" aria-pressed="${c === colorOnly}"></button>`).join('')}</div>`;
    if (colorOnly) ids = ids.filter(v => MARKS.hl[v].c === colorOnly);
  }
  box.innerHTML = top + (ids.length ? rowsHTML(ids.map(id => ({ id, tail: `<button class="x" data-remove="${id}" aria-label="${t.remove}" title="${t.remove}">✕</button>`,
    html: `<span class="clip"${kind === 'hl' ? ` data-hl="${MARKS.hl[id].c}"` : ''}>${esc(plain(terms(verseOf(id, lang).text)))}</span>` })), lang) : `<p class="find-lead">${kind === 'bm' ? t.bmNone : t.hlNone}</p>`) +
    (ids.length ? `<p class="find-count">${t.local}</p>` : '');
}
function showTab(tab) {
  $$('#tocTabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.tab === tab));
  $('#tocBody').hidden = tab !== 'toc'; $('#marksBody').hidden = tab === 'toc';
  if (tab !== 'toc') { drawMarks(tab); $('#marksBody').scrollTop = 0; }
}

function applySettings() {
  const r = document.documentElement;
  r.dataset.theme = S.theme; r.dataset.font = S.font; r.dataset.red = S.red ? 'on' : 'off';
  // 명조는 기기에 한글 명조체가 없을 수 있으므로(아이폰 등) 웹 글꼴을 쓴다. 명조를 고를 때에만 불러온다.
  if (S.font === 'serif' && !$('#serifFont')) {
    const l = document.createElement('link');
    l.id = 'serifFont'; l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@400;700&display=swap';
    document.head.append(l);
  }
  r.style.setProperty('--size', SIZES[S.size + 2]);
  r.lang = uiLang();
  const t = T();
  $$('[data-t]').forEach(el => { el.textContent = t[el.dataset.t]; });
  $('[data-t="red"]').insertAdjacentHTML('beforeend', '<i class="swatch"></i>');
  $$('#langSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === S.lang));
  $$('[data-set]').forEach(el => {
    if (el.type === 'checkbox') el.checked = !!S[el.dataset.set];
    else $$('button', el).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S[el.dataset.set]));
  });
  drawInstall();
  $('#sizeOut').textContent = Math.round(SIZES[S.size + 2] * 100) + '%';
  $('#termBox').hidden = S.lang === 'en';
  if ($('#find')) {
    for (const el of [$('#findBtn'), $('#findInput'), $('#find')]) el.setAttribute('aria-label', t.find);
    $('#findBtn').title = t.find; $('#findInput').placeholder = t.findHint;
    $('#backFind').textContent = '‹ ' + t.toFind; $('#backSpot').textContent = t.toSpot;
  }
  $('#tocBtn').setAttribute('aria-label', t.toc); $('#setBtn').setAttribute('aria-label', t.settings);
  $('#edgePrev').setAttribute('aria-label', t.prev); $('#edgeNext').setAttribute('aria-label', t.next);
  const dark = S.theme === 'dark' || (S.theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  $('meta[name="theme-color"]').content = dark ? '#17161a' : '#faf8f3';
}

// ── 홈 화면에 추가하는 방법 ─────────────────────────────
// 폰이나 태블릿의 브라우저로 열 때마다 보여 주고, '다시는 보지 않기'를 누르면(gof.install) 띄우지 않는다. 설정에서는 언제든 볼 수 있다.
const UA = navigator.userAgent;
const DEVICE = /iPhone|iPad|iPod/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1) ? 'ios' : /Android/.test(UA) ? 'android' : null;
const asApp = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
let os = DEVICE ?? 'ios', installEvent = null;
function drawInstall() {
  $('#steps').innerHTML = STEPS[uiLang()][os].map(x => `<li>${x}</li>`).join('');
  $$('#osSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.os === os));
  $('#inApp').hidden = !/KAKAOTALK|NAVER\(|Instagram|FBAN|FBAV|Line\//i.test(UA);
  $('#installNow').hidden = !(installEvent && os === 'android');
  $('#installBox').hidden = asApp();
}
function offerInstall() {
  if (DEVICE && !asApp() && !store.get('install') && !$('dialog[open]')) $('#install').showModal();
}

async function refresh(dir = 0) {
  try {
    await Promise.all(langs().map(load));
    applySettings(); render(dir);
  } catch (e) {
    console.error(e);
    $('#page').innerHTML = `<p class="loading">${T().error}</p>`;
  }
}

// ── 조작 ────────────────────────────────────────────────
// 절 끝의 기호: 출처와 각주를 펼치고 접는다
$('#page').addEventListener('click', e => {
  const b = e.target.closest('.mark');
  if (!b) return;
  const note = b.nextElementSibling, open = note.hidden;
  note.hidden = !open; b.setAttribute('aria-expanded', open);
});

let lastIndex = -1;
addEventListener('hashchange', () => {
  if (langs().some(l => !DATA[l])) return;   // 아직 불러오는 중이면, 다 불러온 뒤에 그린다
  const i = ORDER.indexOf(route().id);
  const dir = lastIndex < 0 || i === lastIndex ? 0 : i > lastIndex ? 1 : -1;
  lastIndex = i;
  $$('dialog[open]').forEach(d => d.close());
  if ($('#back') && location.hash !== found.hash) $('#back').hidden = true;   // 스스로 다른 곳으로 옮겼으면 돌아가기 단추를 거둔다
  render(dir);
  if (going) { restoreSpot(going); going = null; saveSpot(); }
});

$('#edgePrev').addEventListener('click', () => go(-1));
$('#edgeNext').addEventListener('click', () => go(1));
addEventListener('keydown', e => {
  if (e.altKey || e.ctrlKey || e.metaKey || $('dialog[open]') || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
  if (e.key === 'ArrowLeft') go(-1);
  if (e.key === 'ArrowRight') go(1);
});

// 좌우로 밀기: 왼쪽으로 밀면 다음, 오른쪽으로 밀면 이전
let touch = null;
addEventListener('touchstart', e => {
  touch = e.touches.length === 1 && !$('dialog[open]') ? { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now() } : null;
}, { passive: true });
addEventListener('touchend', e => {
  if (!touch) return;
  const dx = e.changedTouches[0].clientX - touch.x, dy = e.changedTouches[0].clientY - touch.y, dt = Date.now() - touch.t;
  touch = null;
  if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 2 || dt > 700 || String(getSelection())) return;
  go(dx < 0 ? 1 : -1);
}, { passive: true });
addEventListener('touchcancel', () => { touch = null; });

// 목차와 설정
$('#tocBtn').addEventListener('click', () => {
  buildToc(); if ($('#tocTabs')) showTab('toc');
  $('#toc').showModal();
  $('#tocBody [aria-current]')?.scrollIntoView({ block: 'center' });
});
$('#setBtn').addEventListener('click', () => $('#settings').showModal());
$$('dialog').forEach(d => d.addEventListener('click', e => {
  if (e.target === d || e.target.closest('[data-close]')) d.close();
}));

// 찾기. 새 app.js가 브라우저에 남아 있던 옛 index.html과 만나도 멈추지 않게 확인하고 단다.
let going = null;      // '읽던 자리'로 돌아가는 중
if ($('#find')) {
  let timer = 0, composing = false;
  $('#findBtn').addEventListener('click', () => { $('#findInput').value = ''; openFind(); seek(); });     // 빈 칸으로 열어 검색 기록을 보여 준다
  $('#findInput').addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(seek, 150); });
  $('#findInput').addEventListener('compositionstart', () => { composing = true; });
  $('#findInput').addEventListener('compositionend', () => { composing = false; });
  $('#findForm').addEventListener('submit', async e => {
    e.preventDefault();
    if (composing) return;
    clearTimeout(timer);
    const p = parse($('#findInput').value);
    await seek();
    const a = $('#findBody a[data-v]');
    if (a && (p?.type === 'own' || (p?.type === 'ref' && p.v !== null))) a.click();   // 장절은 바로 간다
    else $('#findInput').blur();                                                       // 낱말은 자판을 내리고 결과를 보여 준다
  });
  $('#findBody').addEventListener('click', e => {
    const a = e.target.closest('a[data-v]'), b = e.target.closest('[data-q]');
    if (b) { $('#findInput').value = b.dataset.q; seek(); }
    else if (e.target.closest('#forget')) { store.set('history', []); seek(); }
    else if (e.target.closest('.find-more')) drawRows($('#findBody'), rest.rows, rest.lang);
    else if (a && !(e.ctrlKey || e.metaKey || e.shiftKey)) {
      e.preventDefault();
      const id = a.dataset.v, list = store.get('history', []), old = a.dataset.h !== undefined && list.find(h => h.id === id);
      const ids = old ? old.ids : a.closest('[data-all]')?.dataset.all.split(' ').filter(Boolean) ?? [];
      const h = { q: old ? old.q : $('#findInput').value.trim(), id, ids: ids.length ? ids : [id] };
      store.set('history', remember(list, h));
      jump(id, h.ids);
    }
  });
  $('#backFind').addEventListener('click', () => openFind(false));
  $('#backClose').addEventListener('click', readOn);
  $('#backSpot').addEventListener('click', () => {
    $('#back').hidden = true;
    if (!origin) return;
    if (location.hash === href(origin.id)) { restoreSpot(origin); return; }
    going = origin; location.hash = href(origin.id);
  });
}

// 절을 누르기: 한 번이면 고르고, 고른 절을 한 번 더 누르거나 길게 누르면 색과 책갈피 단추가 나온다.
// 단추가 나와 있을 때 다른 절을 누르면 함께 고른다. 찾은 표시가 있으면 첫 번째 누름은 그것을 거두는 데 쓴다.
if ($('#pick')) {
  let press = 0, at = null, held = false;
  // 누른 절. 줄 사이나 절과 절 사이, 절 번호를 눌렀으면 가장 가까운 절로 본다.
  const verseAt = e => {
    if (e.target.closest('a, button, .note') || !e.target.closest('#page')) return null;
    let v = e.target.closest('.v');
    if (!v) {
      let best = 22;
      for (const el of $$('.v', $('#page'))) for (const r of el.getClientRects()) {
        const dy = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom), dx = Math.max(r.left - e.clientX, 0, e.clientX - r.right);
        if (dx <= 30 && dy < best) { best = dy; v = el; }
      }
    }
    return v ? `${current}.${v.dataset.n}` : null;
  };
  const lift = () => { clearTimeout(press); press = 0; };
  addEventListener('pointerdown', e => document.documentElement.classList.toggle('touch', e.pointerType === 'touch'), { capture: true, passive: true });
  $('#main').addEventListener('pointerdown', e => {
    lift(); held = false;
    const id = verseAt(e);
    if (!id || e.pointerType === 'mouse' || !e.isPrimary) return;     // 마우스로는 글을 긁어 고를 수 있게 둔다
    at = [e.clientX, e.clientY];
    press = setTimeout(() => { held = true; readOn(); if (!picked.includes(id)) picked = $('#pick').hidden ? [id] : [...picked, id].sort(byText); openPick(id); }, 450);
  });
  $('#main').addEventListener('pointermove', e => { if (press && Math.hypot(e.clientX - at[0], e.clientY - at[1]) > 10) lift(); });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, lift);
  addEventListener('scroll', lift, { passive: true });
  $('#main').addEventListener('contextmenu', e => { if (held || press || (e.pointerType === 'touch' && !e.target.closest('a'))) e.preventDefault(); });

  $('#main').addEventListener('click', e => {
    if (held) { held = false; return; }                               // 길게 누른 손을 뗀 것
    if (e.target.closest('a, button, .note')) return;
    if (e.detail > 1) getSelection().removeAllRanges(); else if (String(getSelection())) return;
    if (readOn()) return;
    const id = verseAt(e), open = !$('#pick').hidden;
    if (!id) dropPick();
    else if (open) { picked = picked.includes(id) ? picked.filter(x => x !== id) : [...picked, id].sort(byText); if (picked.length) openPick(id); else dropPick(); }
    else if (picked.includes(id)) openPick(id);
    else { picked = [id]; paint(); }
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && picked.length && !$('dialog[open]')) dropPick(); });
  $('#pick').addEventListener('click', e => {
    const c = e.target.closest('.dot')?.dataset.c;
    if (c) finishPick(setMark('hl', picked, picked.every(v => MARKS.hl[v]?.c === c) ? null : { c }));
  });
  $('#pickErase').addEventListener('click', () => finishPick(setMark('hl', picked, null)));
  $('#pickBm').addEventListener('click', () => finishPick(setMark('bm', picked, picked.every(v => MARKS.bm[v]) ? null : {})));
  $('#pickCopy').addEventListener('click', copyPick);
  $('#pickClose').addEventListener('click', dropPick);

  $('#tocTabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) showTab(b.dataset.tab); });
  $('#marksBody').addEventListener('click', e => {
    const kind = $('#tocTabs [aria-pressed="true"]').dataset.tab;
    const a = e.target.closest('a[data-v]'), x = e.target.closest('[data-remove]'), only = e.target.closest('[data-only]');
    if (x) { setMark(kind, [x.dataset.remove], null); paint(); drawMarks(kind); }
    else if (only) { colorOnly = only.dataset.only; drawMarks(kind); }
    else if (e.target.closest('#bmHere')) {
      spotReady = true; saveSpot();
      setMark('bm', [`${current}.${store.get('spot')?.n ?? 1}`], {}); paint(); drawMarks(kind);
    } else if (a && !(e.ctrlKey || e.metaKey || e.shiftKey)) {
      e.preventDefault(); $('#back').hidden = true;
      found = { hash: a.getAttribute('href'), ids: [a.dataset.v] }; visit(found.hash);
    }
  });
}

$('#installOpen').addEventListener('click', () => { $('#settings').close(); $('#install').showModal(); });
$('#installNever').addEventListener('click', () => { store.set('install', 'never'); $('#install').close(); });
$('#osSeg').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (b) { os = b.dataset.os; drawInstall(); }
});
// 안드로이드 크롬은 설치 창을 바로 띄울 수 있게 해 준다
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvent = e; drawInstall(); });
addEventListener('appinstalled', () => { installEvent = null; store.set('install', 'done'); $('#install').close(); drawInstall(); });
$('#installNow').addEventListener('click', () => { installEvent?.prompt(); installEvent = null; drawInstall(); });

$('#langSeg').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b || b.dataset.lang === S.lang) return;
  S.lang = b.dataset.lang; save(); refresh();
});
$('#settings').addEventListener('click', e => {
  const b = e.target.closest('.seg button');
  if (!b) return;
  const seg = b.parentElement;
  if (seg.dataset.step) S.size = Math.max(-2, Math.min(4, S.size + +b.dataset.d));
  else S[seg.dataset.set] = b.dataset.v;
  save(); applySettings();
  if (seg.dataset.set === 'ver') keepScroll(refresh);
  if (['god', 'bap'].includes(seg.dataset.set)) keepScroll(render);
});
$('#settings').addEventListener('change', e => {
  const k = e.target.dataset.set;
  if (!k) return;
  S[k] = e.target.checked; save(); applySettings();
  if (k === 'flow') keepScroll(render);
});
async function keepScroll(fn) { const y = scrollY; await fn(); scrollTo(0, y); }
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applySettings);

applySettings();
// 새 버전 받기. 홈 화면 앱은 닫지 않고 다시 열면 메모리에 남은 옛 화면을 그대로 보여 준다.
// 그래서 앱을 열거나 돌아올 때마다 올라가 있는 번호를 물어보고, 다르면 새로 받아 읽던 자리로 돌아온다.
async function update() {
  if (!VERSION || document.hidden) return;
  try {
    const opt = { cache: 'no-store', signal: AbortSignal.timeout?.(5000) };
    const { version } = await (await fetch(`version.json?t=${Date.now()}`, opt)).json();
    if (!version || version === VERSION || document.hidden) return;
    if ($('dialog[open]') || picked.length || !$('#back').hidden) return;       // 무엇을 하는 중이면 다음에 돌아올 때 받는다
    // 새 번호는 보이는데 화면 파일은 아직 옛것일 수 있다. 되풀이해서 새로 열지 않도록 같은 번호는 10분에 한 번만 받아 본다.
    let last; try { last = JSON.parse(sessionStorage.getItem('gof.update')); } catch { /* 처음 */ }
    if (last?.version === version && Date.now() - last.t < 6e5) return;
    sessionStorage.setItem('gof.update', JSON.stringify({ version, t: Date.now() }));
    await fetch(location.href, { cache: 'reload' });                            // 브라우저가 간직한 옛 index.html을 새것으로 바꾼다
    readOn(); flushSpot(); location.reload();
  } catch { /* 인터넷이 없으면 지금 것으로 읽는다 */ }
}
document.addEventListener('visibilitychange', update);
addEventListener('pageshow', e => { if (e.persisted) update(); });

history.scrollRestoration = 'manual';   // 자리는 restoreSpot()이 되돌린다
refresh().then(() => {
  lastIndex = ORDER.indexOf(current);
  // 글꼴이 늦게 오면 줄이 밀린다. 읽는 사람이 손대기 전까지(길어도 5초) 높이가 바뀔 때마다 자리를 다시 맞춘다.
  const ro = new ResizeObserver(() => restoreSpot()), ev = ['pointerdown', 'touchstart', 'wheel', 'keydown', 'hashchange'];
  const settle = () => { if (spotReady) return; spotReady = true; ro.disconnect(); ev.forEach(e => removeEventListener(e, settle, true)); };
  restoreSpot();
  ro.observe($('#page'));
  ev.forEach(e => addEventListener(e, settle, { capture: true, passive: true }));
  setTimeout(settle, 5000);
  offerInstall();
  update();
});
// 멈추면 저장한다. 닫히는 순간에는 화면 폭이 달라져 있을 수 있으므로, 아직 저장하지 못한 움직임이 있을 때만 저장한다.
let spotTimer = 0, spotWidth = innerWidth;
const flushSpot = () => {
  if (!spotTimer) return;
  clearTimeout(spotTimer); spotTimer = 0;
  if (innerWidth === spotWidth) saveSpot();
};
addEventListener('scroll', () => { clearTimeout(spotTimer); spotWidth = innerWidth; spotTimer = setTimeout(flushSpot, 200); }, { passive: true });
addEventListener('pagehide', flushSpot);
document.addEventListener('visibilitychange', () => { if (document.hidden) flushSpot(); });
