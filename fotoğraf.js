document.addEventListener('DOMContentLoaded', function () {
  var host = document.getElementById('icerik');
  if (!host || typeof FOTOGRAFLAR === 'undefined' || !FOTOGRAFLAR.length) return;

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

  // Büyütme penceresi (Lightbox)
  var box = el('div', 'lightbox');
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', 'Fotoğraf');
  var boxImg = el('div', 'lightbox__img');
  var boxCap = el('p', 'lightbox__cap');
  var btnClose = el('button', 'lightbox__btn lightbox__btn--close', '✕');
  var btnPrev = el('button', 'lightbox__btn lightbox__btn--prev', '←');
  var btnNext = el('button', 'lightbox__btn lightbox__btn--next', '→');
  btnClose.type = btnPrev.type = btnNext.type = 'button';
  btnClose.setAttribute('aria-label', 'Kapat');
  btnPrev.setAttribute('aria-label', 'Önceki fotoğraf');
  btnNext.setAttribute('aria-label', 'Sonraki fotoğraf');
  [boxImg, boxCap, btnClose, btnPrev, btnNext].forEach(function (n) { box.appendChild(n); });
  document.body.appendChild(box);

  var current = 0;
  var opener = null;

  function render(i) {
    var f = FOTOGRAFLAR[i];
    current = i;
    boxImg.style.backgroundImage = '';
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
    render((current + d + FOTOGRAFLAR.length) % FOTOGRAFLAR.length);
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
  FOTOGRAFLAR.forEach(function (f, i) {
    var fig = el('figure', 'photo');

    var btn = el('button', 'photo__btn');
    btn.type = 'button';
    btn.setAttribute('aria-label', f.baslik + ' fotoğrafını büyüt');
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
    fig.appendChild(cap);

    host.appendChild(fig);
  });
});