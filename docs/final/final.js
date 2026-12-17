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
  set('ovStock', (F.stat.stock / 10000).toFixed(1) + '만');
  set('ovBooks', (F.books / 10000).toFixed(1) + '만');
  set('ovLoans', fmt(F.loans9));
  set('ovLogitN', (F.logit.n / 10000).toFixed(1) + '만');
  set('hotN', fmt(F.hot));
  set('deadN', man(F.dead2y));
  set('deadN2', man(F.dead2y));
  set('idle4', Math.round(F.decay_cmp[3].multi_idle * 10));
  (function () {
    const m = F.hot_mean / 9, days = Math.round(m * 14);
    set('hotM', m.toFixed(1)); set('calD', days); set('hotY', F.hot_mean.toFixed(1));
    set('hotM2', m.toFixed(1)); set('booksM', (F.books / 10000).toFixed(1) + '만');
    const sh = $('shelf'), dz = Math.round(F.dead2y / F.books * 10);
    if (sh) sh.innerHTML = Array.from({ length: 10 }, (_, k) => `<i class="${k < 10 - dz ? 'on' : ''}"></i>`).join('');
    const cal = $('cal');
    if (cal) cal.innerHTML = ['월','화','수','목','금','토','일'].map(d => `<b>${d}</b>`).join('') +
      Array.from({ length: 30 }, (_, k) => `<i class="${k < days ? 'on' : ''}">${k + 1}</i>`).join('');
    const tr = $('tenRows');
    if (tr) tr.innerHTML = F.decay_cmp.map(r => {
      const idle = Math.round(r.multi_idle * 10);
      return `<div class="tr10"><span class="yr">${r.age}년 차</span><span class="bk">` +
        Array.from({ length: 10 }, (_, k) => `<i class="${k < 10 - idle ? 'on' : ''}"></i>`).join('') +
        `</span><b class="${r.age === 4 ? 'hl' : ''}">${idle}권 쉼</b></div>`;
    }).join('');
  })();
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

  /* ---------- 챕터 1: 책 아이콘 10권 ---------- */
  set('b10Loan', loan98);
  (function () {
    const W = 92, H = 132, G = 26, X0 = (1240 - (10 * W + 9 * G)) / 2, Y = 70;
    const book = (x, on) => {
      const c = on ? '#2b3990' : '#d5d9e6', sp = on ? '#1a2260' : '#bfc4d6', ln = on ? '#8e98e8' : '#eceef5';
      return `<g class="bk10 ${on ? 'on' : 'off'}">` +
        `<rect x="${x}" y="${Y}" width="${W}" height="${H}" rx="8" fill="${c}"/>` +
        `<rect x="${x}" y="${Y}" width="16" height="${H}" rx="6" fill="${sp}"/>` +
        `<rect x="${x + 28}" y="${Y + 26}" width="${W - 42}" height="7" rx="3" fill="${ln}"/>` +
        `<rect x="${x + 28}" y="${Y + 42}" width="${W - 56}" height="7" rx="3" fill="${ln}"/>` +
        `<rect x="${x + 8}" y="${Y + H - 10}" width="${W - 10}" height="6" rx="2" fill="#fff" opacity=".6"/></g>`;
    };
    let h = '';
    for (let k = 0; k < 10; k++) h += book(X0 + k * (W + G), k === 0);
    const x1 = X0 + W / 2, gx0 = X0 + W + G, gx1 = X0 + 10 * W + 9 * G;
    h += `<g class="b10-lab"><text x="${x1}" y="${Y - 22}" text-anchor="middle" font-size="22" font-weight="800" fill="#2b3990">빌려진 책 1권</text></g>`;
    h += `<g class="b10-lab"><path d="M${gx0},${Y + H + 22} L${gx0},${Y + H + 34} L${gx1},${Y + H + 34} L${gx1},${Y + H + 22}" fill="none" stroke="#e2474a" stroke-width="3"/>` +
         `<text x="${(gx0 + gx1) / 2}" y="${Y + H + 74}" text-anchor="middle" font-size="30" font-weight="800" fill="#e2474a">9권은 9개월 동안 한 번도 안 빌려짐</text></g>`;
    $('booksSvg').innerHTML = h;
  })();

  /* ---------- AI 장: 미니 그래프 3개 ---------- */
  (function () {
    const hot = F.model.hot_pred_mean, one = F.model.one_mean;
    set('hotX', Math.round(hot / one));
    const hv = $('vizHot');
    if (hv) hv.innerHTML =
      `<div class="mb"><span>AI가 고른 책</span><span class="tr"><span class="fl grow" style="width:100%"></span></span><b>${hot.toFixed(1)}회</b></div>` +
      `<div class="mb"><span>보통 책</span><span class="tr"><span class="fl gray grow" style="width:${Math.max(one / hot * 100, 1.5)}%"></span></span><b>${one.toFixed(2)}회</b></div>`;
    const lv = $('vizLife');
    if (lv) {
      const W = 300, H = 150, L = 30, B = 125, T = 15, hl = F.half_life, tmax = 4;
      const x = t => L + (W - L - 10) * t / tmax, y = v => B - (B - T) * v / 100;
      let d = ''; for (let k = 0; k <= 40; k++) { const t = tmax * k / 40; d += (k ? ' L' : 'M') + x(t) + ',' + y(100 * Math.pow(0.5, t / hl)); }
      lv.innerHTML = `<svg viewBox="0 0 ${W} ${H}"><line x1="${L}" y1="${B}" x2="${W - 10}" y2="${B}" stroke="#cfd3e3"/>` +
        `<path class="lifep" d="${d}" fill="none" stroke="#2b3990" stroke-width="5" stroke-linecap="round"/>` +
        `<line x1="${x(hl)}" y1="${y(50)}" x2="${x(hl)}" y2="${B}" stroke="#e2474a" stroke-width="2" stroke-dasharray="4 4"/>` +
        `<circle cx="${x(hl)}" cy="${y(50)}" r="7" fill="#e2474a"/><text x="${x(hl) + 12}" y="${y(50) - 8}" font-size="15" font-weight="800" fill="#e2474a">반토막</text>` +
        `<text x="${L}" y="${B + 20}" font-size="13" fill="#9096ad">출간</text><text x="${W - 10}" y="${B + 20}" text-anchor="end" font-size="13" fill="#9096ad">4년</text></svg>`;
    }
    const iv = $('vizIdle');
    if (iv) {
      const r = 58, c = 2 * Math.PI * r, f = F.model.idle_precision;
      iv.innerHTML = `<svg viewBox="0 0 160 160"><circle cx="80" cy="80" r="${r}" fill="none" stroke="#e9ecfb" stroke-width="22"/>` +
        `<circle class="ring" cx="80" cy="80" r="${r}" fill="none" stroke="#2b3990" stroke-width="22" stroke-dasharray="${c * f} ${c}" data-len="${c * f}" transform="rotate(-90 80 80)"/>` +
        `<text x="80" y="88" text-anchor="middle" font-size="24" font-weight="800" fill="#2b3990">적중</text></svg>`;
    }
  })();

  /* ---------- 문제 2: 부산도서관 vs 전국 ---------- */
  const P = F.peer;
  const mrow = (k, v, max, me, txt) =>
    `<div class="mrow"><span>${k}</span><span class="track"><span class="fill grow ${me ? 'me' : ''}" style="display:block;width:${Math.max(v / max * 100, 1.5)}%"></span></span><span class="v">${txt}</span></div>`;
  if ($('peerMini')) $('peerMini').innerHTML =
    '<p class="mhead">새로 들어온 책 중 기증 비율</p>' +
    mrow('부산도서관', P.busan_lib['기증 비율'], 0.6, true, pct(P.busan_lib['기증 비율'])) +
    mrow('전국 도서관', P.nat_med['기증 비율'], 0.6, false, pct(P.nat_med['기증 비율'])) +
    '<p class="mhead">1년 동안 정리(제적)한 비율</p>' +
    mrow('부산도서관', P.busan_lib['제적률'], 0.04, true, pct(P.busan_lib['제적률'], 1)) +
    mrow('전국 도서관', P.nat_med['제적률'], 0.04, false, pct(P.nat_med['제적률'], 1));

  /* ---------- 문제 3: 출간 후 연차별 권당 대출 ---------- */
  const maxPer = Math.max(...F.decay_cmp.map(r => r.multi_per));
  if ($('vbars')) $('vbars').innerHTML = F.decay_cmp.map((r, i) =>
    `<div class="vb"><span class="val">${r.multi_per.toFixed(2)}회</span><span class="col grow-v ${i >= 2 ? 'fade2' : (i === 1 ? 'fade' : '')}" style="height:${r.multi_per / maxPer * 180}px"></span><span class="yr">${r.age}년 차</span></div>`).join('');

  /* ---------- 원인: 계단 막대 (오즈비 × 100) ---------- */
  const OR = Object.fromEntries(F.logit.rows.map(r => [r.var + '=' + r.level, r.or]));
  const stair = (rows) => rows.map(([k, v]) => {
    const cls = v === 100 ? 'base' : (v < 20 ? 'low' : '');
    return `<div class="srow"><span class="k">${k}</span><span class="track"><span class="fill grow ${cls}" style="width:${Math.max(v, 6)}%">${v}</span></span></div>`;
  }).join('');
  set('halfLife2', F.half_life.toFixed(1));
  set('or6', Math.round(OR['복본=6권+'] * 100));
  (function () { const d = F.decay_cmp, a1 = d[0].multi_per, a4 = d[3].multi_per;
    set('c1', a1.toFixed(2)); set('c4', a4.toFixed(2)); set('cRatio', Math.round(a1 / a4));
    if ($('c4bar')) $('c4bar').style.width = (a4 / a1 * 100) + '%'; })();
  if ($('or6bar')) $('or6bar').style.width = Math.max(OR['복본=6권+'] * 100, 2) + '%';
  if ($('illBar')) $('illBar').style.width = (F.stat.ill_given / F.stat.ill_median * 100) + '%';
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
    if (slide.dataset.anim === 'ai3') {
      slide.querySelectorAll('.lifep').forEach(pth => { const L = pth.getTotalLength(); pth.style.strokeDasharray = L; anime({ targets: pth, strokeDashoffset: [L, 0], duration: 900, delay: 500, easing: 'easeOutCubic' }); });
      slide.querySelectorAll('.ring').forEach(rg => { const L = +rg.dataset.len, C = 2 * Math.PI * 58; anime({ targets: rg, strokeDasharray: [`0 ${C}`, `${L} ${C}`], duration: 1000, delay: 500, easing: 'easeOutCubic' }); });
    }
    if (slide.querySelector('#booksSvg')) {
      anime({ targets: slide.querySelectorAll('.bk10'), opacity: [0, 1], translateY: [16, 0], delay: anime.stagger(50, { start: 150 }), duration: 400, easing: 'easeOutCubic' });
      anime({ targets: slide.querySelectorAll('.b10-lab'), opacity: [0, 1], delay: anime.stagger(200, { start: 750 }), duration: 350, easing: 'linear' });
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
    ['0:00–0:12', '여러분, 도서관에서 보고 싶은 책을 검색하면 꼭 "대출 중"이었던 적 있으시죠? 저도 그게 늘 궁금했습니다. 그래서 오늘은 데이터로 그 이유를 찾고, 해결 방법까지 제안해 보겠습니다.'],
    ['0:12–0:27', '분석한 곳은 부산 대표도서관인 부산도서관입니다. 도서관 정보나루에서 장서·대출 데이터를 작년 12월과 올해 9월, 두 번 받아서 같은 책의 대출 수 차이로 최근 9개월 대출을 계산했습니다. 이걸로 쏠림 분석, 회귀분석, AI 예측을 했습니다.'],
    ['0:27–0:47', `결과부터 보시죠. 부산도서관 책을 10권으로 줄여 보면, 최근 9개월 동안 빌려진 책은 단 1권, 나머지 9권은 한 번도 안 빌려졌습니다. 그래서 대출 100건 중 ${loan98}건을 상위 10% 책이 가져갑니다. 대출이 소수의 책에 완전히 쏠려 있는 거죠.`],
    ['0:47–1:10', `이 쏠림이 두 가지 문제를 만듭니다. 첫째, 인기 책은 늘 없습니다. 1권뿐인 인기 책은 한 달에 ${(F.hot_mean / 9).toFixed(1)}번 빌려집니다. 한 번에 2주씩이니 한 달에 20일은 대출 중이고, 가면 3번 중 2번은 없는 겁니다. 둘째, 나머지 책은 쉽니다. ${(F.dead2y / 10000).toFixed(1)}만 권, 가진 책 2권 중 1권이 2년 넘게 한 번도 안 빌려졌습니다. 빌리고 싶은 책은 없고, 있는 책은 안 빌려지는 거죠.`],
    ['1:10–1:42', `그럼 왜 지금까지 못 풀었을까요? 많이 사면 될 것 같지만, 3권 이상 산 인기 신간도 4년 차엔 10권 중 ${Math.round(F.decay_cmp[3].multi_idle * 10)}권이 쉽니다. 다시 노는 책이 되는 거죠. 미리 사려 해도 인기는 ${F.half_life.toFixed(1)}년이면 절반으로 줄 만큼 짧은데, 공개 데이터는 '지금까지 총 몇 번'뿐이라 지금 뜨는 책이 안 보입니다. 다른 도서관에서 빌려오는 상호대차도 1년에 ${fmt(F.stat.ill_given)}권, 전국 보통 도서관의 9분의 1입니다. 결국 필요한 건 두 가지, 미리 알고, 함께 나누는 겁니다.`],
    ['1:42–2:12', `미리 아는 건 AI가 돕습니다. 작년 12월 데이터만 보고 9개월 뒤를 예측한 다음 실제 결과와 맞춰 봤습니다. AI가 몰릴 거라고 고른 책은 실제로 평균 ${F.model.hot_pred_mean.toFixed(1)}번, 보통 책보다 30배 넘게 빌려졌습니다. 인기가 식는 시점도 보이고, 안 빌려질 거라고 고른 ${Math.floor(F.model.idle_pred / 10000)}만 권은 ${pct(F.model.idle_precision, 1)}가 실제로 안 빌려졌습니다. AI는 목록을 만들고, 결정은 사서가 합니다.`],
    ['2:12–3:00', `함께 나누는 건 도서관 연결로 합니다. 부산의 도서관 177곳은 이미 책이음 회원증 하나로 이어져 있습니다. 여기에 AI 예측을 더해 네 단계를 제안합니다. 첫째, 예측 구입. 몰릴 책은 도서관마다 따로 사지 않고 부산 전체 수요만큼만 종이책과 전자책으로 삽니다. 둘째, 예측 분배. 수요가 예측된 도서관으로 미리 보냅니다. 셋째, 연결 대출. 책이 없는 도서관은 책이음과 책바다로 바로 이어 줍니다. 넷째, 다시 분배. 인기가 식으면 작은도서관으로 옮겨 한 번 더 읽히게 합니다. 지금 쉬는 여분 복본만 ${Math.floor(F.movable / 10000)}만 권이 넘습니다. 이렇게 하면 기다림과 중복 구입, 쉬는 책이 줄고, 한 권이 여러 도서관에서 읽힙니다.`],
    ['3:00–3:12', '따로 사는 도서관에서, 함께 나누는 도서관으로. AI로 예측하고, 도서관을 잇고, 함께 나누자는 것이 제 제안입니다. 감사합니다.'],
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
