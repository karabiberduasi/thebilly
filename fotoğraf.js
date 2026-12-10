document.addEventListener('DOMContentLoaded', function () {
  var host = document.getElementById('icerik');
  if (!host) return;

  var params = new URLSearchParams(window.location.search);
  var filtreHaberId = params.get('haber');

  // 1. Tüm fotoğrafları tek havuzda topla (Haber galerileri + Bağımsız fotoğraflar)
  var tumFotograflar = [];

  if (typeof HABERLER !== 'undefined' && Array.isArray(HABERLER)) {
    HABERLER.forEach(function (h) {
      if (h.id === 'manset' || !Array.isArray(h.galeri)) return;
      if (filtreHaberId && h.id !== filtreHaberId) return;

      h.galeri.forEach(function (g) {
        var src = typeof g === 'string' ? g : g.gorsel;
        if (!src) return;
        tumFotograflar.push({
          baslik: (typeof g === 'object' && g.aciklama) ? g.aciklama : h.baslik,
          yazar: h.yazar || 'The Billy',
          tarih: h.tarih || '',
          oran: (typeof g === 'object' && g.oran) ? g.oran : '4 / 3',
          gorsel: src,
          haberId: h.id,
          haberBaslik: h.baslik
        });
      });
    });
  }

  // Eğer spesifik bir haber filtresi yoksa bağımsız FOTOGRAFLAR dizisini de ekle
  if (!filtreHaberId && typeof FOTOGRAFLAR !== 'undefined' && Array.isArray(FOTOGRAFLAR)) {
    FOTOGRAFLAR.forEach(function (f) {
      if (f.gorsel) tumFotograflar.push(f);
    });
  }

  if (!tumFotograflar.length) return;

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  }

  function setBg(node, url) {
    if (url) node.style.backgroundImage = 'url("' + String(url).replace(/"/g, '%22') + '")';
  }

  host.innerHTML = '';

  // Eğer belirli bir haberin galerisinden gelindiyse üstte "Tüm Fotoğrafları Göster" çubuğu göster
  if (filtreHaberId && tumFotograflar[0]) {
    var bar = el('div', 'photo-filter-bar');
    bar.style.gridColumn = '1 / -1';
    bar.style.marginBottom = '16px';
    bar.innerHTML = '<strong>"' + tumFotograflar[0].haberBaslik + '"</strong> haberine ait fotoğraflar &nbsp;·&nbsp; <a href="fotograf.html">Tüm arşivi göster</a>';
    host.appendChild(bar);
  }

  // Büyütme penceresi (Lightbox)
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
    boxCap.textContent = f.baslik + ' · ' + f.yazar + ' · ' + f.tarih;
  }

  function open(i, trigger) {
    opener = trigger;
    render(i);
    box.classList.add('is-open');
    btnClose.focus();
  }

  function close() {
    box.classList.remove('is-open');
    if (opener) opener.focus();
  }

  function step(d) {
    render((current + d + tumFotograflar.length) % tumFotograflar.length);
  }

  btnClose.addEventListener('click', close);
  btnPrev.addEventListener('click', function () { step(-1); });
  btnNext.addEventListener('click', function () { step(1); });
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

    // Fotoğrafın ait olduğu habere gitme linki
    if (f.haberId) {
      cap.appendChild(document.createElement('br'));
      var haberLink = el('a', 'photo__story-link', 'Habere git →');
      haberLink.href = 'haber.html?id=' + f.haberId;
      cap.appendChild(haberLink);
    }

    fig.appendChild(cap);
    host.appendChild(fig);
  });
});