/* 한 줄 홈페이지.
   모든 내용이 소가 밭 갈듯(보스트로페돈) 이어진 한 줄 위에 놓여 있다. 세로로 스크롤하면 줄을 따라 오른쪽으로 가고,
   줄 끝에서 화면이 반 바퀴 돌아 다음 줄로 넘어간다. 그래서 옆줄은 늘 거꾸로 보인다.
   · 줄 하나 = 작품 하나.  선의 개수 = 그 곡의 채널 수 (가닥은 늘 여덟, 채널 수만큼 묶인다)
   · 지나간 자리의 선은 물결친다 — 위에 있던 사진(글자)의 밝기를 아래에서 위로 여덟 칸으로 읽어 배음 여덟 개의 세기로 쓴 것
   · 소리를 켜면 그 여덟 값이 187 Hz 위 배음 여덟 개로 들린다 */
(() => {
  'use strict';

  const SITE = window.SITE, SIZES = window.SIZES || {}, Systems = window.Systems;
  const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const COARSE = matchMedia('(pointer: coarse)').matches;
  const INK = '#15171c', PI = Math.PI, N = 8, CELL = 8; // CELL: 선이 밝기를 읽는 가로 간격(px)

  const UI = {
    works: { ko: '작품', en: 'Works' },
    workshops: { ko: '워크숍', en: 'Workshops' },
    about: { ko: '소개', en: 'About' },
    cv: { ko: '이력', en: 'CV' },
    contact: { ko: '연락', en: 'Contact' },
    collab: { ko: '협업', en: 'Collaboration' },
    outside: { ko: '그 외 작업(외주)', en: 'Other work (commissioned)' },
    map: { ko: '전체 보기', en: 'Overview' },
    close: { ko: '닫기', en: 'Close' },
    sound_on: { ko: '소리 켜기', en: 'Sound on' },
    sound_off: { ko: '소리 끄기', en: 'Sound off' },
    other: { ko: 'English', en: '한국어' },
    hint: { ko: '스크롤하면 줄을 따라가요', en: 'Scroll to follow the line' },
    play: { ko: '듣기', en: 'Listen' },
    pause: { ko: '멈추기', en: 'Pause' },
    ch: { ko: '채널', en: 'ch' },
    loop: { ko: '설치 — 계속 이어짐', en: 'installation, continuous' },
    title: { ko: '김수진 Sujin Kim — 전자음악 작곡가 · 사운드 아티스트', en: 'Sujin Kim 김수진 — Electronic music composer · sound artist' },
    colophon: {
      ko: [
        '이 홈페이지는 한 줄이다. 소가 밭을 갈듯 줄 끝에서 돌아 반대쪽으로 되짚어 온다. 아주 오래된 글쓰기 방식인 보스트로페돈이고, 내가 점균을 소리로 읽을 때 쓰는 방식이기도 하다.',
        '선의 개수는 그 곡의 채널 수다. 지나간 자리의 물결은 위에 있던 사진을 여덟 칸의 밝기로 읽은 자국이고, 소리를 켜면 그 값이 187 Hz(F♯3) 위 배음 여덟 개로 들린다. 187 Hz는 내 열한 작품의 소리를 분석했을 때 가장 자주, 가장 두텁게 울린 음이다.',
      ],
      en: [
        'This site is a single line. Like an ox ploughing a field it turns at the end of each row and comes back the other way: boustrophedon, a very old way of writing, and the way I scan slime mould into sound.',
        'The number of strands is the number of channels in the piece. The waves left behind are photographs read as eight bands of brightness; with sound on, those values become eight partials over 187 Hz (F♯3), the pitch that sounded most often and most thickly when I analysed the recordings of eleven of my works.',
      ],
    },
  };

  /* ── 작은 도구 ───────────────────────────────────────────── */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const mix = (a, b, k) => a + (b - a) * k;
  const smooth = (a, b, v) => { const k = clamp((v - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
  let lang = pickLang();
  function pickLang() {
    const q = new URLSearchParams(location.search).get('lang');
    if (q === 'ko' || q === 'en') return q;
    try { const s = localStorage.getItem('lang'); if (s === 'ko' || s === 'en') return s; } catch (e) { /* 저장소를 못 쓰는 환경 */ }
    return (navigator.language || 'ko').toLowerCase().startsWith('ko') ? 'ko' : 'en';
  }
  const t = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? (o[lang] ?? o.ko ?? '') : (o ?? ''));
  function el(tag, attrs, kids) {
    const n = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      if (attrs[k] == null || attrs[k] === false) continue;
      if (k === 'class') n.className = attrs[k]; else n.setAttribute(k, attrs[k]);
    }
    for (const c of [].concat(kids ?? [])) if (c != null && c !== '') n.append(c instanceof Node ? c : document.createTextNode(String(c)));
    return n;
  }
  function rich(n, text) { // [글자](주소) → 링크
    n.append(...String(text).split(/(\[[^\]]+\]\([^)]+\))/).filter(Boolean).map((p) => {
      const m = p.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      return m ? el('a', { href: m[2], target: '_blank', rel: 'noopener' }, m[1]) : document.createTextNode(p);
    }));
    return n;
  }

  const stage = $('#stage'), world = $('#world'), track = $('#track'), mapEl = $('#map');
  const gcv = $('#ground'), fcv = $('#furrow'), gx = gcv.getContext('2d'), fx = fcv.getContext('2d');
  const pen = document.createElement('canvas').getContext('2d', { willReadFrequently: true });

  /* ── 화면 치수 ───────────────────────────────────────────── */
  let vw, vh, dpr, BAR, H, h, gap, g, D, Rb, Rt, cx, cy, ratio, fs;
  function measure() {
    vw = document.documentElement.clientWidth; vh = innerHeight; dpr = Math.min(devicePixelRatio || 1, 2);
    BAR = vw <= 720 ? 46 : 52;
    const A = vh - BAR;
    H = Math.round(A * 0.62); h = H / 2;
    gap = clamp(H * 0.0138, 4.5, 8);
    g = gap * 3.5;                          // 여덟 줄 묶음의 반 두께
    D = h + Math.max(12, H * 0.03) + g;     // 줄 가운데서 선 묶음까지
    Rb = D + g + Math.max(8, gap * 1.6);    // 바닥끼리 맞댄 쪽의 반지름 (좁게 돈다)
    cx = vw / 2; cy = BAR + A * 0.47;
    Rt = (cy + h) / 2 + 5;                  // 머리끼리 맞댄 쪽의 반지름 (넓게 돈다) — 윗줄 글자가 메뉴와 겹치지 않을 만큼
    ratio = vw <= 720 ? 1.15 : 1.5;         // 스크롤 1px에 줄 위에서 가는 거리
    fs = clamp(H * 0.034, 15, 20);
    const st = document.documentElement.style;
    st.setProperty('--H', H + 'px'); st.setProperty('--fs', fs + 'px');
    const sh = stage.clientHeight;
    for (const c of [gcv, fcv]) { c.width = Math.round(vw * dpr); c.height = Math.round(sh * dpr); c.style.width = vw + 'px'; c.style.height = sh + 'px'; }
  }

  /* ── 줄 만들기 ───────────────────────────────────────────── */
  let lanes = [], items = [], total = 0, sMin = 0, sMax = 0, bounds = null;

  const chOf = (w) => Math.max(1, ...((w.parts || []).map((p) => p.ch || 1)));
  function durOf(w) {
    return (w.parts || []).map((p) => [p.label ? t(p.label) : '', p.loop ? t(UI.loop) : p.dur ? (p.approx ? '≈ ' : '') + p.dur : '', p.ch ? (lang === 'ko' ? `${p.ch}${t(UI.ch)}` : `${p.ch} ${t(UI.ch)}`) + (p.layout ? (lang === 'ko' ? '' : ' ') + `(${p.layout})` : '') : ''].filter(Boolean).join(' ')).join(' · ');
  }

  function build() {
    document.documentElement.lang = lang; // 재기 전에: 언어마다 줄바꿈과 칸 너비가 다르다
    world.replaceChildren(); items = [];
    const G = SITE.grounds || {};
    const work = (w, sec) => ({ id: w.id, sec, w, ground: w.ground || '#d0d6da', ch: Math.min(N, chOf(w)), name: t(w.title), year: t(w.year), fill: workLane });
    lanes = [
      { id: 'top', sec: 'top', ground: G.top, ch: 1, name: t(SITE.name), year: '', fill: homeLane },
      ...SITE.works.filter((w) => w.group !== 'other').map((w) => work(w, 'works')),
      ...SITE.works.filter((w) => w.group === 'other').map((w) => work(w, 'works')),
      ...SITE.workshops.map((w) => work(w, 'workshops')),
      { id: 'about', sec: 'about', ground: G.about, ch: 2, name: t(UI.about), year: '', fill: aboutLane },
      { id: 'cv', sec: 'about', ground: G.cv, ch: 2, name: t(UI.cv), year: '', fill: cvLane },
      { id: 'contact', sec: 'contact', ground: G.contact, ch: 1, name: t(UI.contact), year: '', fill: contactLane },
    ];
    world.classList.add('measure');
    lanes.forEach((L, i) => {
      L.i = i; L.items = []; L.end = L.lead = i ? -Math.min(i % 2 ? Rb * 0.72 : Rt * 0.34, cx - clamp(vw * 0.032, 16, 46)) : 0; // 턴 안쪽의 빈 자리까지 당겨서 시작
      L.node = el('section', { class: 'lane', 'aria-label': L.name });
      world.append(L.node);
      L.fill(L);
    });
    world.classList.remove('measure');
    path();
    for (const L of lanes) for (const it of L.items) place(L, it);
    track.style.height = Math.round(toY(sMax) + vh) + 'px';
    drawMapRows();
    labels();
  }

  /* 줄 위에 하나 놓기. a: 줄 시작부터의 거리, y: 줄 가운데서 위(-)·아래(+) */
  function put(L, node, o) {
    const it = Object.assign({ L, node, a: L.end + (o.gap ?? space()), y: -h, w: 100, hh: H }, o);
    if (!o.free) L.end = it.a + it.w;
    node.style.width = it.w + 'px'; node.style.height = it.hh + 'px';
    L.items.push(it); items.push(it);
    return it;
  }
  const space = () => clamp(vw * 0.06, 30, 96);
  const tail = (L) => { L.end = Math.max(L.end + space() * 0.5 - (L.i % 2 ? Rt * 0.34 : Rb * 0.6), 10); };
  const add = (L, node) => { node.classList.add('it'); L.node.append(node); return node; };

  function fontInk(font, text) { // 글자 상자 위에서 글자 바닥까지 (1em 기준)
    pen.font = font.replace('SIZE', '100px');
    const m = pen.measureText(text);
    const A = m.fontBoundingBoxAscent ?? 88, B = m.fontBoundingBoxDescent ?? 22;
    return (lh) => ((lh * 100 - (A + B)) / 2 + A + Math.max(0, m.actualBoundingBoxDescent || 0)) / 100;
  }

  /* 큰 제목: 되도록 한 줄로, 너무 길면 두 줄. 글자 바닥이 선 위에 선다 */
  function bigTitle(L, text, o = {}) {
    const parts = String(text).split(/(?<=\()(?=[^\s)]{6,})/).flatMap((p, i) => (i ? [el('wbr'), p] : [p])); // 줄은 여는 괄호 뒤에서만 끊는다
    const n = add(L, el(o.tag || 'h2', { class: o.cls || 'title', id: o.id }, parts));
    n.style.width = 'auto'; n.style.fontSize = '100px';
    const w100 = n.offsetWidth, limit = o.limit ?? Math.max(vw * 1.15, 480), most = o.most ?? 0.62;
    let size = Math.min(H * most, (limit / w100) * 100), lines = 1, w = (w100 * size) / 100;
    if (size < H * 0.24 && !o.one) {
      n.classList.add('two');
      const room = o.room ?? H; // 위의 작은 글씨와 닿지 않을 높이
      size = Math.min(H * 0.3, ((limit * 1.75) / w100) * 100);
      for (let q = 0; q < 14; q++) {
        const box = Math.min(limit, (w100 * size) / 100 * 0.62);
        n.style.fontSize = size + 'px'; n.style.width = box + 'px';
        lines = Math.max(1, Math.round(n.offsetHeight / (size * 1.02))); w = Math.max(box, n.scrollWidth) + size * 0.04;
        if (lines * size * 1.02 <= room) break;
        size *= 0.94;
      }
    }
    n.style.fontSize = size + 'px';
    const css = getComputedStyle(n), lh = parseFloat(css.lineHeight) / size;
    const font = `${css.fontWeight} SIZE ${css.fontFamily}`;
    const ink = (lines - 1) * lh + fontInk(font, text)(lh);
    return put(L, n, { w: Math.ceil(w) + 2, hh: Math.ceil(lines * lh * size), y: h - ink * size, gap: o.gap ?? 0, a: o.a ?? L.end, title: text, size, lines, font, kind: 'title' });
  }

  function photo(L, im, k, o = {}) {
    const src = t(im.src), sz = SIZES[src] || [3, 2], ar = sz[0] / sz[1];
    const pat = [{ k: 1 }, { k: 0.66 }, { k: 0.74, up: true }, { k: 0.84 }][k % 4];
    let hh = H * (o.k ?? pat.k), w = hh * ar;
    const cap = vw <= 720 ? vw * 1.65 : vw * 0.8;
    if (w > cap) { w = cap; hh = w / ar; }
    const cred = im.credit ? t(im.credit) : '';
    if (cred && hh > H - fs * 1.6) { hh = H - fs * 1.6; w = hh * ar; }
    const img = el('img', { alt: t(im.alt), 'data-src': src, draggable: 'false' });
    const n = add(L, el('figure', { class: 'pic' + (pat.up && !o.k ? ' up' : '') }, [img, cred ? el('figcaption', null, cred) : null]));
    const it = put(L, n, { w: Math.round(w), hh: Math.round(hh), y: pat.up && !o.k ? -h : h - Math.round(hh), kind: 'photo', img, gap: o.gap });
    img.addEventListener('load', () => { it.ready = true; it.bands = bandsOf(img, it.w); });
    return it;
  }

  function columns(L, node, colW) {
    add(L, node);
    colW = Math.min(colW, vw - 2 * parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--pad') || 20) || vw - 40, vw - 36);
    colW = Math.round(colW); node.style.width = colW + 'px'; node.style.columnWidth = colW + 'px'; node.style.columnGap = Math.round(fs * 2.4) + 'px';
    return put(L, node, { w: Math.ceil(Math.max(colW, node.scrollWidth)), kind: 'text' });
  }

  function homeLane(L) {
    const pad = clamp(vw * 0.032, 16, 46);
    L.end = 0;
    const it = bigTitle(L, t(SITE.name), { tag: 'h1', cls: 'name', a: pad, limit: vw - 2 * pad, most: 1.02, one: true });
    const other = lang === 'ko' ? SITE.name.en : SITE.name.ko;
    const arrow = () => el('span', { class: 'arrow', role: 'img', 'aria-label': t(UI.hint) }, '→');
    const intro = add(L, el('p', { class: 'intro' }, vw <= 720
      ? [`${other}`, el('br'), t(SITE.role), el('br'), arrow()]
      : `${other} — ${t(SITE.role)}`));
    intro.style.width = 'auto';
    const top = h - it.size * 0.94 - fs * (vw <= 720 ? 9 : 3);
    put(L, intro, { a: pad, w: intro.offsetWidth + 2, hh: intro.offsetHeight, y: Math.max(-h - (vw <= 720 ? 0 : fs * 1.2), top), free: true, kind: 'small' });
    if (vw > 720) {
      const hint = add(L, el('p', { class: 'intro' }, arrow()));
      hint.style.width = 'auto';
      put(L, hint, { a: vw - pad - hint.offsetWidth, w: hint.offsetWidth + 2, hh: hint.offsetHeight, y: Math.max(-h - fs * 1.2, top), free: true, kind: 'small' });
    }
    L.end = vw;
    bigTitle(L, t(SITE.quote), { tag: 'p', a: vw + space(), limit: Math.max(vw * 1.1, 620), most: 0.3 });
    L.end += space();
  }

  function workLane(L) {
    const w = L.w, kids = [];
    kids.push(el('span', { class: 'y' }, [t(w.year), w.group === 'other' ? ` · ${t(UI.outside)}` : w.collab ? ` · ${t(UI.collab)}` : L.sec === 'workshops' ? ` · ${t(UI.workshops)}` : '']));
    const alt = t(w.alt);
    if (alt) kids.push(el('span', { class: 'also' }, alt));
    const line2 = t(w.for) || t(w.place);
    if (line2) kids.push(el('br'), line2);
    const d = durOf(w);
    if (d) kids.push(el('br'), d);
    const m = add(L, el('p', { class: 'meta' }, kids));
    m.style.width = 'max-content'; m.style.maxWidth = Math.min(vw - 40, 620) + 'px';
    const mw = m.offsetWidth + 2, mh = m.offsetHeight;
    bigTitle(L, t(w.title), { room: H - mh - fs * 0.5 });
    put(L, m, { a: L.lead, w: mw, hh: mh, y: -h, free: true, kind: 'small' });
    L.end = Math.max(L.end, L.lead + mw);

    const imgs = (w.images || []).filter((im) => !im.under), under = (w.images || []).filter((im) => im.under);
    if (w.live && Systems && Systems[w.live]) live(L, w.live);
    const cuts = [].concat(w.excerpt || []);
    for (const ex of cuts) if (ex.video) video(L, ex); else if (ex.youtube) tube(L, ex);
    let k = 0;
    if (imgs.length) photo(L, imgs.shift(), k++);
    for (const ex of cuts) if (ex.audio) audio(L, ex);

    const body = t(w.body) || [], q = t(w.quote);
    if (body.length || q || w.facts || w.links) {
      const n = el('div', { class: 'text' }, [
        q ? el('blockquote', null, q) : null,
        ...[].concat(body).map((p) => rich(el('p'), p)),
        w.facts ? el('dl', null, w.facts.map((f) => el('div', null, [el('dt', null, t(f.k)), el('dd', null, [].concat(t(f.v)).map((v) => el('span', null, v)))]))) : null,
        w.links ? el('p', { class: 'links' }, w.links.map((l) => el('a', { href: t(l.url), target: '_blank', rel: 'noopener' }, t(l.label)))) : null,
        ...under.map((im) => {
          const src = t(im.src), sz = SIZES[src] || [3, 2];
          return el('a', { class: 'under', href: src, target: '_blank', rel: 'noopener', draggable: 'false' }, [el('img', { alt: t(im.alt), 'data-src': src, draggable: 'false', style: `aspect-ratio:${sz[0]}/${sz[1]}` })]);
        }),
      ]);
      columns(L, n, lang === 'ko' ? fs * 21 : fs * 23).pics = $$('.under img', n);
    }
    for (const im of imgs) photo(L, im, k++);
    tail(L);
  }

  function aboutLane(L) {
    bigTitle(L, t(UI.about));
    photo(L, { src: 'images/portrait.jpg', alt: { ko: '김수진', en: 'Sujin Kim' } }, 0);
    columns(L, el('div', { class: 'text' }, [...t(SITE.bio).map((p) => rich(el('p'), p)), el('p', null, t(SITE.tools))]), lang === 'ko' ? fs * 21 : fs * 23);
    tail(L);
  }

  function cvLane(L) {
    bigTitle(L, t(UI.cv));
    columns(L, el('div', { class: 'text cv' }, SITE.cv.flatMap((b) => [
      el('h3', null, t(b.head)),
      el('ul', null, b.items.map((it) => el('li', null, [el('span', { class: 'y' }, it.y), el('span', null, [it[lang] || it.ko, it.tag ? el('em', null, t(SITE.tags[it.tag])) : null])]))),
    ])), fs * 22);
    tail(L);
  }

  function contactLane(L) {
    bigTitle(L, t(UI.contact));
    const c = SITE.contact || {}, links = [];
    if (c.email) links.push(el('a', { href: 'mailto:' + c.email }, c.email));
    if (c.instagram) links.push(el('a', { href: c.instagram, target: '_blank', rel: 'noopener' }, 'Instagram @' + c.instagram.replace(/\/+$/, '').split('/').pop()));
    const n = add(L, el('div', { class: 'reach' }, links));
    n.style.width = 'max-content';
    const size = Math.min(H * 0.17, ((vw <= 720 ? vw * 1.5 : vw * 0.8) / n.offsetWidth) * 100);
    for (const a of links) a.style.fontSize = size + 'px';
    const w = n.offsetWidth + 4, hh = n.offsetHeight;
    put(L, n, { w, hh, y: h - hh, kind: 'text' });
    const col = add(L, el('div', { class: 'colophon' }, [...t(UI.colophon).map((p) => el('p', null, p)), el('p', null, '© 2026 김수진 Sujin Kim')]));
    col.style.width = Math.round(Math.min(fs * 25, vw - 40)) + 'px';
    put(L, col, { w: col.offsetWidth, hh: col.offsetHeight, y: h - col.offsetHeight, kind: 'text' });
  }

  /* 움직이는 그림 (사진 없는 작품): 밭 위에 바로 잉크로 */
  function live(L, name) {
    const size = Math.min(H * 1.02, vw * 1.1), cv = el('canvas');
    const n = add(L, el('div', { class: 'live', 'aria-hidden': 'true' }, cv));
    const it = put(L, n, { w: Math.round(size), hh: Math.round(size), y: h - size + 4, kind: 'live', cv, name });
    const px = Math.round(clamp(size * (COARSE ? 0.8 : 1), 300, 560));
    cv.width = cv.height = px;
    it.cxt = cv.getContext('2d'); it.im = it.cxt.createImageData(px, px); it.px = px;
    cv.addEventListener('pointermove', (e) => { if (it.sys && it.sys.touch) it.sys.touch((e.offsetX / cv.clientWidth) * px, (e.offsetY / cv.clientHeight) * px); });
    cv.addEventListener('click', (e) => { if (it.sys && it.sys.poke) it.sys.poke((e.offsetX / cv.clientWidth) * px, (e.offsetY / cv.clientHeight) * px); });
  }
  function runLive(it) {
    if (!it.sys) { it.sys = Systems[it.name](); it.sys.init(it.px, it.px); it.t = 0; }
    if (REDUCE && it.t > 240) return;
    it.sys.tick(); it.t++;
    if (it.t % 2) return;
    it.sys.measure();
    const l = it.sys.lvl, d = it.im.data, p = it.px, c = p / 2;
    for (let y = 0, i = 0; y < p; y++) for (let x = 0; x < p; x++, i++) {
      const r = Math.max(Math.abs(x - c), Math.abs(y - c)) / c, edge = r > 0.8 ? (1 - r) * 5 : 1;
      const v = l[i], j = i * 4;
      d[j] = 21; d[j + 1] = 23; d[j + 2] = 28; d[j + 3] = 255 * edge * (v < 0 ? 0 : v > 1 ? 1 : Math.sqrt(v) * 0.96);
    }
    it.cxt.putImageData(it.im, 0, 0);
    if (it.t % 40 === 0) { it.bands = bandsOf(it.cv, it.w, true); lay(it); }
  }

  // 영상 자리: v 는 <video> 거나, 같은 말을 알아듣는 유튜브 플레이어(tube)
  function reel(L, ex, v, screen, cls = '') {
    const b = el('button', { type: 'button', class: 'play' }, t(UI.sound_on));
    const n = add(L, el('figure', { class: 'pic' + cls }, [...screen, b, el('figcaption', null, t(ex.note))]));
    let hh = H - fs * 1.6, w = (hh * 16) / 9; const cap = vw <= 720 ? vw * 1.65 : vw * 0.8;
    if (w > cap) { w = cap; hh = (w * 9) / 16; }
    const it = put(L, n, { w: Math.round(w), hh: Math.round(hh), y: h - Math.round(hh), kind: 'video', v });
    b.addEventListener('click', () => { v.muted = !v.muted; if (!v.muted) { hush(v); v.play(); } sync(); });
    const sync = () => { b.textContent = t(v.muted ? UI.sound_on : UI.sound_off); };
    v.addEventListener('volumechange', sync);
    return it;
  }
  function video(L, ex) {
    const v = el('video', { 'data-src': ex.video + '#t=0.1', loop: '', playsinline: '', muted: '', preload: 'metadata' });
    v.muted = true;
    const it = reel(L, ex, v, [v]);
    v.addEventListener('playing', () => { if (!it.bands) setTimeout(() => { it.bands = bandsOf(v, it.w); lay(it); }, 300); });
  }
  // 원본 파일이 없는 영상은 유튜브 플레이어로 from–to 초만 되풀이한다. 틀기 전에는 사진(ex.still)이 보인다
  function tube(L, ex) {
    const still = el('img', { alt: t(ex.alt), 'data-src': ex.still, draggable: 'false' }), slot = el('div', { class: 'slot' });
    const v = new Tube(ex, slot), it = reel(L, ex, v, [still, slot], ' tube');
    it.img = still;
    still.addEventListener('load', () => { it.ready = true; it.bands = bandsOf(still, it.w); });
  }
  let api = null;
  const tubeApi = () => (api ||= new Promise((ok) => {
    window.onYouTubeIframeAPIReady = () => ok(window.YT);
    document.head.append(el('script', { src: 'https://www.youtube.com/iframe_api', async: '' }));
  }));
  class Tube extends EventTarget {
    constructor(ex, slot) { super(); this.tagName = 'VIDEO'; this.ex = ex; this.slot = slot; this.paused = true; this.quiet = true; this.p = null; this.timer = 0; }
    get muted() { return this.quiet; }
    set muted(q) { if (q === this.quiet) return; this.quiet = q; if (this.ok) { if (q) this.p.mute(); else this.p.unMute(); } this.dispatchEvent(new Event('volumechange')); }
    async play() {
      if (!this.paused) return; this.paused = false; this.since = performance.now();
      if (!this.p) {
        const YT = await tubeApi(); if (this.p || !this.slot.isConnected) return;
        const { youtube, from, to } = this.ex, box = el('div'); this.slot.append(box);
        this.p = new YT.Player(box, {
          host: 'https://www.youtube-nocookie.com', videoId: youtube, width: '100%', height: '100%',
          playerVars: { autoplay: 1, mute: 1, start: from, controls: 0, playsinline: 1, rel: 0, disablekb: 1, fs: 0 },
          events: {
            onReady: () => { this.ok = true; if (!this.quiet) this.p.unMute(); if (this.paused) this.p.pauseVideo(); },
            onStateChange: (e) => { if (e.data === 0) { this.p.seekTo(from, true); this.p.playVideo(); } },
          },
        });
        clearInterval(this.timer);
        this.timer = setInterval(() => {
          if (!this.slot.isConnected) { clearInterval(this.timer); return; }
          if (!this.ok || this.paused) return;
          const st = this.p.getPlayerState(); // 화면 밖에 있다 돌아오면 첫 재생 명령을 놓치기도 한다. 처음 몇 초만 다시 시킨다 (그 뒤에 멈춘 건 보는 사람이 멈춘 것)
          if (st !== 1 && st !== 3 && performance.now() - this.since < 6000) this.p.playVideo();
          if (st === 1) this.slot.classList.add('on');
          const s = this.p.getCurrentTime();
          if (s >= to || s < from - 2) this.p.seekTo(from, true);
          else this.p.setVolume(100 * clamp(Math.min((s - from) / 1, (to - s) / 1.5), 0, 1));
        }, 150);
      } else if (this.ok) this.p.playVideo();
    }
    pause() { if (this.paused) return; this.paused = true; this.slot.classList.remove('on'); if (this.ok) this.p.pauseVideo(); }
  }

  function audio(L, ex) {
    const a = el('audio', { src: ex.audio, preload: 'none' });
    const lab = el('span', null, `${t(UI.play)} ${t(ex.note)}`), bar = el('i');
    const b = el('button', { type: 'button' }, [lab, el('span', { class: 'prog' }, bar)]);
    const n = add(L, el('div', { class: 'audio' }, [a, b]));
    const w = Math.min(270, vw - 40);
    n.style.width = w + 'px';
    put(L, n, { w, hh: n.offsetHeight, y: h - n.offsetHeight, kind: 'audio', v: a, gap: space() * 0.5 });
    const sync = () => { lab.textContent = `${t(a.paused ? UI.play : UI.pause)} ${t(ex.note)}`; };
    b.addEventListener('click', () => { if (a.paused) { hush(a); a.play(); } else a.pause(); });
    a.addEventListener('play', sync); a.addEventListener('pause', sync);
    a.addEventListener('timeupdate', () => { bar.style.transform = `scaleX(${a.duration ? a.currentTime / a.duration : 0})`; });
  }
  // 하나가 소리를 내면 나머지는 조용히
  const media = () => items.filter((it) => it.v).map((it) => it.v);
  function hush(except) {
    for (const m of media()) if (m !== except) { if (m.tagName === 'AUDIO') m.pause(); else m.muted = true; }
    if (except && Sound.on) toggleSound();
  }

  /* ── 줄의 모양: 곧은 줄 + 반원 ─────────────────────────────── */
  function path() {
    let x = 0, y = 0, s = 0;
    lanes.forEach((L, i) => {
      L.dir = i % 2 ? -1 : 1; L.x = x; L.y = y; L.s0 = s; L.len = Math.max(L.end, 10);
      s += L.len; x += L.dir * L.len; L.xe = x; L.s1 = s;
      L.R = i % 2 ? Rt : Rb;
      if (i < lanes.length - 1) { L.arc = PI * L.R; s += L.arc; y += 2 * L.R; } else L.arc = 0;
      L.cells = Math.ceil(L.len / CELL) + 1;
      L.amp = new Float32Array(L.cells * N);
      for (const it of L.items) lay(it);
    });
    total = s;
    const last = lanes[lanes.length - 1];
    sMin = cx; sMax = last.s0 + Math.max(0, last.len - (cx - clamp(vw * 0.032, 16, 46)));
    let x0 = 1e9, x1 = -1e9;
    for (const L of lanes) { x0 = Math.min(x0, L.x, L.xe); x1 = Math.max(x1, L.x, L.xe); }
    bounds = { x0, x1, y0: -Rt, y1: last.y + (lanes.length % 2 ? Rb : Rt) };
  }
  function laneAt(s) { let i = 0; while (i < lanes.length - 1 && s >= lanes[i + 1].s0) i++; return i; }
  const P = { x: 0, y: 0, h: 0, u: -1 };
  function at(s, o = P) {
    const L = lanes[laneAt(s)];
    if (s <= L.s1 || !L.arc) { o.x = L.x + L.dir * (s - L.s0); o.y = L.y; o.h = L.dir > 0 ? 0 : PI; o.u = -1; } else {
      const u = (s - L.s1) / L.R;
      o.x = L.xe + L.dir * L.R * Math.sin(u); o.y = L.y + L.R - L.R * Math.cos(u); o.h = L.dir > 0 ? u : PI - u; o.u = u / PI;
    }
    o.L = L; return o;
  }
  function place(L, it) {
    it.node.style.transform = L.dir > 0 ? `translate(${L.x + it.a}px,${L.y + it.y}px)` : `translate(${L.x - it.a}px,${L.y - it.y}px) rotate(180deg)`;
    it.wx = L.x + L.dir * (it.a + it.w / 2); it.wy = L.y + L.dir * (it.y + it.hh / 2);
    it.r = Math.hypot(it.w, it.hh) / 2;
  }

  /* ── 읽기: 그림의 밝기를 여덟 칸으로 ─────────────────────────── */
  function bandsOf(src, w, alpha) {
    const cw = Math.max(2, Math.ceil(w / CELL)), ch = 32, c = document.createElement('canvas');
    c.width = cw; c.height = ch;
    const x = c.getContext('2d', { willReadFrequently: true });
    try { x.drawImage(src, 0, 0, cw, ch); return toBands(x.getImageData(0, 0, cw, ch).data, cw, ch, alpha); } catch (e) { return null; } // file:// 로 열면 못 읽는다
  }
  function textBands(it) {
    const cw = Math.max(2, Math.ceil(it.w / CELL)), ch = 32, k = cw / it.w;
    const c = document.createElement('canvas'); c.width = cw; c.height = ch;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.setTransform(k, 0, 0, ch / H, 0, 0);
    x.font = it.font.replace('SIZE', it.size + 'px');
    x.textBaseline = 'alphabetic';
    x.fillText(it.title, 0, H - it.size * 0.1, it.w);
    return toBands(x.getImageData(0, 0, cw, ch).data, cw, ch, true);
  }
  function toBands(d, cw, ch, alpha) {
    const out = new Float32Array(cw * N), all = [];
    for (let k = 0; k < N; k++) for (let i = 0; i < cw; i++) {
      let v = 0;
      for (let r = 0; r < 4; r++) { const j = (((N - 1 - k) * 4 + r) * cw + i) * 4; v += alpha ? d[j + 3] / 255 : (0.2126 * d[j] + 0.7152 * d[j + 1] + 0.0722 * d[j + 2]) / 255; }
      out[i * N + k] = v / 4; all.push(v / 4);
    }
    all.sort((a, b) => a - b); // 어두운 사진도 읽히게 그 사진 안에서 벌린다
    const lo = all[(all.length * 0.08) | 0], hi = Math.max(lo + 0.06, all[(all.length * 0.96) | 0]);
    for (let i = 0; i < out.length; i++) out[i] = clamp((out[i] - lo) / (hi - lo), 0, 1);
    return out;
  }
  // 읽은 값을 줄 위에 적는다
  function lay(it) {
    const L = it.L; if (!L.amp) return;
    if (it.kind === 'title' && !it.bands) it.bands = textBands(it);
    const i0 = Math.round(it.a / CELL), n = Math.floor(it.w / CELL);
    if (it.kind === 'small' || it.kind === 'audio') return;
    for (let i = 0; i < n; i++) {
      const c = i0 + i; if (c < 0 || c >= L.cells) continue;
      const e = Math.min(1, (i + 1) / 4, (n - i) / 4, c / 6, (L.cells - 1 - c) / 6); // 글자나 턴 끝에서 뚝 끊기지 않게
      for (let k = 0; k < N; k++) {
        const v = it.bands ? it.bands[Math.min(i, it.bands.length / N - 1) * N + k] : it.kind === 'text' ? 0.05 + 0.12 * hash(c * 7 + k * 131 + L.i * 977) : 0.3 * hash((c >> 2) + k * 131 + L.i * 977);
        L.amp[c * N + k] = v * e;
      }
    }
  }
  const hash = (n) => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };

  /* ── 그리기 ──────────────────────────────────────────────── */
  let S = 0, vel = 0, energy = 0, phase = new Float32Array(N), bands = new Float32Array(N);
  let flight = null, m = 0, calm = 0, last = 0; // m: 전체 보기 0..1
  const plucks = [];
  const WAVE = Array.from({ length: N }, (_, k) => (2 * PI) / (250 / Math.pow(k + 1, 0.86)));

  function mapView() {
    const W = bounds.x1 - bounds.x0 + 2 * Rt, HH = bounds.y1 - bounds.y0;
    const sc = (vh - BAR - 6) / HH;
    const mw = W * sc, right = vw - (vw <= 720 ? 12 : vw * 0.06);
    return { cx: Math.max(vw * 0.5, right - mw / 2), cy: BAR + (vh - BAR - 6) / 2, px: (bounds.x0 + bounds.x1) / 2, py: (bounds.y0 + bounds.y1) / 2, th: 0, sc };
  }
  const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  function between(a, b, k) { // 두 시점 사이. 보이는 너비에 맞춰 옮겨서 흔들리지 않게
    const sc = Math.exp(mix(Math.log(a.sc), Math.log(b.sc), k));
    const w = Math.abs(1 / b.sc - 1 / a.sc) < 1e-6 ? k : (1 / sc - 1 / a.sc) / (1 / b.sc - 1 / a.sc);
    return { cx: mix(a.cx, b.cx, k), cy: mix(a.cy, b.cy, k), px: mix(a.px, b.px, w), py: mix(a.py, b.py, w), th: mix(a.th, b.th, k), sc };
  }
  function camView(s) {
    const p = at(s, {});
    let th = p.h; if (REDUCE && p.u >= 0) th = p.L.dir > 0 ? (p.u < 0.5 ? 0 : PI) : (p.u < 0.5 ? PI : 0);
    return { cx, cy, px: p.x, py: p.y, th, sc: 1 };
  }

  function setView(c, v) {
    const C = Math.cos(-v.th) * v.sc, Q = Math.sin(-v.th) * v.sc;
    c.setTransform(dpr * C, dpr * Q, -dpr * Q, dpr * C, dpr * (v.cx - (C * v.px - Q * v.py)), dpr * (v.cy - (Q * v.px + C * v.py)));
  }

  function drawGround(v) {
    setView(gx, v);
    const R = (Math.hypot(vw, stage.clientHeight) + 40) / v.sc;
    lanes.forEach((L, i) => {
      const y0 = i ? L.y - lanes[i - 1].R : -1e6, y1 = i < lanes.length - 1 ? L.y + L.R : 1e6;
      if (y1 < v.py - R || y0 > v.py + R) return;
      gx.fillStyle = L.ground;
      const a = Math.max(y0, v.py - R), b = Math.min(y1, v.py + R);
      gx.fillRect(v.px - R, a, 2 * R, b - a + 0.8 / v.sc);
    });
  }

  const slot = (n, k) => (Math.floor((k * n) / N) - (n - 1) / 2) * gap;
  function strands(v, near) {
    setView(fx, v);
    const R = Math.hypot(vw, stage.clientHeight) / 2 / v.sc + 140;
    const far = v.sc < 0.5, step = far ? Math.min(60, 5 / v.sc) : 4;
    const ranges = [];
    for (const L of lanes) {
      if (Math.abs(L.y - v.py) < R + D) {
        const a = (v.px - L.x) * L.dir;
        const lo = Math.max(0, a - R), hi = Math.min(L.len, a + R);
        if (hi > lo) ranges.push([L, 0, lo, hi]);
      }
      if (L.arc && Math.abs(L.y + L.R - v.py) < R + L.R + D && Math.abs(L.xe - v.px) < R + L.R + D) ranges.push([L, 1, 0, L.arc]);
    }
    fx.lineJoin = 'round'; fx.strokeStyle = INK;
    for (let k = 0; k < N; k++) {
      fx.lineWidth = (far ? 0.7 : 1.35) / v.sc;
      fx.beginPath();
      let prev = -1;
      for (const [L, arc, lo, hi] of ranges) {
        const next = lanes[L.i + 1], base = L.s0 + (arc ? L.len : 0), o0 = slot(L.ch, k), o1 = next ? slot(next.ch, k) : o0;
        const start = base + lo;
        for (let q = lo; ; q += step) {
          const e = Math.min(q, hi), s = base + e;
          let off = o0, x, y, nx, ny, amp = 0;
          if (arc) {
            const u = e / L.R; off = mix(o0, o1, smooth(0.1, 0.9, u / PI));
            const hd = L.dir > 0 ? u : PI - u;
            x = L.xe + L.dir * L.R * Math.sin(u); y = L.y + L.R - L.R * Math.cos(u); nx = -Math.sin(hd); ny = Math.cos(hd);
          } else {
            x = L.x + L.dir * e; y = L.y; nx = 0; ny = L.dir;
            if (!far) {
              const f = e / CELL, i = f | 0, w = f - i, A = L.amp;
              amp = i + 1 < L.cells ? A[i * N + k] * (1 - w) + A[(i + 1) * N + k] * w : 0;
            }
          }
          let disp = 0;
          if (!far) {
            const plough = smooth(S + 26, S - 60, s);
            if (plough > 0 && amp > 0.004) {
              const b = near && Math.abs(s - S) < 500 ? 1 + 1.1 * energy * Math.exp(-((s - S) * (s - S)) / 26000) : 1;
              disp = amp * plough * b * gap * 1.75 * Math.sin(s * WAVE[k] + (near ? phase[k] * Math.exp(-Math.max(0, S - s) / 700) : 0));
            }
            for (const p of plucks) {
              const ds = s - p.s; if (Math.abs(ds) < 420) disp += p.a * Math.exp(-(ds * ds) / 24000) * Math.exp(-p.age * 3) * Math.sin(p.age * (26 + k * 7) + k) * (p.k === k ? 1 : 0.4);
            }
          }
          const r = D + off + disp;
          if (Math.abs(prev - start) < 1.5 || q > lo) fx.lineTo(x + nx * r, y + ny * r); else fx.moveTo(x + nx * r, y + ny * r);
          prev = -1;
          if (e >= hi) { prev = s; break; }
        }
      }
      fx.stroke();
    }
  }

  // 멀리서 볼 때: 사진과 제목만 canvas에
  function sketch(v, alpha) {
    if (alpha <= 0.01) return;
    setView(fx, v);
    const R = Math.hypot(vw, vh) / 2 / v.sc;
    for (const it of items) {
      if (Math.abs(it.wx - v.px) > R + it.r + Math.abs(v.cx - vw / 2) / v.sc || Math.abs(it.wy - v.py) > R + it.r) continue;
      fx.save();
      fx.globalAlpha = alpha;
      fx.translate(it.L.x + it.L.dir * it.a, it.L.y + it.L.dir * it.y);
      if (it.L.dir < 0) fx.rotate(PI);
      if (it.kind === 'photo') {
        if (it.ready) fx.drawImage(it.img, 0, 0, it.w, it.hh); else { fx.fillStyle = 'rgba(21,23,28,.2)'; fx.fillRect(0, 0, it.w, it.hh); }
      } else if (it.kind === 'video') { if (it.img ? it.ready : it.v.readyState >= 2) fx.drawImage(it.img || it.v, 0, 0, it.w, it.hh); else { fx.fillStyle = 'rgba(21,23,28,.75)'; fx.fillRect(0, 0, it.w, it.hh); } } else if (it.kind === 'live') fx.drawImage(it.cv, 0, 0, it.w, it.hh);
      else if (it.kind === 'title' && it.lines === 1) { fx.fillStyle = INK; fx.font = it.font.replace('SIZE', it.size + 'px'); fx.fillText(it.title, 0, it.hh * 0.86, it.w); } else if (it.kind === 'text') {
        fx.fillStyle = 'rgba(21,23,28,.3)'; for (let y = 0; y < it.hh - 20; y += 62) fx.fillRect(0, y, it.w, 16);
      }
      fx.restore();
    }
  }

  // 바늘: 지금 읽는 자리
  function needle() {
    const p = at(S, {}), L = p.L;
    setView(fx, camView(S));
    fx.save(); fx.translate(p.x, p.y); fx.rotate(p.h);
    fx.strokeStyle = INK; fx.lineWidth = 2.5; fx.beginPath(); fx.moveTo(0, D - g - 11); fx.lineTo(0, D + g + 11); fx.stroke();
    if (p.u < 0) {
      const a = S - L.s0, it = L.items.find((q) => (q.kind === 'photo' || q.kind === 'video') && a >= q.a && a <= q.a + q.w);
      if (it) { fx.strokeStyle = L.ground; fx.lineWidth = 2; fx.beginPath(); fx.moveTo(0, it.y); fx.lineTo(0, it.y + it.hh); fx.stroke(); }
    }
    fx.restore();
  }

  /* ── 매 프레임 ───────────────────────────────────────────── */
  // 스크롤 ↔ 줄 위의 자리. 턴은 내용이 없으니 TURN배 빨리 지나간다
  const TURN = 1.8;
  function sy(s) { let y = 0; for (const L of lanes) { if (s <= L.s0) break; y += (Math.min(s, L.s1) - L.s0) / ratio; if (s > L.s1) y += Math.min(s - L.s1, L.arc) / ratio / TURN; } return y; }
  function sOf(y) { for (const L of lanes) { const a = L.len / ratio, b = L.arc / ratio / TURN; if (y <= a) return L.s0 + y * ratio; y -= a; if (y <= b) return L.s1 + y * ratio * TURN; y -= b; } return total; }
  const toY = (s) => sy(clamp(s, sMin, sMax)) - sy(sMin);
  const toS = () => clamp(sOf(sy(sMin) + scrollY), sMin, sMax);
  function frame(now) {
    requestAnimationFrame(frame);
    if (!lanes.length) return;
    const real = Math.min(0.4, (now - last) / 1000 || 0.016), dt = Math.min(0.05, real); last = now;
    const goal = toS(), was = S;
    let v;
    if (flight) {
      flight.k = Math.min(1, flight.k + real / flight.sec);
      v = flight.view(ease(flight.k));
      if (flight.k >= 1) { const f = flight; flight = null; f.done && f.done(); }
      S = goal;
    } else {
      S = REDUCE ? goal : S + (goal - S) * (1 - Math.exp(-dt * (COARSE ? 22 : 11)));
      if (Math.abs(goal - S) < 0.2) S = goal;
      v = m ? mapView() : camView(S);
    }
    vel = flight ? 0 : (S - was) / dt;
    const target = Math.min(1, Math.abs(vel) / 700);
    energy += (Math.max(target, Sound.on ? 0.3 : 0, playing() ? 0.8 : 0) - energy) * (1 - Math.exp(-dt * (target > energy ? 9 : 1.6)));
    if (!REDUCE) for (let k = 0; k < N; k++) phase[k] += dt * (5 + k * 2.6) * energy;
    for (let i = plucks.length - 1; i >= 0; i--) if ((plucks[i].age += dt) > 1.8) plucks.splice(i, 1);

    fx.setTransform(1, 0, 0, 1, 0, 0); fx.clearRect(0, 0, fcv.width, fcv.height);
    drawGround(v);
    const away = smooth(0.96, 0.6, v.sc);
    calm += ((vw <= 720 && m && !flight ? 1 : 0) - calm) * (1 - Math.exp(-dt * 9)); // 좁은 화면의 전체 보기: 글자가 읽히게 그림을 거두고 줄만 옅게
    sketch(v, away * (1 - calm));
    fx.globalAlpha = 1 - calm * 0.8;
    strands(v, away === 0);
    fx.globalAlpha = 1;
    if (away === 0) needle();
    world.style.opacity = 1 - away;
    world.style.visibility = away === 1 ? 'hidden' : '';
    if (away < 1) {
      world.style.transform = `translate(${v.cx}px,${v.cy}px) scale(${v.sc}) rotate(${-v.th}rad) translate(${-v.px}px,${-v.py}px)`;
      cull(v);
    }
    read(dt);
    where();
  }

  function cull(v) {
    const R = Math.hypot(vw, vh) / 2 / v.sc;
    for (const it of items) {
      const d = Math.hypot(it.wx - v.px, it.wy - v.py) - it.r, on = d < R + 60;
      if (d < R + 2600) fetchIt(it);
      if (on !== it.on) { it.on = on; it.node.classList.toggle('on', on); if (it.kind === 'video' && !on) { it.v.pause(); it.v.muted = true; } if (it.kind === 'audio' && !on && Math.abs(it.L.i - laneAt(S)) > 1) it.v.pause(); }
      if (on && it.kind === 'live') runLive(it);
      if (on && it.kind === 'video' && it.v.paused && !REDUCE && d < R * 0.5) it.v.play().catch(() => {});
    }
  }
  function fetchIt(it) {
    if (it.got) return; it.got = true;
    for (const p of it.pics || []) p.src = p.dataset.src;
    const n = it.img || (it.kind === 'video' ? it.v : null);
    if (n) { n.addEventListener('load', () => lay(it), { once: true }); n.src = n.dataset.src; }
  }
  const playing = () => items.some((it) => (it.kind === 'audio' && !it.v.paused) || (it.kind === 'video' && !it.v.paused && !it.v.muted));

  let shown = -1;
  function where() { // 지금 줄에 맞춰 위쪽 띠와 주소를 고친다
    const p = at(S), i = p.u > 0.5 ? p.L.i + 1 : p.L.i;
    if (i === shown) return;
    shown = i; const L = lanes[i];
    document.body.classList.toggle('athome', i === 0 && !m);
    for (const a of $$('.secs a')) a.toggleAttribute('aria-current', a.dataset.sec === L.sec);
    for (const b of $$('button', mapEl)) b.toggleAttribute('aria-current', +b.dataset.i === i);
    $('meta[name=theme-color]').content = L.ground;
    document.documentElement.style.background = L.ground;
    clearTimeout(where.t);
    where.t = setTimeout(() => { const u = new URL(location.href); u.hash = i ? L.id : ''; try { history.replaceState(null, '', i ? u : u.pathname + u.search); } catch (e) { /* 무시 */ } }, 500);
  }

  /* ── 소리: 바늘 밑의 여덟 값 → 187 Hz 위 배음 여덟 개 ────────────
     187 Hz(F#3): 작품 열한 곡의 음원에서 가장 자주·가장 두텁게 울린 음 (2026.12.30 분석. 외주 둘과 작업 중인 점균은 뺌).
     낮게 듣고 싶으면 BASE 를 93.5(한 옥타브 아래)나 46.75 로 */
  const BASE = 187;
  const Sound = { on: false, ac: null };
  function toggleSound() {
    if (!Sound.ac) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      const ac = (Sound.ac = new AC()), out = (Sound.out = ac.createGain()), lp = ac.createBiquadFilter(), cp = ac.createDynamicsCompressor();
      out.gain.value = 0; lp.type = 'lowpass'; lp.frequency.value = 2400;
      out.connect(lp); lp.connect(cp); cp.connect(ac.destination);
      Sound.o = Array.from({ length: N }, (_, k) => {
        const g0 = ac.createGain(), pan = ac.createStereoPanner ? ac.createStereoPanner() : ac.createGain(); g0.gain.value = 0;
        if (pan.pan) pan.pan.value = (k % 2 ? 1 : -1) * 0.12 * k * 0.9;
        const os = [-0.13, 0.17].map((d) => { const o = ac.createOscillator(); o.frequency.value = (BASE + d) * (k + 1); o.connect(g0); o.start(); return o; });
        g0.connect(pan); pan.connect(out); return { g: g0, os, d: [-0.13, 0.17] };
      });
    }
    Sound.on = !Sound.on;
    if (Sound.on) { Sound.ac.resume(); for (const x of media()) { if (x.tagName === 'AUDIO') x.pause(); else x.muted = true; } }
    Sound.out.gain.setTargetAtTime(Sound.on ? 0.55 : 0, Sound.ac.currentTime, Sound.on ? 0.25 : 0.08);
    labels();
  }
  let rest = 0;
  function read(dt) {
    const p = at(S), L = p.L, a = clamp(Math.round((S - L.s0) / CELL), 0, L.cells - 1);
    for (let k = 0; k < N; k++) {
      const v = p.u >= 0 ? 0.12 * Math.exp(-k * 0.5) : L.amp[a * N + k];
      bands[k] += (v - bands[k]) * (1 - Math.exp(-dt * 14));
    }
    if (!Sound.on) return;
    rest = Math.abs(vel) > 20 ? 0 : rest + dt;
    const lull = mix(1, 0.35, smooth(1.5, 9, rest)), bend = p.u >= 0 ? 1 - 0.11 * Math.sin(p.u * PI) : 1, tt = Sound.ac.currentTime;
    Sound.o.forEach((o, k) => {
      o.g.gain.setTargetAtTime((bands[k] * bands[k] * 0.26 * lull) / (k + 1), tt, 0.05);
      o.os.forEach((x, j) => x.frequency.setTargetAtTime((BASE + o.d[j]) * (k + 1) * bend, tt, 0.06));
    });
  }
  function pluck(s, k) {
    plucks.push({ s, k, a: gap * 2.6, age: 0 }); if (plucks.length > 7) plucks.shift();
    if (!Sound.on) return;
    const ac = Sound.ac, o = ac.createOscillator(), e = ac.createGain();
    o.type = 'triangle'; o.frequency.value = BASE * (k + 1); e.gain.value = 0;
    e.gain.setTargetAtTime(0.11 / (1 + k * 0.25), ac.currentTime, 0.004); e.gain.setTargetAtTime(0, ac.currentTime + 0.03, 0.28);
    o.connect(e); e.connect(Sound.out); o.start(); o.stop(ac.currentTime + 1.8);
  }
  // 마우스로 선을 튕기기
  let py = null;
  addEventListener('pointermove', (e) => {
    if (m || flight || !lanes.length) { py = null; return; }
    const p = at(S); if (p.u >= 0) { py = null; return; }
    const y = e.clientY - cy - D, L = p.L;
    if (py != null && Math.abs(y) < g + 30) for (let q = 0; q < L.ch; q++) {
      const o = (q - (L.ch - 1) / 2) * gap; if ((py - o) * (y - o) < 0) { pluck(S + e.clientX - cx, Math.min(N - 1, L.ch === 1 ? 0 : L.ch - 1 - q)); break; }
    }
    py = y;
  }, { passive: true });

  /* ── 전체 보기 ────────────────────────────────────────────── */
  function drawMapRows() {
    const v = mapView();
    mapEl.replaceChildren(...lanes.map((L, i) => {
      const y0 = i ? L.y - lanes[i - 1].R : bounds.y0, y1 = i < lanes.length - 1 ? L.y + L.R : bounds.y1;
      const b = el('button', { type: 'button', 'data-i': i }, [el('span', null, L.name), el('span', null, L.year)]);
      b.style.top = v.cy + (y0 - v.py) * v.sc + 'px'; b.style.height = (y1 - y0) * v.sc + 'px';
      b.addEventListener('click', () => go(L.s0 + (i ? landing(L) : sMin)));
      return b;
    }));
    mapEl.style.setProperty('--mfs', clamp((2 * (Rb + Rt) / 2) * v.sc * 0.5, 11, 22) + 'px');
  }
  // 줄에 내려앉는 자리: 제목이 화면 왼쪽부터 보이게
  const landing = (L) => clamp(L.lead + cx - clamp(vw * 0.032, 16, 46), 3, L.len);

  function setMap(on, then) {
    if (!lanes.length) return;
    if (on === !!m && !then) return;
    const cam = camView(S), far = mapView();
    m = on ? 1 : 0; shown = -1;
    if (on) { mapEl.hidden = false; for (const it of items) if (it.kind === 'photo') fetchIt(it); }
    mapEl.classList.remove('on');
    flight = { k: 0, sec: REDUCE ? 0.001 : 0.8, view: on ? (k) => between(cam, far, k) : (k) => between(far, camView(toS()), k), done: () => { if (on) mapEl.classList.add('on'); else mapEl.hidden = true; } };
    labels();
  }
  function go(s) {
    const from = S, s1 = clamp(s, sMin, sMax);
    scrollTo(0, toY(s1));
    if (m) { S = s1; setMap(false, true); return; }
    const a = camView(from), b = camView(s1), dist = Math.hypot(a.px - b.px, a.py - b.py);
    if (dist < 4 || REDUCE) { S = s1; return; }
    const low = clamp((vh * 0.8) / dist, 0.1, 0.8), midV = { cx, cy, px: 0, py: 0, th: 0, sc: low };
    flight = { k: 0, sec: clamp(0.6 + dist / 9000, 0.7, 1.5), view: (k) => ({ cx, cy, px: mix(a.px, b.px, k), py: mix(a.py, b.py, k), th: mix(a.th, b.th, k), sc: Math.exp(Math.log(midV.sc) * Math.sin(PI * k)) }) };
  }
  function goId(id) {
    if (!lanes.length) return false;
    const L = id === 'top' || !id ? lanes[0] : lanes.find((q) => q.id === id) || lanes.find((q) => q.sec === id);
    if (L) go(L.i ? L.s0 + landing(L) : sMin);
    return !!L;
  }

  /* ── 버튼과 키 ────────────────────────────────────────────── */
  function labels() {
    document.documentElement.lang = lang; document.title = t(UI.title);
    for (const n of $$('[data-i18n]')) n.textContent = t(UI[n.dataset.i18n]);
    $('.who').textContent = t(SITE.name);
    const mb = $('#mapbtn'); mb.textContent = t(m ? UI.close : UI.map); mb.setAttribute('aria-expanded', String(!!m));
    const sb = $('#sound'); sb.textContent = t(Sound.on ? UI.sound_off : UI.sound_on); sb.setAttribute('aria-pressed', String(Sound.on));
    const lb = $('#lang'); lb.textContent = t(UI.other); lb.lang = lang === 'ko' ? 'en' : 'ko';
    mapEl.setAttribute('aria-label', t(UI.map));
  }
  $('#mapbtn').addEventListener('click', () => setMap(!m));
  $('#sound').addEventListener('click', toggleSound);
  $('#lang').addEventListener('click', () => {
    lang = lang === 'ko' ? 'en' : 'ko';
    try { localStorage.setItem('lang', lang); } catch (e) { /* 무시 */ }
    const u = new URL(location.href);
    if (u.searchParams.has('lang')) { u.searchParams.set('lang', lang); history.replaceState(null, '', u); }
    rebuild();
  });
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    if (goId(a.getAttribute('href').slice(1))) e.preventDefault();
  });
  addEventListener('hashchange', () => { if (lanes.length) goId(decodeURIComponent(location.hash.slice(1))); });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && m) { setMap(false); $('#mapbtn').focus(); return; }
    if (m || e.metaKey || e.ctrlKey || e.altKey || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
    e.preventDefault(); scrollBy({ top: ((e.key === 'ArrowRight' ? 1 : -1) * vw * 0.6) / ratio, behavior: 'auto' });
  });
  // 가로로 밀어도 간다
  addEventListener('wheel', (e) => {
    if (m) { if (Math.abs(e.deltaY) > 24) setMap(false); e.preventDefault(); return; }
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); scrollBy(0, e.deltaX); }
  }, { passive: false });
  let tx = null;
  addEventListener('touchstart', (e) => { tx = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY, v: 0, on: null, t: performance.now() } : null; }, { passive: true });
  addEventListener('touchmove', (e) => {
    if (m) { e.preventDefault(); return; }
    if (!tx || e.touches.length !== 1) return;
    const c = e.touches[0], dx = tx.x - c.clientX, dy = tx.y - c.clientY;
    if (tx.on == null && Math.hypot(dx, dy) > 6) tx.on = Math.abs(dx) > Math.abs(dy);
    if (!tx.on) return;
    e.preventDefault(); const now = performance.now();
    scrollBy(0, dx / ratio); tx.v = mix(tx.v, dx / Math.max(1, now - tx.t), 0.5); tx.x = c.clientX; tx.y = c.clientY; tx.t = now;
  }, { passive: false });
  addEventListener('touchend', () => {
    if (!tx || !tx.on) return; let v = tx.v * 16; tx = null;
    const roll = () => { if (Math.abs(v) < 0.4 || tx) return; scrollBy(0, v / ratio); v *= 0.955; requestAnimationFrame(roll); }; roll();
  });
  // 탭 키로 화면 밖의 링크에 닿으면 그 자리로
  world.addEventListener('focusin', (e) => {
    stage.scrollTop = stage.scrollLeft = 0;
    const r = e.target.getBoundingClientRect(), x = r.left + r.width / 2;
    if (e.target.matches(':focus-visible') && (x < 40 || x > vw - 40)) scrollBy(0, (x - cx) / ratio);
  });

  /* ── 시작 ────────────────────────────────────────────────── */
  function rebuild() {
    const p = lanes.length ? at(S, {}) : null, next = p && p.u > 0.5, i = p ? p.L.i + (next ? 1 : 0) : 0, f = !p || next ? 0 : (S - p.L.s0) / p.L.len;
    for (const x of media()) x.pause();
    measure(); build(); shown = -1;
    if (p) { S = clamp(lanes[i].s0 + clamp(f, 0, 1) * lanes[i].len, sMin, sMax); if (!i && f * 1 < cx / lanes[0].len + 0.02) S = sMin; scrollTo(0, toY(S)); }
  }
  let was = [0, 0], rt = 0;
  addEventListener('resize', () => {
    if (document.documentElement.clientWidth === was[0] && (COARSE ? Math.abs(innerHeight - was[1]) < 130 : innerHeight === was[1])) return; // 폰의 주소창이 접히는 건 무시
    clearTimeout(rt); rt = setTimeout(() => { was = [document.documentElement.clientWidth, innerHeight]; rebuild(); }, 120);
  });

  async function start() {
    try { history.scrollRestoration = 'manual'; } catch (e) { /* 무시 */ }
    const need = [...SITE.works, ...SITE.workshops].flatMap((w) => w.images || []).map((im) => t(im.src)).filter((src) => !SIZES[src]);
    const fonts = ['400 40px KhnpHandot', '500 40px Aggravo', '400 17px MaruBuri'].map((f) => document.fonts.load(f, '김수진 Sujin'));
    await Promise.race([Promise.allSettled([...fonts, ...need.map((src) => new Promise((ok) => { const x = new Image(); x.onload = () => { SIZES[src] = [x.naturalWidth, x.naturalHeight]; ok(); }; x.onerror = ok; x.src = src; }))]), new Promise((ok) => setTimeout(ok, 2500))]);
    was = [document.documentElement.clientWidth, innerHeight];
    measure(); build();
    const id = decodeURIComponent(location.hash.slice(1));
    const L = id && (lanes.find((q) => q.id === id) || lanes.find((q) => q.sec === id));
    scrollTo(0, L && L.i ? toY(L.s0 + landing(L)) : 0);
    S = toS();
    requestAnimationFrame(frame);
    // 글꼴이 늦게 오면 다시 잰다
    Promise.allSettled(fonts).then(() => { if (performance.now() > 2600) rebuild(); });
  }
  start();

  window.Line = { go: goId, get S() { return S; }, set S(v) { scrollTo(0, toY(v)); S = toS(); }, get lanes() { return lanes; }, get sound() { return Sound; }, get bands() { return bands; }, get total() { return total; }, map: setMap };
})();
