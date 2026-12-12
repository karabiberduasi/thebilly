document.addEventListener('DOMContentLoaded', function () {
  var host = document.getElementById('icerik');
  if (!host) return;

  var params = new URLSearchParams(window.location.search);
  var filtreHaberId = params.get('haber');

  var tumFotograflar = [];
  var eklenenYollar = {};

  function havuzaEkle(kayit) {
    if (!kayit || !kayit.gorsel || !String(kayit.gorsel).trim()) return;
    var anahtar = kayit.gorsel + '|' + (kayit.haberId || '');
    if (eklenenYollar[anahtar]) return;
    eklenenYollar[anahtar] = true;
    tumFotograflar.push(kayit);
  }

  // 1. HABERLER içindeki galeri ve kapak görsellerini çek
  if (typeof HABERLER !== 'undefined' && Array.isArray(HABERLER)) {
    HABERLER.forEach(function (h) {
      if (!h || h.id === 'manset') return;
      if (filtreHaberId && h.id !== filtreHaberId) return;

      // Haberin galeri dizisindeki fotoğraflar
      if (Array.isArray(h.galeri)) {
        h.galeri.forEach(function (g) {
          var src = typeof g === 'string' ? g : (g && g.gorsel ? g.gorsel : '');
          havuzaEkle({
            baslik: (typeof g === 'object' && g.aciklama) ? g.aciklama : h.baslik,
            yazar: h.yazar || 'The Billy',
            tarih: h.tarih || '',
            oran: (typeof g === 'object' && g.oran) ? g.oran : '4 / 3',
            gorsel: src,
            haberId: h.id,
            haberBaslik: h.baslik
          });
        });
      }

      // Haberin ana kapak fotoğrafı
      if (h.gorsel && String(h.gorsel).trim()) {
        havuzaEkle({
          baslik: h.gorselAciklama || h.baslik,
          yazar: h.yazar || 'The Billy',
          tarih: h.tarih || '',
          oran: '4 / 3',
          gorsel: h.gorsel,
          haberId: h.id,
          haberBaslik: h.baslik
        });
      }
    });
  }

  // 2. Bağımsız FOTOGRAFLAR dizisi varsa ekle
  if (!filtreHaberId && typeof FOTOGRAFLAR !== 'undefined' && Array.isArray(FOTOGRAFLAR)) {
    FOTOGRAFLAR.forEach(function (f) {
      if (f && f.gorsel) {
        havuzaEkle({
          baslik: f.baslik || 'Arşiv Fotoğrafı',
          yazar: f.yazar || 'The Billy',
          tarih: f.tarih || '',
          oran: f.oran || '4 / 3',
          gorsel: f.gorsel,
          haberId: f.haberId || '',
          haberBaslik: f.haberBaslik || ''
        });
      }
    });
  }

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  }

  function setBg(node, url) {
    if (!url) return;
    var safeUrl = encodeURI(String(url)).replace(/"/g, '%22');
    node.style.backgroundImage = 'url("' + safeUrl + '")';
  }

  host.innerHTML = '';

  if (!tumFotograflar.length) {
    host.innerHTML = '<p style="padding:24px 0;">Henüz görüntülenecek fotoğraf bulunamadı.</p>';
    return;
  }

  // Belirli bir haberden gelindiyse üstte filtre çubuğu göster
  if (filtreHaberId && tumFotograflar[0]) {
    var bar = el('div', 'photo-filter-bar');
    bar.innerHTML = '<strong>"' + tumFotograflar[0].haberBaslik + '"</strong> haberine ait fotoğraflar &nbsp;·&nbsp; <a href="fotograf.html">Tüm arşivi göster</a>';
    host.appendChild(bar);
  }

  // Lightbox (Ekran ortası pop-up)
  var box = el('div', 'lightbox');
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  var boxImg = el('div', 'lightbox__img');
  var boxCap = el('p', 'lightbox__cap');
  var btnClose = el('button', 'lightbox__btn lightbox__btn--close', '✕');
  var btnPrev = el('button', 'lightbox__btn lightbox__btn--prev', '←');
  var btnNext = el('button', 'lightbox__btn lightbox__btn--next', '→');
  btnClose.type = btnPrev.type = btnNext.type = 'button';
  [boxImg, boxCap, btnClose, btnPrev, btnNext].forEach(function (n) { box.appendChild(n); });
  document.body.appendChild(box);

  var current = 0;
  var opener = null;

  function render(i) {
    var f = tumFotograflar[i];
    current = i;
    setBg(boxImg, f.gorsel);
    boxCap.textContent = '(' + (i + 1) + ' / ' + tumFotograflar.length + ') ' + f.baslik + ' · ' + f.yazar + ' · ' + f.tarih;
  }

  function open(i, trigger) {
    opener = trigger;
    render(i);
    box.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    btnClose.focus();
  }

  function close() {
    box.classList.remove('is-open');
    document.body.style.overflow = '';
    if (opener) opener.focus();
  }

  function step(d) {
    render((current + d + tumFotograflar.length) % tumFotograflar.length);
  }

  btnClose.addEventListener('click', close);
  btnPrev.addEventListener('click', function (e) { e.stopPropagation(); step(-1); });
  btnNext.addEventListener('click', function (e) { e.stopPropagation(); step(1); });
  box.addEventListener('click', function (e) { if (e.target === box) close(); });
  document.addEventListener('keydown', function (e) {
    if (!box.classList.contains('is-open')) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') step(-1);
    else if (e.key === 'ArrowRight') step(1);
  });

  // Fotoğraf ızgarası
  tumFotograflar.forEach(function (f, i) {
    var fig = el('figure', 'photo');

    var btn = el('button', 'photo__btn');
    btn.type = 'button';
    var img = el('div', 'photo__img');
    img.style.aspectRatio = f.oran || '4 / 3';
    setBg(img, f.gorsel);
    btn.appendChild(img);
    btn.addEventListener('click', function () { open(i, btn); });
    fig.appendChild(btn);

    var cap = el('figcaption');
    cap.appendChild(el('b', '', f.baslik));
    cap.appendChild(document.createElement('br'));
    cap.appendChild(document.createTextNode(f.yazar + ' · ' + f.tarih));

    if (f.haberId) {
      cap.appendChild(document.createElement('br'));
      var haberLink = el('a', 'photo__story-link', 'Habere git →');
      haberLink.href = 'haber.html?id=' + f.haberId;
      cap.appendChild(haberLink);
    }

    fig.appendChild(cap);
    host.appendChild(fig);
  });

  // Arama kutusu (#ara)
  var araInput = document.getElementById('ara');
  if (araInput) {
    araInput.addEventListener('input', function () {
      var q = araInput.value.trim().toLowerCase();
      var kartlar = host.querySelectorAll('.photo');
      kartlar.forEach(function (kart) {
        var metin = kart.textContent.toLowerCase();
        kart.style.display = metin.indexOf(q) !== -1 ? '' : 'none';
      });
    });
  }
});