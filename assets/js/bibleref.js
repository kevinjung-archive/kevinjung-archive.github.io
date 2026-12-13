/* 본문 괄호 속 성경 위치 표기(예: 갈 1:1)를 bible.com 개역한글 링크로 바꾼다.
   한 번 누르면 말풍선이 뜨고, 말풍선을 누르면 이동한다. */
(function () {
  var OT = ['창세기','출애굽기','레위기','민수기','신명기','여호수아','사사기','룻기','사무엘상','사무엘하','열왕기상','열왕기하','역대상','역대하','에스라','느헤미야','에스더','욥기','시편','잠언','전도서','아가','이사야','예레미야','예레미야애가','에스겔','다니엘','호세아','요엘','아모스','오바댜','요나','미가','나훔','하박국','스바냐','학개','스가랴','말라기'];
  var OTa = ['창','출','레','민','신','수','삿','룻','삼상','삼하','왕상','왕하','대상','대하','스','느','에','욥','시','잠','전','아','사','렘','애','겔','단','호','욜','암','옵','욘','미','나','합','습','학','슥','말'];
  var NT = ['마태복음','마가복음','누가복음','요한복음','사도행전','로마서','고린도전서','고린도후서','갈라디아서','에베소서','빌립보서','골로새서','데살로니가전서','데살로니가후서','디모데전서','디모데후서','디도서','빌레몬서','히브리서','야고보서','베드로전서','베드로후서','요한일서','요한이서','요한삼서','유다서','요한계시록'];
  var NTa = ['마','막','눅','요','행','롬','고전','고후','갈','엡','빌','골','살전','살후','딤전','딤후','딛','몬','히','약','벧전','벧후','요일','요이','요삼','유','계'];
  var OTu = 'GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL'.split(' ');
  var NTu = 'MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV'.split(' ');
  var B = {};
  OTa.forEach(function (a, i) { B[a] = { code: OTu[i], name: OT[i] }; });
  NTa.forEach(function (a, i) { B[a] = { code: NTu[i], name: NT[i] }; });
  var abbr = OTa.concat(NTa).sort(function (x, y) { return y.length - x.length; }).join('|');
  // "고전 15:32" 또는 같은 책이 이어질 때 "; 16:8"
  var re = new RegExp('(^|[^가-힣])(' + abbr + ') (\\d+):(\\d+(?:~\\d+)?)|([;,] )(\\d+):(\\d+(?:~\\d+)?)', 'g');

  function link(book, ch, vs, text) {
    var a = document.createElement('a');
    a.className = 'ref'; a.textContent = text; a.href = '#';
    // 88 = 개역한글(KRV)
    a.dataset.url = 'https://www.bible.com/bible/88/' + B[book].code + '.' + ch + '.' + vs.split('~')[0] + '.KRV';
    a.dataset.label = B[book].name + ' ' + ch + '장 ' + vs.replace('~', '~') + '절';
    return a;
  }

  document.querySelectorAll('.post-content .note').forEach(function (sp) {
    var t = sp.firstChild; if (!t || t.nodeType !== 3) return;
    var s = t.nodeValue, last = 0, cur = null, frag = document.createDocumentFragment(), m, hit = false;
    re.lastIndex = 0;
    while ((m = re.exec(s))) {
      var start, book, ch, vs, text;
      if (m[2]) { start = m.index + m[1].length; book = m[2]; ch = m[3]; vs = m[4]; text = book + ' ' + ch + ':' + vs; cur = book; }
      else if (cur) { start = m.index + m[5].length; book = cur; ch = m[6]; vs = m[7]; text = ch + ':' + vs; }
      else continue;
      frag.appendChild(document.createTextNode(s.slice(last, start)));
      frag.appendChild(link(book, ch, vs, text));
      last = start + text.length; hit = true;
    }
    if (!hit) return;
    frag.appendChild(document.createTextNode(s.slice(last)));
    sp.replaceChild(frag, t);
  });

  var tip = document.createElement('a');
  tip.className = 'ref-tip'; tip.target = '_blank'; tip.rel = 'noopener';
  document.body.appendChild(tip);
  var open = null, timer = null;
  var hover = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  function hide() { tip.style.display = 'none'; open = null; }
  function show(a) {
      tip.href = a.dataset.url;
      tip.innerHTML = '';
      var l = document.createElement('span'); l.textContent = a.dataset.label;
      var g = document.createElement('b'); g.textContent = '개역한글로 보기 ›';
      tip.appendChild(l); tip.appendChild(g);
      tip.style.display = 'flex';
      var r = a.getBoundingClientRect(), w = tip.offsetWidth;
      var x = Math.max(12, Math.min(window.innerWidth - w - 12, r.left + r.width / 2 - w / 2));
      tip.style.left = x + window.scrollX + 'px';
      tip.style.top = r.bottom + window.scrollY + 8 + 'px';
      open = a;
  }
  if (hover) {
    // PC: 마우스를 올리면 말풍선, 누르면 바로 이동
    document.querySelectorAll('a.ref').forEach(function (a) {
      a.href = a.dataset.url; a.target = '_blank'; a.rel = 'noopener';
      a.addEventListener('mouseenter', function () { clearTimeout(timer); show(a); });
      a.addEventListener('mouseleave', function () { timer = setTimeout(hide, 250); });
    });
    tip.addEventListener('mouseenter', function () { clearTimeout(timer); });
    tip.addEventListener('mouseleave', function () { timer = setTimeout(hide, 250); });
  } else {
    // 휴대폰: 한 번 누르면 말풍선, 말풍선을 누르면 이동
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a.ref');
      if (a) { e.preventDefault(); if (open === a) hide(); else show(a); return; }
      if (!e.target.closest || !e.target.closest('.ref-tip')) hide();
    });
  }
  window.addEventListener('scroll', function () { if (open) hide(); }, { passive: true });
})();
