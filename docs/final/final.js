/* 기말 발표 덱: 대출 쏠림 → 문제 → 장서정책 제안 → A/B 검증 */
(function () {
  const F = window.FINAL;
  const $ = id => document.getElementById(id);
  const pct = (v, d = 0) => (v * 100).toFixed(d) + '%';
  const fmt = v => Math.round(v).toLocaleString('ko-KR');
  const man = v => (v / 10000).toFixed(1) + '만';
  const get = path => path.split('.').reduce((o, k) => o[k], F);
  const set = (id, v) => { const el = $(id); if (el) el.textContent = v; };
  const bar = (w, cls = '') => `<span class="bar"><span class="bar-fill ${cls}" style="width:${Math.max(w, 0.4)}%"></span></span>`;

  /* ---------- 숫자 채우기 ---------- */
  set('idlePct', pct(F.idle9));
  set('booksN', fmt(F.books));
  set('hotN', fmt(F.hot));
  set('deadN', man(F.dead2y));
  set('idle4', Math.round(F.decay_cmp[3].multi_idle * 10));
  set('hotMean', F.model.hot_pred_mean.toFixed(1));
  set('movableN', man(F.movable));
  set('idlePrec', pct(F.model.idle_precision, 1));
  set('idlePred', man(F.model.idle_pred));
  set('trainN', fmt(F.model.train));
  set('testN', fmt(F.model.test));
  set('logitN', fmt(F.logit.n));
  const OR = Object.fromEntries(F.logit.rows.map(r => [r.var + '=' + r.level, r.or]));
  set('or6', OR['복본=6권+'].toFixed(2) + '배');
  set('orOld', OR['책나이=11~20년'].toFixed(2) + '배');

  /* ---------- 표 1: 대출 횟수 구간 ---------- */
  $('t1').innerHTML = '<tr><th>최근 9개월 대출</th><th>장서 비중</th><th>대출 비중</th></tr>' + F.bands.map(b =>
    `<tr><td>${b.band}</td><td class="num">${bar(b.stock * 100, 'gray')}${pct(b.stock, 1)}</td>` +
    `<td class="num">${bar(b.loan * 100, 'blue')}${pct(b.loan, 1)}</td></tr>`).join('');

  /* ---------- 표 2: 복본 감쇠 ---------- */
  $('t2').innerHTML = '<tr><th>출간 후</th><th>3권 이상 산 책</th><th>1권만 산 책</th></tr>' + F.decay_cmp.map(r =>
    `<tr><td>${r.age}년 차</td><td class="num"><b>${r.multi_per.toFixed(2)}회</b> <span class="${r.multi_idle > 0.85 ? 'red' : 'muted'}">(쉼 ${pct(r.multi_idle)})</span></td>` +
    `<td class="num">${r.single_per.toFixed(2)}회 <span class="muted">(쉼 ${pct(r.single_idle)})</span></td></tr>`).join('');

  /* ---------- 표 3: 비교 ---------- */
  const P = F.peer, rows3 = [['장서 회전율', v => v.toFixed(2), false], ['기증 비율', v => pct(v), true],
                             ['제적률', v => pct(v, 1), true], ['상호대차 제공 (권)', v => fmt(v), true]];
  $('t3').innerHTML = '<tr><th>지표</th><th>부산도서관</th><th>부산 중앙값</th><th>전국 중앙값</th></tr>' + rows3.map(([k, f, hl]) => {
    const key = k.replace(' (권)', '');
    return `<tr><td>${k}</td><td class="num ${hl ? 'hl' : ''}"><b>${f(P.busan_lib[key])}</b></td><td class="num">${f(P.busan_med[key])}</td><td class="num">${f(P.nat_med[key])}</td></tr>`;
  }).join('');

  /* ---------- 표 4: 로지스틱 회귀 ---------- */
  const scale = v => Math.log10(v) / 1.3 * 50;   // 오즈비 0.05~20 → 막대 -50~+50%
  $('t4').innerHTML = '<tr><th>요인</th><th>비교 범주 (기준)</th><th>오즈비</th><th class="orbar-h"><span>낮아짐</span><span>1</span><span>높아짐</span></th></tr>' +
    F.logit.rows.map(r => {
      const base = { '책나이': '출간 1~2년', '복본': '1권', '이용대상': '교양서' }[r.var];
      const w = Math.abs(scale(r.or));
      const side = r.or >= 1 ? `left:50%;width:${w}%` : `left:${50 - w}%;width:${w}%`;
      return `<tr><td>${{ '책나이': '책 나이', '복본': '복본 수', '이용대상': '이용대상' }[r.var]}</td><td>${r.level} <span class="muted">(${base})</span></td>` +
        `<td class="num"><b class="${r.or >= 1 ? 'blue' : 'red'}">${r.or.toFixed(2)}</b></td>` +
        `<td class="orbar"><span class="mid"></span><span class="orfill ${r.or >= 1 ? 'up' : 'down'}" style="${side}"></span></td></tr>`;
    }).join('');
  set('t4note', `n = ${fmt(F.logit.n)} · AUC ${F.logit.auc.toFixed(2)} · 오즈비가 1보다 작으면 기준보다 빌려질 가능성이 낮음`);

  /* ---------- 표 5: AI 성능 ---------- */
  const M = F.model_cmp;
  $('t5').innerHTML = '<tr><th>지표</th><th>단순 계산 (지금까지 월평균 × 9)</th><th>AI 모델</th><th>활용 결과</th></tr>' +
    `<tr><td>평균 오차</td><td class="num">${M.naive.mae.toFixed(2)}회</td><td class="num hl"><b>${M.model.mae.toFixed(2)}회</b></td><td>쉴 책으로 고른 ${man(F.model.idle_pred)}권 중 <b>${pct(F.model.idle_precision, 1)}</b>가 실제로 0회</td></tr>` +
    `<tr><td>대출 여부 AUC</td><td class="num">${M.naive.auc.toFixed(2)}</td><td class="num hl"><b>${M.model.auc.toFixed(2)}</b></td><td>몰릴 책으로 고른 1권짜리 300권, 실제 평균 <b>${F.model.hot_pred_mean.toFixed(1)}회</b></td></tr>` +
    `<tr><td>상위 1% 인기 도서 적중</td><td class="num">${pct(M.naive.top1)}</td><td class="num hl"><b>${pct(M.model.top1)}</b></td><td class="muted">(1권짜리 책 평균 ${F.model.one_mean.toFixed(2)}회)</td></tr>`;

  /* ---------- 표 6: A/B 실험 설계 ---------- */
  $('t6').innerHTML = '<tr><th>실험</th><th>A (현재 방식)</th><th>B (제안 방식)</th><th>측정</th><th>필요 규모</th></tr>' +
    `<tr><td><b>① 스마트 복본</b><br><span class="muted">제안 ①·②</span></td><td>인기 신간 종이책 3권</td><td class="b">종이책 1권 + 전자책·상호대차</td>` +
    `<td>권당 대출 · 예약 대기일 · 대출 1회당 비용</td><td class="num"><b class="big-n">${fmt(F.ab_copy.n_titles_per_group)}</b>종씩<br><span class="muted">1년 · 권당 대출 30% 차이</span></td></tr>` +
    `<tr><td><b>② 쉬는 책 다시 보여 주기</b><br><span class="muted">제안 ③</span></td><td>서가에 그대로</td><td class="b">추천 서가 + 온라인 추천</td>` +
    `<td>3개월 대출률 (지금 ${pct(F.ab_wake.p0, 2)} → 3배?)</td><td class="num"><b class="big-n">${fmt(F.ab_wake.n_per_group)}</b>권씩<br><span class="muted">3개월 · 후보 ${man(F.model.idle_pred)}권 중 일부</span></td></tr>`;

  /* ---------- 1번 검색 화면 · 2번 와플 · 7번 경로 ---------- */
  const titles = [['(흔한남매) 흔한게임', '최근 9개월 16회 · 1권'], ['who? special 페이커', '최근 9개월 17회 · 1권'],
                  ['안녕 자두야', '최근 9개월 16회 · 1권'], ['웃소 11', '최근 9개월 17회 · 1권']];
  $('results').innerHTML = titles.map(([t, s]) =>
    `<li><span class="title">${t}<small>${s}</small></span><span class="badge"><span class="ok">대출가능</span><span class="out">대출중</span></span></li>`).join('');
  const idleCells = Math.round(F.idle9 * 100);
  $('waffle').innerHTML = Array.from({ length: 100 }, (_, i) => `<div class="cell ${i < idleCells ? 'idle' : ''}"></div>`).join('');
  (function () {
    let h = '';
    const ys = [40, 80, 120], labels = ['빌리고', '돌리고', '관리한다'];
    ys.forEach((y, i) => {
      h += `<path class="draw" d="M40,80 C300,80 380,${y} 700,${y} L1180,${y}" fill="none" stroke="#2a78d6" stroke-width="5" stroke-linecap="round"/>`;
      h += `<text class="fade-late" x="1200" y="${y + 7}" font-size="24" font-weight="700" fill="#1d2433" font-family="Pretendard">${labels[i]}</text>`;
    });
    h += '<circle cx="40" cy="80" r="13" fill="#1d2433"/>';
    $('paths').innerHTML = h;
  })();

  /* ---------- 애니메이션 ---------- */
  function countUp(el, delay) {
    const v = get(el.dataset.key) * (el.dataset.pct ? 100 : 1), dec = parseInt(el.dataset.dec || '0', 10), o = { v: 0 };
    el.textContent = (0).toFixed(dec);
    anime({ targets: o, v, duration: 1500, delay, easing: 'easeOutExpo', update: () => { el.textContent = dec ? o.v.toFixed(dec) : fmt(o.v); } });
  }
  const special = {
    search(s) {
      const outs = s.querySelectorAll('.badge .out'), oks = s.querySelectorAll('.badge .ok');
      anime.set(outs, { opacity: 0, scale: 2.2 }); anime.set(oks, { opacity: 1 });
      anime({ targets: outs, opacity: 1, scale: 1, delay: anime.stagger(400, { start: 900 }), duration: 380, easing: 'easeOutBack' });
      anime({ targets: oks, opacity: 0, delay: anime.stagger(400, { start: 950 }), duration: 200, easing: 'linear' });
    },
    waffle(s) {
      const cells = s.querySelectorAll('.cell'), idle = s.querySelectorAll('.cell.idle');
      anime.set(cells, { scale: 0, backgroundColor: '#2a78d6' });
      anime({ targets: cells, scale: 1, delay: anime.stagger(12, { grid: [10, 10], from: 'first' }), duration: 450, easing: 'easeOutBack' });
      anime({ targets: idle, backgroundColor: ['#2a78d6', '#cfc8ba'], delay: anime.stagger(12, { start: 1300 }), duration: 350, easing: 'easeOutQuad' });
    },
    closing(s) {
      s.querySelectorAll('path.draw').forEach((p, i) => {
        const L = p.getTotalLength();
        p.style.strokeDasharray = L;
        anime({ targets: p, strokeDashoffset: [L, 0], duration: 1300, delay: 500 + i * 200, easing: 'easeInOutQuart' });
      });
      const t = s.querySelectorAll('.fade-late');
      anime.set(t, { opacity: 0 });
      anime({ targets: t, opacity: 1, delay: anime.stagger(200, { start: 1500 }), duration: 500, easing: 'linear' });
    },
  };
  function play(slide) {
    anime.remove(slide.querySelectorAll('*'));
    const rise = slide.querySelectorAll('.rise');
    anime.set(rise, { opacity: 0, translateY: 24 });
    anime({ targets: rise, opacity: 1, translateY: 0, delay: anime.stagger(110, { start: 80 }), duration: 700, easing: 'easeOutCubic' });
    const bars = slide.querySelectorAll('.bar-fill, .orfill');
    anime.set(bars, { scaleX: 0 });
    anime({ targets: bars, scaleX: 1, delay: anime.stagger(60, { start: 700 }), duration: 800, easing: 'easeOutQuart' });
    slide.querySelectorAll('.count').forEach((el, i) => countUp(el, 500 + i * 200));
    if (special[slide.dataset.anim]) special[slide.dataset.anim](slide);
  }

  /* ---------- 발표 대본 (약 3분 20초) ---------- */
  const top2 = F.bands.slice(4).reduce((a, b) => ({ s: a.s + b.stock, l: a.l + b.loan }), { s: 0, l: 0 });
  const NOTES = [
    ['0:00–0:10', '도서관에서 찾는 책이 늘 "대출 중"이었던 경험, 있으시죠? 그 이유를 부산도서관 데이터로 찾아봤습니다.'],
    ['0:10–0:40', `부산도서관 장서 60만여 권의 최근 9개월 대출을 분석해 보니, ${pct(F.idle9)}는 한 번도 빌려지지 않았고 대출의 ${pct(F.top10)}가 상위 10% 책에 몰려 있었습니다. 표 1처럼 장서의 ${pct(top2.s, 1)}밖에 안 되는 책이 대출의 ${pct(top2.l)}를 만듭니다. 대출이 심하게 쏠려 있는 겁니다.`],
    ['0:40–1:15', `이 쏠림은 세 가지 문제를 만듭니다. 첫째, 이용자에겐 인기 책이 늘 없습니다. 1권뿐인데 늘 대출 중인 책이 ${F.hot}종입니다. 둘째, 도서관엔 쉬는 책이 쌓입니다. 2년 넘게 안 빌려진 책이 ${(F.dead2y / 10000).toFixed(0)}만 권인데, 표 3처럼 기증은 전국 중앙값의 ${Math.round(P.busan_lib['기증 비율'] / P.nat_med['기증 비율'])}배로 들어오고 제적은 0권입니다. 셋째, 그렇다고 인기 책을 많이 사면, 표 2처럼 4년 뒤엔 10권 중 ${Math.round(F.decay_cmp[3].multi_idle * 10)}권이 쉽니다. 1권만 산 책보다 훨씬 빨리 식죠.`],
    ['1:15–1:45', `회귀분석으로 다른 조건을 같게 놓고 봐도, 책이 오래될수록, 같은 책이 많을수록 각 권이 빌려질 가능성은 크게 떨어집니다. 같은 책을 6권 이상 가진 경우 각 권은 1권짜리의 ${OR['복본=6권+'].toFixed(2)}배입니다. 많이 사는 건 답이 아닙니다.`],
    ['1:45–2:40', `그래서 세 가지 장서정책을 제안합니다. 첫째, 쏠린 수요는 빌려서 흡수합니다. 인기 신간은 종이책 2권까지만 사고, 예약이 몰리면 전자책, 책바다, 서점 바로대출로 대응합니다. 둘째, 쏠림이 끝나면 돌립니다. 2년 차 여분 복본은 작은도서관으로 보냅니다. 지금 쉬는 여분 복본만 ${(F.movable / 10000).toFixed(0)}만 권입니다. 셋째, 쉬는 책은 관리합니다. 기증 기준을 만들고 매년 점검해, 다시 보여 주고 그래도 안 읽히면 기준을 공개하고 이관합니다. 이 대상을 고르는 데 AI를 씁니다. 표 5처럼 9개월 뒤를 예측했더니 단순 계산보다 오차가 3분의 1로 줄었고, 쉴 책은 ${pct(F.model.idle_precision, 1)} 맞혔습니다.`],
    ['2:40–3:10', `물론 바로 바꾸지 않고 A/B 테스트로 검증합니다. 인기 신간 ${fmt(F.ab_copy.n_titles_per_group)}종씩을 종이책 3권과 1권+전자책으로 나눠 1년간 비교하고, 쉬는 책 ${fmt(Math.round(F.ab_wake.n_per_group / 100) * 100)}권씩을 그대로 둔 그룹과 다시 보여 준 그룹으로 나눠 3개월간 비교합니다. 효과가 확인된 것만 정책에 넣습니다.`],
    ['3:10–3:20', '많이 갖는 도서관에서, 잘 순환하는 도서관으로. 감사합니다.'],
  ];

  /* ---------- 내비게이션 ---------- */
  const slides = [...document.querySelectorAll('.slide')];
  const stage = $('stage');
  let cur = -1, t0 = null, tick = null;
  slides.forEach((s, i) => { if (i) s.dataset.no = String(i + 1).padStart(2, '0'); });
  const fit = () => { stage.style.transform = `translate(-50%, -50%) scale(${Math.min(innerWidth / 1600, innerHeight / 900)})`; };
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
  addEventListener('resize', fit);
  fit();
  const start = parseInt((location.hash || '#1').slice(1), 10) - 1;
  go(isNaN(start) ? 0 : start);
  window.deck = { go, count: slides.length, notes: NOTES };
})();
