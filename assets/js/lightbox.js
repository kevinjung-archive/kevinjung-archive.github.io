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
  box.innerHTML = '<div class="lb-bg"></div><button type="button" class="lb-x" aria-label="닫기"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/></svg></button><div class="lb-fig"><img class="lb-img" alt=""><div class="lb-cap"></div><div class="lb-credit"></div></div>';
  document.body.appendChild(box);
  var big = box.querySelector('.lb-img'), cap = box.querySelector('.lb-cap'),
      credit = box.querySelector('.lb-credit'), xbtn = box.querySelector('.lb-x'), bg = box.querySelector('.lb-bg');
  var current = null, busy = false;

  function flip(from, to) {   // 누른 그림 자리(from)에서 큰 그림 자리(to)로 옮기는 변형
    var s = from.width / to.width;
    var dx = (from.left + from.width / 2) - (to.left + to.width / 2);
    var dy = (from.top + from.height / 2) - (to.top + to.height / 2);
    return 'translate(' + dx + 'px,' + dy + 'px) scale(' + s + ')';
  }
  function clipFor(from, to) {   // 본문에서 위아래를 잘라 보인 그림이면, 같은 부분만 보이도록 잘라서 시작한다
    var s = from.width / to.width, visH = from.height / s, extra = Math.max(0, to.height - visH);
    var top = extra * 0.3, bottom = extra * 0.7, rad = 24 / s;
    return 'inset(' + top + 'px 0px ' + bottom + 'px 0px round ' + rad + 'px)';
  }
  function fade(el, a, b, delay, dur) {   // 나타날 때는 끝나면 CSS에 맡기고, 사라질 때는 끝 상태를 붙든다
    return el.animate([{ opacity: a }, { opacity: b }], { duration: dur || DUR * 0.7, delay: delay || 0, easing: 'ease', fill: b ? 'backwards' : 'forwards' });
  }

  function open(img) {
    if (busy) return;
    current = img;
    var pic = img.closest('picture'), fig = img.closest('figure');
    var src = img.currentSrc || img.src;
    var wide = pic && pic.querySelector('img');   // 지도처럼 화면 크기별 그림이 있으면 큰 그림을 쓴다
    if (wide && wide.getAttribute('src')) src = wide.getAttribute('src');
    if (wide && wide.dataset.full) src = wide.dataset.full;   // 확대용 고해상도 그림이 따로 있으면 그것을 쓴다
    else if (img.dataset.full) src = img.dataset.full;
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
    bg.style.opacity = '0'; big.style.opacity = '0';
    var go = function () {
      bg.style.opacity = ''; big.style.opacity = '';
      var from = img.getBoundingClientRect(), to = big.getBoundingClientRect();
      fade(bg, 0, 1, 0, 160);   // 그림이 움직이기 전에 뒤 화면부터 빠르게 흐린다
      fade(cap, 0, 1, DUR * 0.45); fade(credit, 0, 1, DUR * 0.45); fade(xbtn, 0, 1, DUR * 0.45);
      img.style.visibility = 'hidden';   // 본문의 그림은 잠시 숨겨 두 장이 겹쳐 보이지 않게
      var a = big.animate([
        { transform: flip(from, to), clipPath: clipFor(from, to) },
        { transform: 'none', clipPath: 'inset(0px 0px 0px 0px round 24px)' }
      ], { duration: DUR, easing: EASE });
      a.onfinish = a.oncancel = function () { busy = false; };
    };
    (big.decode ? big.decode() : Promise.resolve()).then(go, go);
  }

  function close() {
    if (busy || box.hidden) return;
    resetZoom();
    var done = function () {
      if (current) current.style.visibility = '';
      box.hidden = true; big.src = ''; document.documentElement.classList.remove('lb-open'); busy = false;
      [bg, big, cap, credit, xbtn].forEach(function (el) { el.getAnimations && el.getAnimations().forEach(function (an) { an.cancel(); }); });
    };
    if (reduce || !big.animate || !current) return done();
    busy = true;
    var from = current.getBoundingClientRect(), to = big.getBoundingClientRect();
    fade(cap, 1, 0); fade(credit, 1, 0); fade(xbtn, 1, 0);
    fade(bg, 1, 0, DUR * 0.25);
    var a = big.animate([
      { transform: 'none', clipPath: 'inset(0px 0px 0px 0px round 24px)' },
      { transform: flip(from, to), clipPath: clipFor(from, to) }
    ], { duration: DUR * 0.85, easing: EASE, fill: 'forwards' });
    a.onfinish = a.oncancel = done;
  }


  // ---- 확대·축소와 이동: 두 손가락 벌리기, 두 번 탭, 마우스 휠, 끌기 ----
  var zs = 1, tx = 0, ty = 0, pts = new Map(), start = null, moved = false, lastTap = 0, tapTimer = null;
  var MAX = 5;
  function apply(anim) {
    big.style.transition = anim ? 'transform 260ms cubic-bezier(0.2, 0.8, 0.2, 1)' : 'none';
    big.style.transform = (zs === 1 && !tx && !ty) ? '' : 'translate(' + tx + 'px,' + ty + 'px) scale(' + zs + ')';
    box.classList.toggle('lb-zoomed', zs > 1.01);
  }
  function resetZoom() { zs = 1; tx = ty = 0; big.style.transition = 'none'; big.style.transform = ''; box.classList.remove('lb-zoomed'); }
  function base() {   // 확대하지 않았을 때 그림의 자리(가운데)와 크기. 변형의 영향을 받지 않는 배치 값으로 잰다
    var w = big.offsetWidth, h = big.offsetHeight, op = big.offsetParent || box, r = op.getBoundingClientRect();
    return { cx: r.left + big.offsetLeft + w / 2, cy: r.top + big.offsetTop + h / 2, w: w, h: h };
  }
  function clamp() {   // 그림이 화면보다 크면 가장자리가 화면 안으로 들어오지 않게, 작으면 제자리에
    if (zs <= 1) { tx = ty = 0; return; }
    var b = base(), W = window.innerWidth, H = window.innerHeight, sw = b.w * zs, sh = b.h * zs;
    tx = sw > W ? Math.max(W - sw / 2 - b.cx, Math.min(sw / 2 - b.cx, tx)) : 0;
    ty = sh > H ? Math.max(H - sh / 2 - b.cy, Math.min(sh / 2 - b.cy, ty)) : 0;
  }
  function zoomAt(px, py, ns, anim) {   // 화면의 (px, py) 지점을 붙든 채로 배율을 ns로
    ns = Math.max(1, Math.min(MAX, ns));
    var b = base();
    var ux = (px - b.cx - tx) / zs, uy = (py - b.cy - ty) / zs;
    zs = ns; tx = px - b.cx - ux * zs; ty = py - b.cy - uy * zs;
    clamp(); apply(anim);
  }
  big.style.touchAction = 'none';
  big.addEventListener('pointerdown', function (e) {
    if (busy) return;
    try { big.setPointerCapture(e.pointerId); } catch (err) {}
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    moved = false;
    if (pts.size === 2) {
      var a = Array.from(pts.values());
      start = { d: Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y), s: zs, mx: (a[0].x + a[1].x) / 2, my: (a[0].y + a[1].y) / 2, tx: tx, ty: ty };
    } else {
      start = { x: e.clientX, y: e.clientY, tx: tx, ty: ty };
    }
  });
  big.addEventListener('pointermove', function (e) {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 2 && start && start.d) {
      var a = Array.from(pts.values());
      var d = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y);
      var mx = (a[0].x + a[1].x) / 2, my = (a[0].y + a[1].y) / 2;
      tx = start.tx + (mx - start.mx); ty = start.ty + (my - start.my);
      zoomAt(mx, my, start.s * d / start.d, false);
      moved = true;
    } else if (pts.size === 1 && start && start.x !== undefined) {
      var dx = e.clientX - start.x, dy = e.clientY - start.y;
      if (Math.abs(dx) + Math.abs(dy) > 6) moved = true;
      if (zs > 1) { tx = start.tx + dx; ty = start.ty + dy; clamp(); apply(false); }
    }
  });
  function up(e) {
    if (!pts.has(e.pointerId)) return;
    pts.delete(e.pointerId);
    if (pts.size === 1) {   // 두 손가락 중 하나를 떼면 남은 손가락으로 이어서 끈다
      var p = Array.from(pts.values())[0];
      start = { x: p.x, y: p.y, tx: tx, ty: ty }; return;
    }
    if (pts.size) return;
    if (zs < 1.05) { resetZoom(); }
    if (moved || e.type === 'pointercancel') return;
    var now = Date.now();
    if (now - lastTap < 300) {   // 두 번 탭: 2.5배로 확대하거나 원래대로
      clearTimeout(tapTimer); lastTap = 0;
      if (zs > 1.01) { zs = 1; tx = ty = 0; apply(true); } else zoomAt(e.clientX, e.clientY, 2.5, true);
    } else {
      lastTap = now;
      tapTimer = setTimeout(function () { if (zs <= 1.01) close(); }, 300);   // 한 번 탭: 확대 안 한 상태면 닫기
    }
  }
  big.addEventListener('pointerup', up);
  big.addEventListener('pointercancel', up);
  box.addEventListener('wheel', function (e) {
    if (box.hidden) return;
    e.preventDefault();
    zoomAt(e.clientX, e.clientY, zs * Math.exp(-e.deltaY * 0.002), false);
  }, { passive: false });

  imgs.forEach(function (img) {
    img.classList.add('lb-zoom');
    img.addEventListener('click', function () { open(img); });
  });
  box.addEventListener('click', function (e) {
    if (e.target.closest('.lb-credit a')) return;
    if (e.target === big) return;   // 그림 위의 탭·확대는 아래 손동작 처리에서 다룬다
    if (e.target === box || e.target === bg || e.target.closest('.lb-x') || e.target.closest('.lb-fig')) close();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
})();
