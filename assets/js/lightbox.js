/* 본문 그림을 누르면 전체 화면으로 크게 본다.
   누른 그림 자리에서 화면 가운데로 커지며 나타나고, 닫을 때는 제자리로 줄어들며 사라진다.
   뒤 화면은 밝게 흐려지고, 그림 아래에 설명과 출처, 오른쪽 위에 닫기 버튼을 둔다. */
(function () {
  var imgs = document.querySelectorAll('.post-content figure img');
  if (!imgs.length) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EASE = 'cubic-bezier(0.2, 0.8, 0.2, 1)', DUR = 420;

  var box = document.createElement('div');
  box.className = 'lb'; box.hidden = true;
  box.innerHTML = '<button type="button" class="lb-x" aria-label="닫기"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/></svg></button><div class="lb-fig"><img class="lb-img" alt=""><div class="lb-cap"></div><div class="lb-credit"></div></div>';
  document.body.appendChild(box);
  var big = box.querySelector('.lb-img'), cap = box.querySelector('.lb-cap'),
      credit = box.querySelector('.lb-credit'), xbtn = box.querySelector('.lb-x');
  var current = null, busy = false;

  function flip(from, to) {   // 누른 그림 자리(from)에서 큰 그림 자리(to)로 옮기는 변형
    var s = from.width / to.width;
    var dx = (from.left + from.width / 2) - (to.left + to.width / 2);
    var dy = (from.top + from.height / 2) - (to.top + to.height / 2);
    return 'translate(' + dx + 'px,' + dy + 'px) scale(' + s + ')';
  }
  function fade(el, a, b, delay) {
    return el.animate([{ opacity: a }, { opacity: b }], { duration: DUR * 0.7, delay: delay || 0, easing: 'ease', fill: 'both' });
  }

  function open(img) {
    if (busy) return;
    current = img;
    var pic = img.closest('picture'), fig = img.closest('figure');
    var src = img.currentSrc || img.src;
    var wide = pic && pic.querySelector('img');   // 지도처럼 화면 크기별 그림이 있으면 큰 그림을 쓴다
    if (wide && wide.getAttribute('src')) src = wide.getAttribute('src');
    big.src = src; big.alt = img.alt || '';
    cap.textContent = ''; credit.innerHTML = '';
    var fc = fig && fig.querySelector('figcaption');
    if (fc) {
      var c = fc.cloneNode(true), cr = c.querySelector('.credit');
      if (cr) { cr.remove(); credit.innerHTML = cr.innerHTML; credit.querySelectorAll('a').forEach(function (a) { a.target = '_blank'; a.rel = 'noopener'; }); }
      cap.textContent = c.textContent.trim();
    }
    box.hidden = false; document.documentElement.classList.add('lb-open');
    if (reduce || !big.animate) return;
    busy = true;
    box.style.opacity = '0';
    var go = function () {
      box.style.opacity = '';
      var from = img.getBoundingClientRect(), to = big.getBoundingClientRect();
      fade(box, 0, 1);
      fade(cap, 0, 1, DUR * 0.45); fade(credit, 0, 1, DUR * 0.45); fade(xbtn, 0, 1, DUR * 0.45);
      var a = big.animate([{ transform: flip(from, to), opacity: 0.6 }, { transform: 'none', opacity: 1 }], { duration: DUR, easing: EASE });
      a.onfinish = a.oncancel = function () { busy = false; };
    };
    (big.decode ? big.decode() : Promise.resolve()).then(go, go);
  }

  function close() {
    if (busy || box.hidden) return;
    var done = function () {
      box.hidden = true; big.src = ''; document.documentElement.classList.remove('lb-open'); busy = false;
      [box, cap, credit, xbtn].forEach(function (el) { el.getAnimations && el.getAnimations().forEach(function (an) { an.cancel(); }); });
    };
    if (reduce || !big.animate || !current) return done();
    busy = true;
    var from = current.getBoundingClientRect(), to = big.getBoundingClientRect();
    fade(cap, 1, 0); fade(credit, 1, 0); fade(xbtn, 1, 0);
    fade(box, 1, 0, DUR * 0.25);
    var a = big.animate([{ transform: 'none', opacity: 1 }, { transform: flip(from, to), opacity: 0.4 }], { duration: DUR * 0.85, easing: EASE, fill: 'forwards' });
    a.onfinish = a.oncancel = done;
  }

  // 크게 봐도 달라지는 게 없는 그림(잘리지 않았고 크기도 거의 같은 그림)은 누를 수 없게 둔다
  function worth(img) {
    var r = img.getBoundingClientRect(), nw = img.naturalWidth, nh = img.naturalHeight;
    if (!nw || !nh || !r.width) return false;
    var cropped = (nh / nw) > (r.height / r.width) * 1.03;
    var bigW = Math.min(nw, window.innerWidth - 40, window.innerHeight * 0.78 * nw / nh);
    return cropped || bigW > r.width * 1.15;
  }
  function mark() { imgs.forEach(function (img) { img.classList.toggle('lb-zoom', worth(img)); }); }
  imgs.forEach(function (img) {
    if (!img.complete) img.addEventListener('load', mark);
    img.addEventListener('click', function () { if (img.classList.contains('lb-zoom')) open(img); });
  });
  mark();
  window.addEventListener('resize', mark);
  box.addEventListener('click', function (e) {
    if (e.target.closest('.lb-credit a')) return;
    if (e.target === box || e.target.closest('.lb-x') || e.target.closest('.lb-fig')) close();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
})();
