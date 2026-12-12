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

    // Tıklanabilir üst satır (Solda fotoğraf, sağda titre + isim + ok)
    var trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'team-card__head';
    trigger.setAttribute('aria-expanded', 'false');

    // Sol Fotoğraf Kutusu
    var photoWrap = document.createElement('div');
    photoWrap.className = 'team-card__photo';
    if (kisi.foto) {
      var safeUrl = encodeURI(String(kisi.foto)).replace(/"/g, '%22');
      photoWrap.style.backgroundImage = 'url("' + safeUrl + '")';
    } else {
      // Fotoğraf henüz yoksa baş harfleri göster
      var basHarfler = (kisi.isim || 'TB')
        .split(' ')
        .map(function (parca) { return parca[0]; })
        .join('')
        .slice(0, 2)
        .toUpperCase();
      photoWrap.textContent = basHarfler;
    }

    // Sağ Bilgi Bloğu (Titre + İsim)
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

    // Sağdaki + / - açma ikonu
    var icon = document.createElement('span');
    icon.className = 'team-card__toggle';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = '+';

    trigger.appendChild(photoWrap);
    trigger.appendChild(meta);
    trigger.appendChild(icon);

    // Aşağıya doğru genişleyen CV alanı
    var body = document.createElement('div');
    body.className = 'team-card__body';

    var inner = document.createElement('div');
    inner.className = 'team-card__cv';

    var p = document.createElement('p');
    p.textContent = kisi.cv || '';
    inner.appendChild(p);

    if (kisi.iletisim) {
      var mail = document.createElement('a');
      mail.className = 'team-card__contact';
      mail.href = 'mailto:' + kisi.iletisim;
      mail.textContent = kisi.iletisim;
      inner.appendChild(mail);
    }

    body.appendChild(inner);

    // Tıklama olayı: Kartı aşağıya doğru genişlet / daralt
    trigger.addEventListener('click', function () {
      var acikMi = card.classList.toggle('is-open');
      trigger.setAttribute('aria-expanded', acikMi ? 'true' : 'false');
      icon.textContent = acikMi ? '−' : '+';
    });

    card.appendChild(trigger);
    card.appendChild(body);
    grid.appendChild(card);
  });
});