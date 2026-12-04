/* Detay katmanı (Şebap pilotu): levha noktaları ve uçuş şeması. Bağımlılık yok. */
(function () {
  var d = document;
  /* 1. Levha noktaları: disclosure düzeni (button + aria-expanded + aria-controls) */
  var noktalar = d.querySelectorAll('.detay-nokta');
  function kapat(b) {
    b.setAttribute('aria-expanded', 'false');
    var li = d.getElementById(b.getAttribute('aria-controls'));
    if (li) li.classList.remove('acik');
  }
  function kapatHepsi() { for (var i = 0; i < noktalar.length; i++) kapat(noktalar[i]); }
  for (var i = 0; i < noktalar.length; i++) {
    noktalar[i].addEventListener('click', function () {
      var acikti = this.getAttribute('aria-expanded') === 'true';
      kapatHepsi();
      if (acikti) return;
      this.setAttribute('aria-expanded', 'true');
      var li = d.getElementById(this.getAttribute('aria-controls'));
      if (li) {
        li.classList.add('acik');
        var r = li.getBoundingClientRect();
        if (r.bottom > window.innerHeight) li.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    });
  }
  var kapatlar = d.querySelectorAll('.detay-kapat');
  for (var k = 0; k < kapatlar.length; k++) {
    kapatlar[k].addEventListener('click', function () {
      var li = this.closest('li');
      var b = d.querySelector('.detay-nokta[aria-controls="' + li.id + '"]');
      kapatHepsi();
      if (b) b.focus();
    });
  }
  d.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var b = d.querySelector('.detay-nokta[aria-expanded="true"]');
    if (b) { kapatHepsi(); b.focus(); }
  });

  /* 2. Uçuş şeması: çizgi çizilir, nokta yolu izler; görünür değilken ve azaltılmış harekette durur */
  var sek = d.querySelector('.ucus');
  if (!sek || !window.requestAnimationFrame) return;
  var yol = sek.querySelector('.yol'), kus = sek.querySelector('.kus'), dug = sek.querySelector('.ucus-dugme');
  if (!yol || !kus || !yol.getTotalLength) return;
  var L = yol.getTotalLength(), mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var gorunur = false, durdu = false, t0 = null, raf = 0, SURE = 6000;
  function statik() {
    sek.classList.remove('oyna'); yol.style.strokeDasharray = ''; yol.style.strokeDashoffset = '';
    cancelAnimationFrame(raf); raf = 0; t0 = null;
  }
  function kare(t) {
    if (t0 === null) t0 = t;
    var p = ((t - t0) % SURE) / SURE, q = Math.min(p / 0.8, 1);
    yol.style.strokeDashoffset = String(L * (1 - q));
    var pt = yol.getPointAtLength(L * q);
    kus.setAttribute('transform', 'translate(' + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1) + ')');
    raf = requestAnimationFrame(kare);
  }
  function guncelle() {
    var azalt = mq && mq.matches;
    if (dug) dug.hidden = !!azalt;
    if (azalt || durdu || !gorunur) { statik(); return; }
    if (raf) return;
    sek.classList.add('oyna'); yol.style.strokeDasharray = L + ' ' + L;
    raf = requestAnimationFrame(kare);
  }
  if (dug) dug.addEventListener('click', function () {
    durdu = !durdu;
    dug.setAttribute('aria-pressed', durdu ? 'true' : 'false');
    dug.textContent = durdu ? 'Oynat' : 'Durdur';
    guncelle();
  });
  if (mq) { if (mq.addEventListener) mq.addEventListener('change', guncelle); else if (mq.addListener) mq.addListener(guncelle); }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (g) { gorunur = g[0].isIntersecting; guncelle(); }, { threshold: 0.2 }).observe(sek);
  } else { gorunur = true; guncelle(); }
})();
