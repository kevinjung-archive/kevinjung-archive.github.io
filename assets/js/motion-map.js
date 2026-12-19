// 모션 지도: 화면에 들어오면 GIF를 한 번 재생하고, 끝나면 '다시 보기' 버튼을 보인다.
// 처음에는 마지막 장면(PNG)을 보여 주므로, 스크립트가 없어도 전체 경로는 보인다.
(function () {
  var pics = document.querySelectorAll('figure.motion picture[data-gif]');
  if (!pics.length || !window.fetch || !window.URL) return;
  var mq = window.matchMedia('(max-width: 800px)');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20 12a8 8 0 1 1-2.34-5.66" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M20 4v5h-5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  pics.forEach(function (pic) {
    var img = pic.querySelector('img');
    var source = pic.querySelector('source');
    var poster = { img: img.getAttribute('src'), source: source ? source.getAttribute('srcset') : null };
    var ms = parseInt(pic.getAttribute('data-ms'), 10) || 10000;
    var blobs = {}, url = null, timer = null;

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'map-replay';
    btn.hidden = true;
    btn.innerHTML = ICON + '<span>다시 보기</span>';
    pic.appendChild(btn);

    function mobile() { return mq.matches && source; }
    function gifFor() { return mobile() ? pic.getAttribute('data-gif-mobile') : pic.getAttribute('data-gif'); }
    function showPoster() {
      img.src = poster.img;
      if (source) source.srcset = poster.source;
    }

    function play() {
      var key = gifFor();
      btn.hidden = true;
      clearTimeout(timer);
      var got = blobs[key] ? Promise.resolve(blobs[key]) :
        fetch(key).then(function (r) { if (!r.ok) throw new Error(r.status); return r.blob(); })
          .then(function (b) { blobs[key] = b; return b; });
      got.then(function (b) {
        var old = url;
        url = URL.createObjectURL(b);   // 새 주소를 주어야 GIF가 처음부터 다시 재생된다
        showPoster();
        if (mobile()) source.srcset = url; else img.src = url;
        if (old) setTimeout(function () { URL.revokeObjectURL(old); }, 1000);
        timer = setTimeout(function () { btn.hidden = false; }, ms + 300);
      }).catch(function () { showPoster(); btn.hidden = false; });
    }

    btn.addEventListener('click', play);
    // 화면 폭이 바뀌어 다른 그림으로 넘어가면 마지막 장면으로 돌려놓는다
    mq.addEventListener && mq.addEventListener('change', function () {
      clearTimeout(timer); showPoster(); btn.hidden = false;
    });

    if (reduce.matches || !('IntersectionObserver' in window)) { btn.hidden = false; return; }
    var io = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) { io.disconnect(); play(); }
    }, { threshold: 0.6 });
    io.observe(pic);
  });
})();
