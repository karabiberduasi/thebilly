// Ana sayfadaki kartları ve dev manşeti haberler.js verisiyle doldurur ve döndürür.
document.addEventListener('DOMContentLoaded', function () {
  var INTERVAL = 5000; // 5 saniye
  var FADE = 300;

  var statement = document.querySelector('.statement');
  var statementLink = statement ? statement.querySelector('a') : null;
  var statementBg = document.getElementById('statement-bg');
  var more = document.querySelector('.more');

  // --- MOUSE WHEEL İLE YAĞ GİBİ SMOOTH YATAY KAYDIRMA ---
  if (more) {
    var targetScroll = more.scrollLeft;
    var currentScroll = more.scrollLeft;
    var isAnimating = false;

    function smoothScrollLoop() {
      currentScroll += (targetScroll - currentScroll) * 0.1;
      more.scrollLeft = currentScroll;

      if (Math.abs(targetScroll - currentScroll) > 0.5) {
        requestAnimationFrame(smoothScrollLoop);
      } else {
        more.scrollLeft = targetScroll;
        isAnimating = false;
      }
    }

    more.addEventListener('wheel', function (e) {
      if (e.deltaY !== 0) {
        e.preventDefault();

        var maxScroll = more.scrollWidth - more.clientWidth;
        targetScroll = Math.max(0, Math.min(maxScroll, targetScroll + e.deltaY * 2.2));

        if (!isAnimating) {
          isAnimating = true;
          requestAnimationFrame(smoothScrollLoop);
        }
      }
    }, { passive: false });
  }

  // haberler.js kontrolü
  if (typeof HABERLER === 'undefined' || !HABERLER.length) {
    console.error("HABERLER değişkeni bulunamadı. haberler.js yüklenemedi.");
    return;
  }

  // Karıştırma (Fisher-Yates Shuffle) fonksiyonu
  function karistir(dizi) {
    var kopya = dizi.slice();
    for (var i = kopya.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var gecici = kopya[i];
      kopya[i] = kopya[j];
      kopya[j] = gecici;
    }
    return kopya;
  }

  // 1. Öncelikli haberleri en başa al, diğerlerini her yenilemede rastgele karıştır
  var gecerliHaberler = HABERLER.filter(function (h) { return h.id !== 'manset'; });
  var oncelikliHaberler = gecerliHaberler.filter(function (h) { return h.oncelikli === true; });
  var digerHaberler = karistir(gecerliHaberler.filter(function (h) { return !h.oncelikli; }));

  var listeHaberleri = oncelikliHaberler.concat(digerHaberler);

  var kartlar = Array.prototype.slice.call(document.querySelectorAll('.more .item'));

  kartlar.forEach(function (kart, index) {
    var haber = listeHaberleri[index];
    if (!haber) {
      kart.style.display = 'none';
      return;
    }

    var tagEl = kart.querySelector('.tag');
    var titleLink = kart.querySelector('.item__title a');
    var descEl = kart.querySelector('.item__desc');
    var readLink = kart.querySelector('.item__link');
    var photoEl = kart.querySelector('.item__photo');

    if (tagEl) tagEl.textContent = haber.kategori || '';
    if (titleLink) {
      titleLink.textContent = haber.baslik || '';
      titleLink.setAttribute('href', 'haber.html?id=' + haber.id);
    }
    if (descEl) descEl.textContent = haber.ozet || '';
    if (readLink) readLink.setAttribute('href', 'haber.html?id=' + haber.id);

    if (photoEl && haber.gorsel) {
      photoEl.style.backgroundImage = 'url("' + haber.gorsel + '")';
    }
  });

  // 2. Slayt Hazırlığı
  var activeItems = kartlar.filter(function (k) { return k.style.display !== 'none'; });
  if (!activeItems.length || !statementLink) return;

  var stories = activeItems.map(function (item, index) {
    var haber = listeHaberleri[index];
    var link = item.querySelector('.item__title a');
    return {
      title: link ? link.textContent : '',
      href: link ? link.getAttribute('href') : '#',
      gorsel: haber ? haber.gorsel : '',
      oncelikli: haber ? Boolean(haber.oncelikli) : false,
      item: item
    };
  });

  // Dev manşet döngüsünde sadece öncelikli haberler varsa onların indexlerini kullan, yoksa hepsini kullan
  var oncelikliIndexler = [];
  stories.forEach(function (s, idx) {
    if (s.oncelikli) oncelikliIndexler.push(idx);
  });
  var havuzIndexleri = oncelikliIndexler.length > 0
    ? oncelikliIndexler
    : stories.map(function (_, idx) { return idx; });

  var current = havuzIndexleri[0];
  var paused = false;

  var recentIndexes = [];
  var MAX_HISTORY = Math.min(8, havuzIndexleri.length - 1);

  function fill(story) {
    if (!story) return;

    statementLink.textContent = story.title;
    statementLink.setAttribute('href', story.href);

    if (statementBg) {
      if (story.gorsel) {
        statementBg.style.backgroundImage = 'url("' + story.gorsel + '")';
      } else {
        statementBg.style.backgroundImage = '';
      }
    }

    var len = story.title.length;
    if (len > 90) {
      statement.style.fontSize = '2.2vw';
    } else if (len > 60) {
      statement.style.fontSize = '3vw';
    } else {
      statement.style.fontSize = '';
    }

    activeItems.forEach(function (item) {
      item.classList.toggle('is-active', item === story.item);
    });

    // Sadece masaüstünde (900px üzeri) ve kullanıcı kaydırmıyorken kart şeridini otomatik kaydır
    if (more && !paused && window.innerWidth > 900) {
      var left = story.item.offsetLeft - more.offsetLeft;
      more.scrollTo({ left: left, behavior: 'smooth' });
    }
  }

  function show(index, instant) {
    current = index;
    
    if (recentIndexes.indexOf(index) === -1) {
      recentIndexes.push(index);
      if (recentIndexes.length > MAX_HISTORY) {
        recentIndexes.shift();
      }
    }

    if (instant) {
      fill(stories[current]);
    } else {
      if (statement) statement.classList.add('is-fading');
      setTimeout(function () {
        fill(stories[current]);
        if (statement) statement.classList.remove('is-fading');
      }, FADE);
    }
  }

  // --- KARTLARIN ÜSTÜNE GELİNCE MANŞETTE GÖSTERME (HOVER) ---
  stories.forEach(function (story, index) {
    story.item.addEventListener('mouseenter', function () {
      paused = true;
      show(index, true);
    });

    story.item.addEventListener('mouseleave', function () {
      paused = false;
    });
  });

  // --- MOBİLDE PARMAKLA KAYDIRIRKEN MÜDAHALEYİ ENGELLE ---
  if (more) {
    var touchTimer = null;
    more.addEventListener('touchstart', function () {
      paused = true;
      if (touchTimer) clearTimeout(touchTimer);
    }, { passive: true });

    more.addEventListener('touchend', function () {
      touchTimer = setTimeout(function () {
        paused = false;
      }, 4000);
    }, { passive: true });
  }

  // İlk açılış (Öncelikli ilk haberle başlar)
  show(havuzIndexleri[0], true);

  // 5 saniyede bir otomatik döngü (Sadece öncelikli havuz içinde döner)
  setInterval(function () {
    if (paused) return;

    var availableIndexes = havuzIndexleri.filter(function (idx) {
      return recentIndexes.indexOf(idx) === -1;
    });

    if (availableIndexes.length === 0) {
      var pos = havuzIndexleri.indexOf(current);
      availableIndexes = [havuzIndexleri[(pos + 1) % havuzIndexleri.length]];
    }

    var randomIndex = availableIndexes[Math.floor(Math.random() * availableIndexes.length)];
    show(randomIndex, false);

  }, INTERVAL);

  // Manşet alanının üstüne gelince de otomatik kaymayı duraklat
  if (statement) {
    statement.addEventListener('mouseenter', function () { paused = true; });
    statement.addEventListener('mouseleave', function () { paused = false; });
  }
});