document.addEventListener('DOMContentLoaded', function () {
  var host = document.getElementById('icerik');
  if (!host || typeof VIDEOLAR === 'undefined' || !VIDEOLAR.length) return;

  var PLAY = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4l13 8-13 8z"></path></svg>';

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

  var feature = el('div', 'vid-feature');
  var stage = el('div', 'vid-stage');
  var info = el('div', 'vid-info');
  feature.appendChild(stage);
  feature.appendChild(info);

  var grid = el('div', 'vid-grid');
  host.appendChild(feature);
  host.appendChild(grid);

  var cards = [];

  function show(i) {
    var v = VIDEOLAR[i];

    stage.textContent = '';
    stage.style.backgroundImage = '';
    if (v.video) {
      var player = document.createElement('video');
      player.controls = true;
      player.preload = 'metadata';
      player.src = v.video;
      if (v.gorsel) player.poster = v.gorsel;
      stage.appendChild(player);
    } else {
      setBg(stage, v.gorsel);
      var ph = el('div', 'vid-stage__ph');
      var icon = el('span');
      icon.innerHTML = PLAY.replace('width="16" height="16"', 'width="40" height="40"');
      ph.appendChild(icon);
      ph.appendChild(el('span', '', '[Video dosyası eklenince burada oynar]'));
      stage.appendChild(ph);
    }

    info.textContent = '';
    info.appendChild(el('span', 'tag', v.kategori));
    info.appendChild(el('h2', '', v.baslik));
    info.appendChild(el('p', '', v.ozet));
    info.appendChild(el('span', 'meta', v.tarih + ' · ' + v.sure));

    cards.forEach(function (c, j) {
      c.classList.toggle('is-active', j === i);
      c.setAttribute('aria-pressed', j === i ? 'true' : 'false');
    });
  }

  VIDEOLAR.forEach(function (v, i) {
    var card = el('button', 'vid-card');
    card.type = 'button';

    var thumb = el('div', 'vid-card__thumb');
    setBg(thumb, v.gorsel);
    var play = el('span', 'vid-card__play');
    play.innerHTML = PLAY;
    thumb.appendChild(play);
    thumb.appendChild(el('span', 'vid-card__time', v.sure));
    card.appendChild(thumb);

    var body = el('div', 'vid-card__body');
    body.appendChild(el('span', 'tag tag--small', v.kategori));
    body.appendChild(el('span', 'vid-card__title', v.baslik));
    card.appendChild(body);

    card.addEventListener('click', function () {
      show(i);
      feature.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    cards.push(card);
    grid.appendChild(card);
  });

  show(0);
});