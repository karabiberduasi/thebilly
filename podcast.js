document.addEventListener('DOMContentLoaded', function () {
  var host = document.getElementById('icerik');
  if (!host || typeof PODCASTLER === 'undefined' || !PODCASTLER.length) return;

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  }

  function setBg(node, url) {
    if (url) node.style.backgroundImage = 'url("' + String(url).replace(/"/g, '%22') + '")';
  }

  function trUpper(s) { return s.toLocaleUpperCase('tr-TR'); }

  host.innerHTML = '';

  PODCASTLER.forEach(function (p) {
    var row = el('article', 'pod');
    row.appendChild(el('div', 'pod__no', (p.bolum < 10 ? '0' : '') + p.bolum));

    var cover = el('div', 'pod__cover');
    setBg(cover, p.gorsel);
    row.appendChild(cover);

    var body = el('div', 'pod__body');
    body.appendChild(el('span', 'tag tag--small', trUpper('Bölüm ' + p.bolum + ' · ' + p.sure + ' · ' + p.tarih)));
    body.appendChild(el('h2', 'pod__title', p.baslik));
    body.appendChild(el('p', 'pod__desc', p.ozet));

    if (p.ses) {
      var audio = document.createElement('audio');
      audio.controls = true;
      audio.preload = 'none';
      audio.src = p.ses;
      body.appendChild(audio);
    } else {
      body.appendChild(el('span', 'meta meta--small', '[Ses dosyası eklenince oynatıcı burada görünür]'));
    }

    row.appendChild(body);
    host.appendChild(row);
  });
});