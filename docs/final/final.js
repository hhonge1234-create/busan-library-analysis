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

  /* ---------- 챕터 1: 도넛 2개 ---------- */
  const donut = (id, frac, color) => {
    const r = 140, c = 2 * Math.PI * r;
    $(id).innerHTML = `<circle cx="180" cy="180" r="${r}" fill="none" stroke="#e9ecfb" stroke-width="56"/>` +
      `<circle class="arc" cx="180" cy="180" r="${r}" fill="none" stroke="${color}" stroke-width="56" stroke-linecap="butt" ` +
      `stroke-dasharray="${c * frac} ${c}" data-len="${c * frac}" transform="rotate(-90 180 180)"/>`;
  };
  donut('donut1', F.top10, '#2b3990');
  donut('donut2', F.idle9, '#e2474a');
  set('loanN', loan98);
  set('idleN', Math.round(F.idle9 * 100));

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
    slide.querySelectorAll('.arc').forEach((a, k) => {
      const L = +a.dataset.len;
      anime({ targets: a, strokeDasharray: [`0 ${2 * Math.PI * 140}`, `${L} ${2 * Math.PI * 140}`], duration: 1400, delay: 400 + k * 300, easing: 'easeOutCubic' });
    });
  }
  document.querySelectorAll('.grow').forEach(el => { el.style.transformOrigin = 'left'; });
  document.querySelectorAll('.grow-v').forEach(el => { el.style.transformOrigin = 'bottom'; el.style.display = 'block'; });

  /* ---------- 발표 대본 (약 3분 20초) ---------- */
  const NOTES = [
    ['0:00–0:10', '도서관에서 찾는 책이 늘 "대출 중"이었던 경험, 있으시죠? 그 이유를 부산도서관 데이터로 찾고, 해결할 장서정책을 제안하겠습니다.'],
    ['0:10–0:40', `부산도서관 책 60만여 권의 최근 9개월 대출을 분석했습니다. 왼쪽 그래프처럼 대출 100건 중 ${loan98}건을 상위 10% 책이 가져갔고, 오른쪽처럼 책 100권 중 ${Math.round(F.idle9 * 100)}권은 9개월 동안 한 번도 빌려지지 않았습니다. 대출이 소수의 책에 심하게 쏠려 있습니다.`],
    ['0:40–1:15', `이 쏠림은 세 가지 문제를 만듭니다. 첫째, 인기 책은 늘 없습니다. 1권뿐인데 늘 대출 중인 책이 ${F.hot}종입니다. 둘째, 나머지 책은 쉽니다. 2년 넘게 안 빌려진 책이 ${(F.dead2y / 10000).toFixed(0)}만 권인데, 새 책의 ${pct(P.busan_lib['기증 비율'])}가 기증으로 들어오고 정리는 0권입니다. 셋째, 그렇다고 인기 책을 많이 사면 금방 식습니다. 4년 차엔 10권 중 ${Math.round(F.decay_cmp[3].multi_idle * 10)}권이 쉽니다.`],
    ['1:15–1:45', `회귀분석으로 다른 조건을 같게 놓고 봐도 결과는 같습니다. 1권짜리를 100이라고 하면, 같은 책을 6권 이상 가진 경우 각 권이 빌려질 가능성은 ${Math.round(OR['복본=6권+'] * 100)}, 출간 11년이 넘은 책은 ${Math.round(OR['책나이=11~20년'] * 100)}입니다. 많이 사는 것으로는 쏠림을 풀 수 없습니다.`],
    ['1:45–2:25', `이 쏠림을 AI로 미리 읽을 수 있습니다. 작년 12월 데이터로 9개월 뒤를 예측해 실제와 비교했습니다. 첫째, 수요 예측. AI가 몰릴 거라 고른 300권은 실제로 평균 ${F.model.hot_pred_mean.toFixed(0)}번 가까이 빌려졌습니다. 보통 책의 30배입니다. 둘째, 수명 예측. 여러 권 산 인기 신간은 약 ${F.half_life.toFixed(1)}년이면 이용이 반으로 줄어듭니다. 셋째, 미대출 예측. 안 빌려질 거라 고른 책은 ${pct(F.model.idle_precision, 1)}가 실제로 안 빌려졌습니다. AI는 이렇게 세 가지 목록을 만들고, 결정은 사서가 합니다.`],
    ['2:25–3:10', `이 목록으로 쏠림을 해결합니다. 첫째, 몰릴 책 목록으로 종이책은 2권까지만 사고 전자책, 책바다, 서점 바로대출을 미리 준비합니다. 기다리지 않고 바로 읽을 수 있죠. 둘째, 재배치 목록으로 2년 차 여분 복본을 작은도서관에 보냅니다. 지금 쉬는 복본 ${(F.movable / 10000).toFixed(0)}만 권이 다시 읽힙니다. 셋째, 점검 목록으로 쉬는 책을 다시 보여 주고, 그래도 안 읽히면 기준을 공개하고 이관합니다. 기증도 같은 기준으로 받습니다.`],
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
