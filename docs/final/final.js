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

  /* ---------- 챕터 1: 책 100권 → 대출 100건 흐름 ---------- */
  (function () {
    const H = 520, T = 40, X1 = 250, X2 = 830, W = 90;
    const topB = H * 0.10, topL = H * loan98 / 100;           // 상위 10% 책 / 그 책들의 대출
    const idleN = Math.round(F.idle9 * 100);
    const band = (y1a, y1b, y2a, y2b, fill, op) =>
      `<path class="band" d="M${X1 + W},${T + y1a} C${(X1 + X2) / 2},${T + y1a} ${(X1 + X2) / 2},${T + y2a} ${X2},${T + y2a} ` +
      `L${X2},${T + y2b} C${(X1 + X2) / 2},${T + y2b} ${(X1 + X2) / 2},${T + y1b} ${X1 + W},${T + y1b} Z" fill="${fill}" opacity="${op}"/>`;
    let h = '';
    h += band(0, topB, 0, topL, '#2b3990', .85);
    h += band(topB, H, topL, H, '#cfd3e3', .9);
    // 왼쪽: 책 100권
    h += `<rect class="seg" x="${X1}" y="${T}" width="${W}" height="${topB}" fill="#1a2260" rx="6"/>`;
    h += `<rect class="seg" x="${X1}" y="${T + topB + 3}" width="${W}" height="${H - topB - 3}" fill="#9aa1bd" rx="6"/>`;
    // 오른쪽: 대출 100건
    h += `<rect class="seg" x="${X2}" y="${T}" width="${W}" height="${topL}" fill="#1a2260" rx="6"/>`;
    h += `<rect class="seg" x="${X2}" y="${T + topL + 3}" width="${W}" height="${Math.max(H - topL - 3, 4)}" fill="#9aa1bd" rx="3"/>`;
    // 제목
    h += `<text x="${X1 + W / 2}" y="22" text-anchor="middle" font-size="24" font-weight="800" fill="#1b1f3b">책 100권</text>`;
    h += `<text x="${X2 + W / 2}" y="22" text-anchor="middle" font-size="24" font-weight="800" fill="#1b1f3b">대출 100건</text>`;
    // 왼쪽 라벨
    h += `<text class="lab" x="${X1 - 18}" y="${T + topB / 2 + 9}" text-anchor="end" font-size="26" font-weight="800" fill="#2b3990">인기 10권</text>`;
    h += `<text class="lab" x="${X1 - 18}" y="${T + (topB + H) / 2 - 6}" text-anchor="end" font-size="26" font-weight="800" fill="#555b75">나머지 90권</text>`;
    h += `<text class="lab" x="${X1 - 18}" y="${T + (topB + H) / 2 + 26}" text-anchor="end" font-size="18" font-weight="600" fill="#e2474a">그중 ${idleN}권은</text>`;
    h += `<text class="lab" x="${X1 - 18}" y="${T + (topB + H) / 2 + 50}" text-anchor="end" font-size="18" font-weight="600" fill="#e2474a">9개월간 한 번도 안 빌려짐</text>`;
    // 오른쪽 라벨
    h += `<text class="lab" x="${X2 + W + 20}" y="${T + topL / 2 + 4}" font-size="64" font-weight="800" fill="#2b3990">${loan98}건</text>`;
    h += `<text class="lab" x="${X2 + W + 22}" y="${T + topL / 2 + 40}" font-size="20" font-weight="700" fill="#555b75">인기 10권이 가져감</text>`;
    h += `<text class="lab" x="${X2 + W + 20}" y="${T + H + 4}" font-size="26" font-weight="800" fill="#555b75">${100 - loan98}건</text>`;
    h += `<text class="lab" x="${X2 + W + 70}" y="${T + H + 4}" font-size="18" font-weight="600" fill="#9096ad">← 나머지 90권의 몫</text>`;
    $('flowSvg').innerHTML = h;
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
  $('stairCopy').innerHTML = stair([['1권', 100], ['2권', Math.round(OR['복본=2권'] * 100)], ['4~5권', Math.round(OR['복본=4~5권'] * 100)], ['6권 이상', Math.round(OR['복본=6권+'] * 100)]]);
  $('stairAge').innerHTML = stair([['1~2년', 100], ['3~5년', Math.round(OR['책나이=3~5년'] * 100)], ['6~10년', Math.round(OR['책나이=6~10년'] * 100)], ['11~20년', Math.round(OR['책나이=11~20년'] * 100)]]);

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
    const segs = slide.querySelectorAll('svg .seg'), bands = slide.querySelectorAll('svg .band'), labs = slide.querySelectorAll('svg .lab');
    if (segs.length) {
      anime.set(segs, { opacity: 0 }); anime.set(bands, { opacity: 0 }); anime.set(labs, { opacity: 0 });
      anime({ targets: segs, opacity: 1, delay: anime.stagger(120, { start: 300 }), duration: 500, easing: 'linear' });
      anime({ targets: bands, opacity: (el, i) => (i === 0 ? .85 : .9), delay: anime.stagger(500, { start: 900 }), duration: 900, easing: 'easeOutQuad' });
      anime({ targets: labs, opacity: 1, delay: anime.stagger(150, { start: 1300 }), duration: 500, easing: 'linear' });
    }
  }
  document.querySelectorAll('.grow').forEach(el => { el.style.transformOrigin = 'left'; });
  document.querySelectorAll('.grow-v').forEach(el => { el.style.transformOrigin = 'bottom'; el.style.display = 'block'; });

  /* ---------- 발표 대본 (약 3분 20초) ---------- */
  const NOTES = [
    ['0:00–0:10', '도서관에서 찾는 책이 늘 "대출 중"이었던 경험, 있으시죠? 그 이유를 부산도서관 데이터로 찾고, 해결할 장서정책을 제안하겠습니다.'],
    ['0:10–0:40', `부산도서관 책 60만여 권의 최근 9개월 대출을 분석했습니다. ${pct(F.idle9)}는 한 번도 빌려지지 않았고, 상위 10% 책이 대출의 ${pct(F.top10)}를 가져갔습니다. 책 100권으로 치면, 10권이 대출 ${loan98}건을 가져가는 셈입니다. 대출이 심하게 쏠려 있습니다.`],
    ['0:40–1:15', `이 쏠림은 세 가지 문제를 만듭니다. 첫째, 인기 책은 늘 없습니다. 1권뿐인데 늘 대출 중인 책이 ${F.hot}종입니다. 둘째, 나머지 책은 쉽니다. 2년 넘게 안 빌려진 책이 ${(F.dead2y / 10000).toFixed(0)}만 권인데, 새 책의 ${pct(P.busan_lib['기증 비율'])}가 기증으로 들어오고 정리는 0권입니다. 셋째, 그렇다고 인기 책을 많이 사면 금방 식습니다. 4년 차엔 10권 중 ${Math.round(F.decay_cmp[3].multi_idle * 10)}권이 쉽니다.`],
    ['1:15–1:45', `회귀분석으로 다른 조건을 같게 놓고 봐도 결과는 같습니다. 1권짜리를 100이라고 하면, 같은 책을 6권 이상 가진 경우 각 권이 빌려질 가능성은 ${Math.round(OR['복본=6권+'] * 100)}, 출간 11년이 넘은 책은 ${Math.round(OR['책나이=11~20년'] * 100)}입니다. 많이 사는 것으로는 쏠림을 풀 수 없습니다.`],
    ['1:45–2:20', `그래서 세 가지 장서정책을 제안합니다. 첫째, 쏠린 수요는 빌려서 흡수합니다. 인기 신간은 종이책 2권까지만 사고, 예약이 몰리면 전자책, 책바다, 서점 바로대출로 대응합니다. 둘째, 쏠림이 끝나면 돌립니다. 2년 차 여분 복본은 작은도서관으로 보냅니다. 지금 쉬는 여분 복본만 ${(F.movable / 10000).toFixed(0)}만 권입니다. 셋째, 쉬는 책은 관리합니다. 기증 기준을 만들고 매년 점검해, 다시 보여 주고 그래도 안 읽히면 기준을 공개하고 이관합니다.`],
    ['2:20–3:10', `이 세 가지를 AI가 돕습니다. 첫째, 수요 예측으로 다음 달 몰릴 책을 미리 찾습니다. 실제로 AI가 고른 300권은 9개월 동안 평균 ${F.model.hot_pred_mean.toFixed(0)}번 가까이 빌려졌습니다. 이 책들은 종이책 2권과 전자책, 책바다를 미리 준비하면 됩니다. 둘째, 수명 예측으로 복본의 인기가 식는 시점을 계산합니다. 여러 권 산 인기 신간은 약 ${F.half_life.toFixed(1)}년이면 이용이 반으로 줄기 때문에, 2년 차에 재배치 목록을 자동으로 만듭니다. 셋째, 미대출 예측으로 앞으로도 안 빌려질 책을 골라 점검 목록을 만듭니다. 정확도는 ${pct(F.model.idle_precision, 1)}였고, 기증 책을 받을 때도 같은 기준을 쓸 수 있습니다. 최종 결정은 사서가 하고, 다음 데이터로 효과를 확인합니다.`],
    ['3:10–3:20', '많이 갖는 도서관에서, 잘 순환하는 도서관으로. 감사합니다.'],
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
