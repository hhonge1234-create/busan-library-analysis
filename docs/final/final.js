/* 기말 발표 덱 (네이비 제안서 스타일): 쏠림 → 문제 → 원인 → 제안 → A/B 검증 */
(function () {
  // 화면 크기에 맞춰 가운데 정렬 (다른 코드보다 먼저 실행)
  const stageEl = document.getElementById('stage');
  const fitStage = () => { stageEl.style.transform = `translate(-50%, -50%) scale(${Math.min(innerWidth / 1600, innerHeight / 900)})`; };
  fitStage();
  addEventListener('resize', fitStage);
  const F = window.FINAL;
  const $ = id => document.getElementById(id);
  const pct = (v, d = 0) => (v * 100).toFixed(d) + '%';
  const fmt = v => Math.round(v).toLocaleString('ko-KR');
  const man = v => (v / 10000).toFixed(1) + '만';
  const get = path => path.split('.').reduce((o, k) => o[k], F);
  const set = (id, v) => { const el = $(id); if (el) el.textContent = v; };

  /* ---------- 숫자 ---------- */
  const loan98 = Math.round(F.top10 * 100);
  set('booksN', fmt(F.books));
  set('hotN', fmt(F.hot));
  set('deadN', man(F.dead2y));
  set('deadN2', man(F.dead2y));
  set('idle4', Math.round(F.decay_cmp[3].multi_idle * 10));
  set('logitN', fmt(F.logit.n));
  set('aucL', F.logit.auc.toFixed(2));
  set('movableN', man(F.movable));
  set('maeN', F.model_cmp.naive.mae.toFixed(2));
  set('maeM', F.model_cmp.model.mae.toFixed(2));
  set('idlePrec', pct(F.model.idle_precision, 1));
  set('idlePred', man(F.model.idle_pred));
  set('hotMean', F.model.hot_pred_mean.toFixed(1));
  set('oneMean', F.model.one_mean.toFixed(2));
  set('halfLife', F.half_life.toFixed(1));
  set('trainN', fmt(F.model.train));
  set('testN', fmt(F.model.test));
  set('abCopy', fmt(F.ab_copy.n_titles_per_group));
  set('abWake', fmt(F.ab_wake.n_per_group));
  set('p0', pct(F.ab_wake.p0, 2));

  /* ---------- 챕터 1: 보고서 그림 3 (로렌츠 곡선 + 대출 횟수별 비중) ---------- */
  (function () {
    // 로렌츠 곡선
    const L = 70, T = 20, W = 500, H = 380, B = T + H;
    const px = q => L + q * W, py = v => B - v * H;
    let h = '';
    [0, .2, .4, .6, .8, 1].forEach(v => {
      h += `<line x1="${L}" y1="${py(v)}" x2="${L + W}" y2="${py(v)}" stroke="#eef0f7"/>`;
      h += `<text x="${L - 10}" y="${py(v) + 5}" text-anchor="end" font-size="14" fill="#9096ad">${v * 100}%</text>`;
      h += `<text x="${px(v)}" y="${B + 24}" text-anchor="middle" font-size="14" fill="#9096ad">${v * 100}%</text>`;
    });
    const pts = F.lorenz.map((v, q) => `${px(q / 100)},${py(v)}`).join(' L');
    h += `<path class="l-area" d="M${pts} L${px(1)},${py(1)} L${px(0)},${py(0)} Z" fill="#2b3990" fill-opacity=".08"/>`;
    h += `<line x1="${px(0)}" y1="${py(0)}" x2="${px(1)}" y2="${py(1)}" stroke="#b9bfd6" stroke-width="2.5" stroke-dasharray="8 7"/>`;
    h += `<text x="${px(.08)}" y="${py(.12) - 10}" font-size="15" fill="#9096ad" transform="rotate(-37 ${px(.08)} ${py(.12) - 10})">모든 책이 고르게 빌려진다면</text>`;
    h += `<path class="l-curve" d="M${pts}" fill="none" stroke="#2b3990" stroke-width="5" stroke-linejoin="round"/>`;
    const y90 = F.lorenz[90];
    h += `<g class="l-lab"><line x1="${px(.9)}" y1="${py(0)}" x2="${px(.9)}" y2="${py(1)}" stroke="#e2474a" stroke-width="2" stroke-dasharray="5 5"/>` +
         `<line x1="${px(.9) - 8}" y1="${py(y90)}" x2="${px(.9) - 8}" y2="${py(1)}" stroke="#e2474a" stroke-width="6"/>` +
         `<text x="${px(.9) - 22}" y="${py(.42)}" text-anchor="end" font-size="40" font-weight="800" fill="#e2474a">${loan98}%</text>` +
         `<text x="${px(.9) - 22}" y="${py(.42) + 28}" text-anchor="end" font-size="17" font-weight="700" fill="#1b1f3b">상위 10% 책이 가져간 대출</text></g>`;
    h += `<text x="${L + W / 2}" y="${B + 54}" text-anchor="middle" font-size="16" font-weight="600" fill="#555b75">장서 누적 비율 (적게 빌려진 책부터)</text>`;
    $('lorSvg').innerHTML = h;

    // 대출 횟수별 장서 비중 vs 대출 비중
    const LX = 96, BWD = 430, RH = 62, TT = 34;
    let g = `<g class="b-leg"><rect x="${LX}" y="0" width="14" height="14" fill="#c9cde0" rx="2"/><text x="${LX + 22}" y="12" font-size="15" font-weight="700" fill="#555b75">장서 비중</text>` +
            `<rect x="${LX + 120}" y="0" width="14" height="14" fill="#2b3990" rx="2"/><text x="${LX + 142}" y="12" font-size="15" font-weight="700" fill="#555b75">대출 비중</text></g>`;
    F.bands.forEach((b, i) => {
      const y = TT + i * RH, zero = i === 0;
      g += `<text x="${LX - 14}" y="${y + 26}" text-anchor="end" font-size="19" font-weight="800" fill="${zero ? '#e2474a' : '#1b1f3b'}">${b.band}</text>`;
      g += `<rect class="b-bar" x="${LX}" y="${y + 4}" width="${Math.max(b.stock * BWD, 2)}" height="20" fill="#c9cde0" rx="3"/>`;
      g += `<rect class="b-bar" x="${LX}" y="${y + 27}" width="${Math.max(b.loan * BWD, 2)}" height="20" fill="#2b3990" rx="3"/>`;
      g += `<text class="b-val" x="${LX + b.stock * BWD + 8}" y="${y + 20}" font-size="15" font-weight="${zero ? 800 : 600}" fill="${zero ? '#e2474a' : '#555b75'}">${pct(b.stock, 1)}</text>`;
      g += `<text class="b-val" x="${LX + Math.max(b.loan * BWD, 2) + 8}" y="${y + 43}" font-size="15" font-weight="800" fill="${zero ? '#e2474a' : '#2b3990'}">${pct(b.loan, 1)}</text>`;
    });
    g += `<g class="b-val"><text x="${LX + 150}" y="${TT + 47}" font-size="17" font-weight="800" fill="#e2474a">← 장서의 ${pct(F.bands[0].stock, 0)}가 대출 0건</text></g>`;
    g += `<text x="${LX + BWD / 2}" y="${TT + 6 * RH + 26}" text-anchor="middle" font-size="16" font-weight="600" fill="#555b75">최근 9개월 대출 횟수별</text>`;
    $('bandSvg').innerHTML = g;
  })();

  /* ---------- 문제 2: 부산도서관 vs 전국 ---------- */
  const P = F.peer;
  const mrow = (k, v, max, me, txt) =>
    `<div class="mrow"><span>${k}</span><span class="track"><span class="fill grow ${me ? 'me' : ''}" style="display:block;width:${Math.max(v / max * 100, 1.5)}%"></span></span><span class="v">${txt}</span></div>`;
  $('peerMini').innerHTML =
    '<p class="mhead">새로 들어온 책 중 기증 비율</p>' +
    mrow('부산도서관', P.busan_lib['기증 비율'], 0.6, true, pct(P.busan_lib['기증 비율'])) +
    mrow('전국 도서관', P.nat_med['기증 비율'], 0.6, false, pct(P.nat_med['기증 비율'])) +
    '<p class="mhead">1년 동안 정리(제적)한 비율</p>' +
    mrow('부산도서관', P.busan_lib['제적률'], 0.04, true, pct(P.busan_lib['제적률'], 1)) +
    mrow('전국 도서관', P.nat_med['제적률'], 0.04, false, pct(P.nat_med['제적률'], 1));

  /* ---------- 문제 3: 출간 후 연차별 권당 대출 ---------- */
  const maxPer = Math.max(...F.decay_cmp.map(r => r.multi_per));
  $('vbars').innerHTML = F.decay_cmp.map((r, i) =>
    `<div class="vb"><span class="val">${r.multi_per.toFixed(2)}회</span><span class="col grow-v ${i >= 2 ? 'fade2' : (i === 1 ? 'fade' : '')}" style="height:${r.multi_per / maxPer * 150}px"></span><span class="yr">${r.age}년 차</span></div>`).join('');

  /* ---------- 원인: 계단 막대 (오즈비 × 100) ---------- */
  const OR = Object.fromEntries(F.logit.rows.map(r => [r.var + '=' + r.level, r.or]));
  const stair = (rows) => rows.map(([k, v]) => {
    const cls = v === 100 ? 'base' : (v < 20 ? 'low' : '');
    return `<div class="srow"><span class="k">${k}</span><span class="track"><span class="fill grow ${cls}" style="width:${Math.max(v, 6)}%">${v}</span></span></div>`;
  }).join('');
  set('halfLife2', F.half_life.toFixed(1));
  set('or6', Math.round(OR['복본=6권+'] * 100));
  set('buyPct', pct(F.stat.buy / F.stat.stock));
  set('illN', fmt(F.stat.ill_given));
  set('illMed', fmt(F.stat.ill_median));
  set('hotMean2', F.model.hot_pred_mean.toFixed(1));
  set('aucM', F.model.auc.toFixed(2));

  /* ---------- 05: 연결 그림 (AI 예측을 중심으로 이어진 부산 도서관) ---------- */
  (function () {
    const cx = 280, cy = 260; let h = '';
    for (let k = 0; k < 64; k++) {                         // 도서관 점들 (책이음 177곳을 상징)
      const ang = k / 64 * Math.PI * 2, rr = 205 + (k % 3) * 14;
      h += `<circle class="dot" cx="${cx + rr * Math.cos(ang)}" cy="${cy + rr * Math.sin(ang)}" r="5" fill="#cfd3e3"/>`;
    }
    const nodes = [[cx, 62, '부산도서관', '#1a2260'], [78, cy, '공공도서관 58', '#2b3990'], [482, cy, '작은도서관 119', '#2b3990'], [cx, 458, '전자책 · 책바다', '#4b5bd1']];
    nodes.forEach(([x, y]) => { h += `<line class="link" x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#2b3990" stroke-width="5" stroke-linecap="round"/>`; });
    h += `<circle class="hub" cx="${cx}" cy="${cy}" r="78" fill="#2b3990"/><text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="30" font-weight="800" fill="#fff">AI 예측</text>` +
         `<text x="${cx}" y="${cy + 28}" text-anchor="middle" font-size="14" font-weight="600" fill="#c5cbf6">무엇이 · 어디서 · 언제</text>`;
    nodes.forEach(([x, y, t, c]) => {
      const w = t.length * 17 + 40;
      h += `<g class="node"><rect x="${x - w / 2}" y="${y - 26}" width="${w}" height="52" rx="26" fill="${c}"/><text x="${x}" y="${y + 7}" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">${t}</text></g>`;
    });
    $('netSvg').innerHTML = h;
  })();

  /* ---------- 애니메이션 ---------- */
  function countUp(el, delay) {
    const v = get(el.dataset.key) * (el.dataset.pct ? 100 : 1), dec = parseInt(el.dataset.dec || '0', 10), o = { v: 0 };
    el.textContent = (0).toFixed(dec);
    anime({ targets: o, v, duration: 1500, delay, easing: 'easeOutExpo', update: () => { el.textContent = dec ? o.v.toFixed(dec) : fmt(o.v); } });
  }
  function play(slide) {
    anime.remove(slide.querySelectorAll('*'));
    const rise = slide.querySelectorAll('.rise');
    anime.set(rise, { opacity: 0, translateY: 22 });
    anime({ targets: rise, opacity: 1, translateY: 0, delay: anime.stagger(110, { start: 60 }), duration: 650, easing: 'easeOutCubic' });
    const pops = slide.querySelectorAll('.pop');
    anime.set(pops, { scale: 0 });
    anime({ targets: pops, scale: 1, delay: anime.stagger(220, { start: 300 }), duration: 700, easing: 'easeOutBack' });
    const grows = slide.querySelectorAll('.grow');
    anime.set(grows, { scaleX: 0 });
    anime({ targets: grows, scaleX: 1, delay: anime.stagger(90, { start: 650 }), duration: 900, easing: 'easeOutQuart' });
    const gv = slide.querySelectorAll('.grow-v');
    anime.set(gv, { scaleY: 0 });
    anime({ targets: gv, scaleY: 1, delay: anime.stagger(140, { start: 700 }), duration: 800, easing: 'easeOutQuart' });
    slide.querySelectorAll('.count').forEach((el, i) => countUp(el, 500 + i * 220));
    if (slide.dataset.anim === 'net') {
      const links = slide.querySelectorAll('.link');
      links.forEach((l, k) => { const L = Math.hypot(l.x2.baseVal.value - l.x1.baseVal.value, l.y2.baseVal.value - l.y1.baseVal.value);
        l.style.strokeDasharray = L; anime({ targets: l, strokeDashoffset: [L, 0], duration: 700, delay: 600 + k * 200, easing: 'easeOutQuad' }); });
      anime({ targets: slide.querySelectorAll('.dot'), opacity: [0, 1], delay: anime.stagger(12, { start: 200 }), duration: 300, easing: 'linear' });
      anime({ targets: slide.querySelectorAll('.node, .hub'), opacity: [0, 1], delay: anime.stagger(150, { start: 400 }), duration: 500, easing: 'linear' });
    }
    if (slide.querySelector('#lorSvg')) {
      const c = slide.querySelector('.l-curve'), len = c.getTotalLength();
      c.style.strokeDasharray = len;
      anime({ targets: c, strokeDashoffset: [len, 0], duration: 1100, delay: 300, easing: 'easeInOutCubic' });
      anime({ targets: slide.querySelectorAll('.l-area'), opacity: [0, 1], duration: 500, delay: 1100, easing: 'linear' });
      anime({ targets: slide.querySelectorAll('.l-lab'), opacity: [0, 1], duration: 400, delay: 1400, easing: 'linear' });
      const bars = slide.querySelectorAll('.b-bar');
      bars.forEach(b => { b.style.transformBox = 'fill-box'; b.style.transformOrigin = '0% 50%'; });
      anime({ targets: bars, scaleX: [0, 1], delay: anime.stagger(50, { start: 300 }), duration: 700, easing: 'easeOutQuart' });
      anime({ targets: slide.querySelectorAll('.b-val'), opacity: [0, 1], delay: 1000, duration: 400, easing: 'linear' });
    }
    slide.querySelectorAll('.arc').forEach((a, k) => {
      const L = +a.dataset.len;
      anime({ targets: a, strokeDasharray: [`0 ${2 * Math.PI * 140}`, `${L} ${2 * Math.PI * 140}`], duration: 1400, delay: 400 + k * 300, easing: 'easeOutCubic' });
    });
  }
  document.querySelectorAll('.grow').forEach(el => { el.style.transformOrigin = 'left'; });
  document.querySelectorAll('.grow-v').forEach(el => { el.style.transformOrigin = 'bottom'; el.style.display = 'block'; });

  /* ---------- 발표 대본 (약 3분 20초) ---------- */
  const NOTES = [
    ['0:00–0:10', '도서관에서 찾는 책이 늘 "대출 중"이었던 경험, 있으시죠? 부산도서관 데이터로 책이 실제로 어떻게 빌려지는지 보고, 해결 방법을 제안하겠습니다.'],
    ['0:10–0:35', `부산도서관 책 60만여 권의 최근 9개월 대출을 보면, 대출 100건 중 ${loan98}건을 상위 10% 책이 가져갔고, 책 100권 중 ${Math.round(F.idle9 * 100)}권은 한 번도 빌려지지 않았습니다. 대출이 소수의 책에 몰려 있습니다.`],
    ['0:35–1:05', `이 쏠림 때문에 세 가지 문제가 생깁니다. 인기 책은 늘 없습니다. 1권뿐인데 늘 대출 중인 책이 ${F.hot}종입니다. 그렇다고 많이 사면 금방 식어서, 4년 차엔 10권 중 ${Math.round(F.decay_cmp[3].multi_idle * 10)}권이 쉽니다. 그리고 나머지 책은 쉽니다. 2년 넘게 안 빌려진 책이 ${(F.dead2y / 10000).toFixed(0)}만 권입니다.`],
    ['1:05–1:45', `그동안 이 문제를 풀기 어려웠던 이유는 네 가지입니다. 첫째, 인기가 너무 짧습니다. ${F.half_life.toFixed(1)}년이면 반으로 줄어드는데, 희망도서는 비치까지 2~3주가 걸립니다. 둘째, 많이 사도 소용없습니다. 같은 책을 6권 이상 가지면 각 권이 빌려질 가능성은 1권짜리의 100분의 ${Math.round(OR['복본=6권+'] * 100)}입니다. 셋째, 도서관마다 따로 움직입니다. 부산도서관이 다른 도서관에 빌려준 책은 1년에 ${fmt(F.stat.ill_given)}권으로, 전국 중앙값의 9분의 1입니다. 넷째, 공개 데이터는 누적값이라 지금 무엇이 몰리는지 바로 보이지 않습니다.`],
    ['1:45–2:20', `그래서 AI로 수요를 미리 봤습니다. 작년 12월 데이터로 9개월 뒤를 예측해 실제와 비교했더니, 몰릴 거라 고른 300권은 실제로 평균 ${F.model.hot_pred_mean.toFixed(0)}번 가까이 빌려졌고, 안 빌려질 거라 고른 책은 ${pct(F.model.idle_precision, 1)}가 맞았습니다. 인기가 식는 시점도 계산할 수 있습니다.`],
    ['2:20–3:10', `이 예측으로 도서관을 연결하고 책을 나눕니다. 부산 도서관 177곳은 이미 책이음으로 이어져 있습니다. 첫째, 몰릴 책은 도서관마다 따로 사지 않고 부산 전체 수요만큼만 종이책과 전자책으로 삽니다. 둘째, 수요가 예측된 도서관으로 미리 보냅니다. 셋째, 책이 없는 도서관은 책이음과 책바다로 바로 이어 줍니다. 넷째, 인기가 식으면 작은도서관으로 옮깁니다. 지금 쉬는 여분 복본만 ${(F.movable / 10000).toFixed(0)}만 권입니다. 그러면 기다림도, 중복 구입도, 쉬는 책도 줄어듭니다.`],
    ['3:10–3:20', '따로 사는 도서관에서, 함께 나누는 도서관으로. 감사합니다.'],
  ];

  /* ---------- 내비게이션 ---------- */
  const slides = [...document.querySelectorAll('.slide')];
  const stage = $('stage');
  let cur = -1, t0 = null, tick = null;
  const fit = fitStage;
  function showNotes() { set('notesTitle', `${cur + 1} / ${slides.length}`); set('notesTime', NOTES[cur][0]); set('notesBody', NOTES[cur][1]); }
  function startTimer() {
    t0 = Date.now(); clearInterval(tick);
    tick = setInterval(() => { const s = Math.floor((Date.now() - t0) / 1000); set('timer', `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`); }, 500);
  }
  function go(i) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    if (i === cur) return;
    if (cur >= 0) slides[cur].classList.remove('active');
    cur = i;
    slides[i].classList.add('active');
    set('counter', `${i + 1} / ${slides.length}`);
    $('progress').style.width = `${(i + 1) / slides.length * 100}%`;
    history.replaceState(null, '', `#${i + 1}`);
    showNotes();
    if (i === 1 && t0 === null) startTimer();
    play(slides[i]);
  }
  const toggleNotes = () => { $('notes').hidden = !$('notes').hidden; };
  document.addEventListener('keydown', e => {
    if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); go(cur + 1); }
    if (['ArrowLeft', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); go(cur - 1); }
    if (e.key === 'Home') go(0);
    if (e.key === 'End') go(slides.length - 1);
    if (e.key === 'n' || e.key === 'N') toggleNotes();
    if (e.key === 't' || e.key === 'T') startTimer();
    if (e.key === 'f' || e.key === 'F') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
  });
  $('next').onclick = () => go(cur + 1);
  $('prev').onclick = () => go(cur - 1);
  $('notesBtn').onclick = toggleNotes;
  let tx = null;
  addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
  addEventListener('touchend', e => { if (tx === null) return; const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50) go(cur + (dx < 0 ? 1 : -1)); tx = null; });
  fit();
  const start = parseInt((location.hash || '#1').slice(1), 10) - 1;
  go(isNaN(start) ? 0 : start);
  window.deck = { go, count: slides.length, notes: NOTES };
})();
