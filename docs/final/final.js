/* 기말 발표 덱: 내비게이션 + 데이터 채우기 + 애니메이션 + 발표 대본 */
(function () {
  const F = window.FINAL;
  const $ = id => document.getElementById(id);
  const pct = (v, d = 0) => (v * 100).toFixed(d) + '%';
  const fmt = v => Math.round(v).toLocaleString('ko-KR');
  const get = path => path.split('.').reduce((o, k) => o[k], F);

  /* ---------- 데이터 채우기 ---------- */
  $('idlePct').textContent = pct(F.idle9);
  $('booksN').textContent = fmt(F.books);
  $('decayRate').textContent = pct(F.decay_rate);
  $('halfLife').textContent = F.half_life.toFixed(1);
  const ex = F.examples[0];
  $('example').innerHTML = `『${ex.title}』 ${ex.copies}권<br>지금까지 권당 <span class="ex-num">${Math.round(ex.per_total)}회</span> → 최근 9개월 권당 <span class="ex-num red">${ex.per_recent.toFixed(0)}회</span>`;
  $('buyPct').textContent = pct(F.stat.buy / F.stat.stock);
  $('buyDetail').textContent = `${fmt(F.stat.buy)}권 / ${fmt(F.stat.stock)}권 · 자료구입비 ${(F.stat.budget_2025 / 1e8).toFixed(0)}억 원`;
  $('localN').textContent = (F.stat.local / 10000).toFixed(0) + '만';
  $('weedN').textContent = fmt(F.stat.weed);
  $('idlePred').textContent = (F.model.idle_pred / 10000).toFixed(1) + '만';
  $('oneMean').textContent = F.model.one_mean.toFixed(2);
  $('trainN').textContent = fmt(F.model.train);
  $('testN').textContent = fmt(F.model.test);
  $('aucN').textContent = F.model.auc.toFixed(2);
  $('illN').textContent = fmt(F.stat.ill_given);
  $('illMed').textContent = fmt(F.stat.ill_median);

  // 1. 검색 결과 (실제로 1권뿐인데 9개월에 12번 넘게 빌려진 책 + 인기 신간)
  const titles = [['(흔한남매) 흔한게임', '최근 9개월 16회 · 1권'], ['who? special 페이커', '최근 9개월 17회 · 1권'],
                  ['안녕 자두야', '최근 9개월 16회 · 1권'], ['웃소 11', '최근 9개월 17회 · 1권']];
  $('results').innerHTML = titles.map(([t, s]) =>
    `<li><span class="title">${t}<small>${s}</small></span><span class="badge"><span class="ok">대출가능</span><span class="out">대출중</span></span></li>`).join('');

  // 2. 와플 (한 칸 = 등록 자료 1%)
  const idleCells = Math.round(F.idle9 * 100);
  $('waffle').innerHTML = Array.from({ length: 100 }, (_, i) => `<div class="cell ${i < idleCells ? 'idle' : ''}"></div>`).join('');

  // 3. 책장 (한 칸 = 같은 책 10권 중 최근 9개월에 빌려진 권수)
  $('shelves').innerHTML = F.decay.map(d => {
    const on = Math.round((1 - d.idle) * 10);
    let h = '';
    for (let i = 0; i < 10; i++) h += `<div class="spine grow-y ${i < on ? 'on' : ''}" style="height:${150 + ((i * 37) % 60)}px"></div>`;
    return `<div class="shelf-col"><div class="shelf-books">${h}</div><p class="shelf-year">출간 ${d.age}년 차</p>
      <p class="shelf-idle">10권 중 <b>${Math.round(d.idle * 10)}권</b> 쉼 · 권당 ${d.per.toFixed(2)}회</p></div>`;
  }).join('');

  // 7. 다섯 갈래 길
  (function () {
    let h = '';
    const ys = [20, 50, 80, 110, 140], labels = ['예약', '책이음', '책바다', '바로대출', '희망도서'];
    ys.forEach((y, i) => {
      h += `<path class="draw" d="M40,80 C300,80 380,${y} 700,${y} L1180,${y}" fill="none" stroke="${i === 2 ? '#e34948' : '#2a78d6'}" stroke-width="4" stroke-linecap="round"/>`;
      h += `<text class="fade-late" x="1200" y="${y + 6}" font-size="20" font-weight="700" fill="#1d2433" font-family="Pretendard">${labels[i]}</text>`;
    });
    h += `<circle cx="40" cy="80" r="12" fill="#1d2433"/>`;
    $('paths').innerHTML = h;
  })();

  /* ---------- 애니메이션 ---------- */
  function countUp(el, delay) {
    const v = get(el.dataset.key) * (el.dataset.pct ? 100 : 1);
    const dec = parseInt(el.dataset.dec || '0', 10);
    const o = { v: 0 };
    el.textContent = (0).toFixed(dec);
    anime({ targets: o, v, duration: 1500, delay, easing: 'easeOutExpo',
            update: () => { el.textContent = dec ? o.v.toFixed(dec) : fmt(o.v); } });
  }
  const special = {
    search(s) {
      const outs = s.querySelectorAll('.badge .out'), oks = s.querySelectorAll('.badge .ok');
      anime.set(outs, { opacity: 0, scale: 2.2 }); anime.set(oks, { opacity: 1 });
      anime({ targets: outs, opacity: 1, scale: 1, delay: anime.stagger(450, { start: 1000 }), duration: 380, easing: 'easeOutBack' });
      anime({ targets: oks, opacity: 0, delay: anime.stagger(450, { start: 1050 }), duration: 200, easing: 'linear' });
    },
    waffle(s) {
      const cells = s.querySelectorAll('.cell'), idle = s.querySelectorAll('.cell.idle');
      anime.set(cells, { scale: 0, backgroundColor: '#2a78d6' });
      anime({ targets: cells, scale: 1, delay: anime.stagger(14, { grid: [10, 10], from: 'first' }), duration: 450, easing: 'easeOutBack' });
      anime({ targets: idle, backgroundColor: ['#2a78d6', '#cfc8ba'], delay: anime.stagger(14, { start: 1500 }), duration: 350, easing: 'easeOutQuad' });
    },
    shelves(s) {
      const sp = s.querySelectorAll('.spine');
      anime.set(sp, { scaleY: 0 });
      anime({ targets: sp, scaleY: 1, delay: anime.stagger(18, { start: 500 }), duration: 600, easing: 'easeOutQuart' });
      // 빌려진 권만 파란색으로 (변형 대신 색으로 강조해 scaleY와 충돌하지 않게)
      const on = s.querySelectorAll('.spine.on');
      anime.set(on, { backgroundColor: '#d9d2c4' });
      anime({ targets: on, backgroundColor: '#2a78d6', delay: anime.stagger(90, { start: 1500 }), duration: 450, easing: 'easeOutQuad' });
    },
    closing(s) {
      s.querySelectorAll('path.draw').forEach((p, i) => {
        const L = p.getTotalLength();
        p.style.strokeDasharray = L;
        anime({ targets: p, strokeDashoffset: [L, 0], duration: 1300, delay: 500 + i * 160, easing: 'easeInOutQuart' });
      });
      const t = s.querySelectorAll('.fade-late');
      anime.set(t, { opacity: 0 });
      anime({ targets: t, opacity: 1, delay: anime.stagger(160, { start: 1500 }), duration: 500, easing: 'linear' });
    },
  };
  function play(slide) {
    anime.remove(slide.querySelectorAll('*'));
    const rise = slide.querySelectorAll('.rise');
    anime.set(rise, { opacity: 0, translateY: 24 });
    anime({ targets: rise, opacity: 1, translateY: 0, delay: anime.stagger(110, { start: 80 }), duration: 700, easing: 'easeOutCubic' });
    slide.querySelectorAll('.count').forEach((el, i) => countUp(el, 500 + i * 200));
    if (special[slide.dataset.anim]) special[slide.dataset.anim](slide);
  }

  /* ---------- 발표 대본 (약 3분 30초) ---------- */
  const NOTES = [
    ['0:00–0:15', '도서관에서 책을 찾다가 "대출 중"만 본 적 있으시죠? 왜 하필 내가 찾는 책만 항상 없을까요? 부산도서관 데이터로 답해 보겠습니다.'],
    ['0:15–0:50', `부산도서관 책 60만여 권 중, 최근 9개월 동안 한 번이라도 빌려진 책은 ${pct(1 - F.idle9)}뿐입니다. 그리고 상위 10% 책이 전체 대출의 ${pct(F.top10)}를 차지했습니다. 1권뿐인데 9개월에 12번 넘게 빌려진 책도 ${F.hot}종이나 됩니다. 2주씩 빌려준다면 절반 넘게 '대출 중'이었다는 뜻이죠. 책이 없는 게 아니라, 모두가 같은 책을 찾고 있는 겁니다.`],
    ['0:50–1:25', `그럼 인기 책을 많이 사면 되지 않을까요? 인기 신간을 3권 넘게 산 경우를 보면, 출간 1년 차엔 10권 중 ${10 - Math.round(F.decay[0].idle * 10)}권이 빌려지지만 4년 차엔 10권 중 ${Math.round(F.decay[3].idle * 10)}권이 쉽니다. 이용은 매년 ${pct(F.decay_rate)}씩 줄어 1년 남짓이면 반토막입니다. 『${ex.title}』도 지금까지 권당 ${Math.round(ex.per_total)}번 빌려졌지만 최근 9개월엔 ${ex.per_recent.toFixed(0)}번뿐입니다.`],
    ['1:25–1:55', `게다가 도서관은 서점이 아닙니다. 1년에 새로 사는 책은 전체의 ${pct(F.stat.buy / F.stat.stock)}뿐이고, 여러 분야를 고르게 모아야 합니다. 실제로 부산도서관은 비슷한 주제의 책이 이미 많으면 희망도서도 사지 않습니다. 지역 자료를 지키는 역할도 있고, 세금으로 산 책이라 쉽게 버릴 수도 없습니다.`],
    ['1:55–2:35', `그래서 필요한 게 데이터입니다. 작년 12월 데이터로 앞으로 9개월을 예측하는 AI 모델을 만들어 실제 결과와 비교했습니다. 안 빌려질 거라 예측한 ${(F.model.idle_pred / 10000).toFixed(0)}만 권은 ${pct(F.model.idle_precision, 1)}가 실제로 안 빌려졌고, 많이 빌려질 거라 예측한 300권은 실제로 평균 ${F.model.hot_pred_mean.toFixed(0)}번 가까이 빌려졌습니다. 쉴 책은 작은도서관으로 보내고, 몰릴 책은 복본이나 전자책으로 미리 준비할 수 있다는 뜻입니다.`],
    ['2:35–3:15', `그럼 우리는 뭘 할 수 있을까요? 대출 중이면 예약하세요. 문자가 오면 24시간 대출기에서 찾을 수 있습니다. 책이음 회원증 하나면 부산 177개 도서관을 쓸 수 있고, 책바다를 쓰면 전국 도서관 책을 1,700원에 받아 볼 수 있습니다. 서점에서 바로 빌리는 지역서점 바로대출, 사 달라고 요청하는 희망도서도 있습니다. 특히 책바다는 작년 부산도서관에서 ${fmt(F.stat.ill_given)}권밖에 쓰이지 않았습니다. 몰라서 못 쓰는 서비스입니다.`],
    ['3:15–3:30', '찾는 책이 없을 때, 길은 다섯 개 있습니다. 도서관은 데이터로 책을 사고, 돌리고, 나누고, 우리는 그 길을 쓰면 됩니다. 감사합니다.'],
  ];

  /* ---------- 내비게이션 ---------- */
  const slides = [...document.querySelectorAll('.slide')];
  const stage = $('stage');
  let cur = -1, t0 = null, tick = null;
  slides.forEach((s, i) => { if (i) s.dataset.no = String(i + 1).padStart(2, '0'); });
  const fit = () => { stage.style.transform = `translate(-50%, -50%) scale(${Math.min(innerWidth / 1600, innerHeight / 900)})`; };
  function showNotes() {
    $('notesTitle').textContent = `${cur + 1} / ${slides.length}`;
    $('notesTime').textContent = NOTES[cur][0];
    $('notesBody').textContent = NOTES[cur][1];
  }
  function go(i) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    if (i === cur) return;
    if (cur >= 0) slides[cur].classList.remove('active');
    cur = i;
    slides[i].classList.add('active');
    $('counter').textContent = `${i + 1} / ${slides.length}`;
    $('progress').style.width = `${(i + 1) / slides.length * 100}%`;
    history.replaceState(null, '', `#${i + 1}`);
    showNotes();
    if (i === 1 && t0 === null) startTimer();
    play(slides[i]);
  }
  function startTimer() {
    t0 = Date.now();
    clearInterval(tick);
    tick = setInterval(() => {
      const s = Math.floor((Date.now() - t0) / 1000);
      $('timer').textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
    }, 500);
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
