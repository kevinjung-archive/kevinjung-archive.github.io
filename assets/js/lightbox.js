/* 본문 그림을 누르면 전체 화면으로 크게 본다. 뒤 화면은 흐리고 어둡게, 위에는 설명, 오른쪽 위에 닫기 */
(function () {
  var imgs = document.querySelectorAll('.post-content figure img');
  if (!imgs.length) return;
  var box = document.createElement('div');
  box.className = 'lb'; box.hidden = true;
  box.innerHTML = '<button type="button" class="lb-x" aria-label="닫기"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/></svg></button><div class="lb-fig"><img class="lb-img" alt=""><div class="lb-cap"></div><div class="lb-credit"></div></div>';
  document.body.appendChild(box);
  var big = box.querySelector('.lb-img'), cap = box.querySelector('.lb-cap'), credit = box.querySelector('.lb-credit');
  function open(img) {
    var pic = img.closest('picture'), fig = img.closest('figure');
    var src = img.currentSrc || img.src;
    var wide = pic && pic.querySelector('img');   // 지도처럼 화면 크기별 그림이 있으면 큰 그림을 쓴다
    if (wide && wide.getAttribute('src')) src = wide.getAttribute('src');
    big.src = src; big.alt = img.alt || '';
    var fc = fig && fig.querySelector('figcaption');
    cap.innerHTML = '';
    credit.innerHTML = '';
    if (fc) {
      var c = fc.cloneNode(true), cr = c.querySelector('.credit');
      if (cr) { cr.remove(); credit.innerHTML = cr.innerHTML; credit.querySelectorAll('a').forEach(function (a) { a.target = '_blank'; a.rel = 'noopener'; }); }
      cap.textContent = c.textContent.trim();
    }
    box.hidden = false; document.documentElement.classList.add('lb-open');
  }
  function close() { box.hidden = true; big.src = ''; document.documentElement.classList.remove('lb-open'); }
  imgs.forEach(function (img) {
    img.classList.add('lb-zoom');
    img.addEventListener('click', function () { open(img); });
  });
  box.addEventListener('click', function (e) { if (e.target.closest('.lb-credit a')) return; if (e.target === box || e.target.closest('.lb-x') || e.target.closest('.lb-fig')) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !box.hidden) close(); });
})();
