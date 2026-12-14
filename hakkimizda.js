document.addEventListener('DOMContentLoaded', function () {
  var grid = document.getElementById('ekip-grid');
  if (!grid) return;

  if (typeof EKIP === 'undefined' || !Array.isArray(EKIP) || !EKIP.length) {
    grid.innerHTML = '<p>Ekip bilgileri henüz eklenmedi.</p>';
    return;
  }

  EKIP.forEach(function (kisi) {
    var card = document.createElement('article');
    card.className = 'team-card';

    // SOL SÜTUN: Dikdörtgenin solunu boydan boya kaplayan fotoğraf alanı
    var photoWrap = document.createElement('div');
    photoWrap.className = 'team-card__photo';
    if (kisi.foto) {
      var safeUrl = encodeURI(String(kisi.foto)).replace(/"/g, '%22');
      photoWrap.style.backgroundImage = 'url("' + safeUrl + '")';
    } else {
      var basHarfler = (kisi.isim || 'TB')
        .split(' ')
        .map(function (parca) { return parca[0]; })
        .join('')
        .slice(0, 2)
        .toUpperCase();
      photoWrap.textContent = basHarfler;
    }

    // SAĞ SÜTUN: Üstte Unvan + İsim (tıklanabilir), altında açılan CV
    var content = document.createElement('div');
    content.className = 'team-card__content';

    var trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'team-card__head';
    trigger.setAttribute('aria-expanded', 'false');

    var meta = document.createElement('div');
    meta.className = 'team-card__meta';

    var role = document.createElement('span');
    role.className = 'team-card__role';
    role.textContent = kisi.titre || '';

    var name = document.createElement('h2');
    name.className = 'team-card__name';
    name.textContent = kisi.isim || '';

    meta.appendChild(role);
    meta.appendChild(name);

    var icon = document.createElement('span');
    icon.className = 'team-card__toggle';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = '+';

    trigger.appendChild(meta);
    trigger.appendChild(icon);

    // İsmin hemen altında açılan CV alanı
    var body = document.createElement('div');
    body.className = 'team-card__body';

    var inner = document.createElement('div');
    inner.className = 'team-card__cv';

    var p = document.createElement('p');
    p.textContent = kisi.cv || '';
    inner.appendChild(p);

    if (kisi.iletisim) {
      var link = document.createElement('a');
      link.className = 'team-card__contact';
      var isWeb = kisi.iletisim.indexOf('http') === 0;
      link.href = isWeb ? kisi.iletisim : ('mailto:' + kisi.iletisim);
      if (isWeb) {
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
      }
      link.textContent = isWeb ? 'Instagram / Profil →' : kisi.iletisim;
      inner.appendChild(link);
    }

    body.appendChild(inner);

    // Kartın veya fotoğrafın üzerine tıklanınca aç/kapat
    function toggleCard() {
      var acikMi = card.classList.toggle('is-open');
      trigger.setAttribute('aria-expanded', acikMi ? 'true' : 'false');
      icon.textContent = acikMi ? '−' : '+';
    }

    trigger.addEventListener('click', toggleCard);
    photoWrap.addEventListener('click', toggleCard);

    content.appendChild(trigger);
    content.appendChild(body);

    card.appendChild(photoWrap);
    card.appendChild(content);
    grid.appendChild(card);
  });
});