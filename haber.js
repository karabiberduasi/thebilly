document.addEventListener('DOMContentLoaded', function () {
  // 1. URL'deki parametreden haber id'sini al (?id=haber-1 gibi)
  var params = new URLSearchParams(window.location.search);
  var haberId = params.get('id') || 'haber-1';

  // 2. Veri kontrolü
  if (typeof HABERLER === 'undefined' || !HABERLER.length) {
    console.error("HABERLER verisi bulunamadı!");
    return;
  }

  // 3. Eşleşen haberi bul, bulamazsa ilk haberi getir
  var haber = HABERLER.find(function (item) {
    return item.id === haberId;
  }) || HABERLER[0];

  // 4. Başlık ve meta alanlarını doldur
  document.title = haber.baslik + " – The Billy";
  
  var elKategori = document.getElementById('h-kategori');
  var elBaslik = document.getElementById('h-baslik');
  var elOzet = document.getElementById('h-ozet');
  var elYazar = document.getElementById('h-yazar');
  var elTarih = document.getElementById('h-tarih');
  var elSure = document.getElementById('h-sure');

  if (elKategori) elKategori.textContent = haber.kategori || '';
  if (elBaslik) elBaslik.textContent = haber.baslik || '';
  if (elOzet) elOzet.textContent = haber.ozet || '';
  if (elYazar) elYazar.textContent = haber.yazar || '';
  if (elTarih) elTarih.textContent = haber.tarih || '';
  if (elSure) elSure.textContent = haber.sure || '';

  // 5. Görsel alanını doldur
  var elGorsel = document.getElementById('h-gorsel');
  var elGorselAciklama = document.getElementById('h-gorsel-aciklama');

  if (elGorsel && haber.gorsel) {
    elGorsel.style.backgroundImage = 'url("' + haber.gorsel + '")';
    elGorsel.classList.add('has-image');
  }
  if (elGorselAciklama) {
    elGorselAciklama.textContent = haber.gorselAciklama || '';
  }

  // 6. Paragrafları ve ## alt başlıkları içeriğe bas
  var elMetin = document.getElementById('h-metin');
  if (elMetin && Array.isArray(haber.metin)) {
    elMetin.innerHTML = '';
    haber.metin.forEach(function (satir) {
      if (satir.startsWith('## ')) {
        var h2 = document.createElement('h2');
        h2.textContent = satir.replace('## ', '');
        elMetin.appendChild(h2);
      } else {
        var p = document.createElement('p');
        p.textContent = satir;
        elMetin.appendChild(p);
      }
    });
  }

  // 7. Sağ taraftaki "Diğer haberler" listesini doldur
  var elDiger = document.getElementById('h-diger');
  if (elDiger) {
    elDiger.innerHTML = '';
    HABERLER.filter(function (item) { return item.id !== haber.id; }).forEach(function (diger) {
      var itemDiv = document.createElement('article');
      itemDiv.className = 'rail-item';
      
      var bgStyle = diger.gorsel ? ' style="background-image:url(\'' + diger.gorsel + '\')"' : '';
      
      itemDiv.innerHTML = 
        '<div class="rail-item__photo"' + bgStyle + '></div>' +
        '<div class="rail-item__body">' +
          '<span class="tag tag--small">' + (diger.kategori || '') + '</span>' +
          '<a href="haber.html?id=' + diger.id + '">' + diger.baslik + '</a>' +
        '</div>';
      
      elDiger.appendChild(itemDiv);
    });
  }
 // 8. Habere Ait Foto Galeri + Ekran Ortası Pop-Up (Lightbox)
  var elGaleriWrapper = document.getElementById('h-galeri-wrapper');
  var elGaleri = document.getElementById('h-galeri');

  if (elGaleriWrapper && elGaleri && Array.isArray(haber.galeri) && haber.galeri.length > 0) {
    elGaleriWrapper.style.display = 'block';
    elGaleri.innerHTML = '';

    var aktifIndex = 0;

    // --- POP-UP (LIGHTBOX) OLUŞTURMA ---
    var box = document.createElement('div');
    box.className = 'lightbox';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', 'Fotoğraf büyütme');

    var boxImg = document.createElement('div');
    boxImg.className = 'lightbox__img';

    var boxCap = document.createElement('p');
    boxCap.className = 'lightbox__cap';

    var btnClose = document.createElement('button');
    btnClose.type = 'button';
    btnClose.className = 'lightbox__btn lightbox__btn--close';
    btnClose.textContent = '✕';
    btnClose.setAttribute('aria-label', 'Kapat');

    var btnPrev = document.createElement('button');
    btnPrev.type = 'button';
    btnPrev.className = 'lightbox__btn lightbox__btn--prev';
    btnPrev.textContent = '←';
    btnPrev.setAttribute('aria-label', 'Önceki fotoğraf');

    var btnNext = document.createElement('button');
    btnNext.type = 'button';
    btnNext.className = 'lightbox__btn lightbox__btn--next';
    btnNext.textContent = '→';
    btnNext.setAttribute('aria-label', 'Sonraki fotoğraf');

    box.appendChild(boxImg);
    box.appendChild(boxCap);
    box.appendChild(btnClose);
    box.appendChild(btnPrev);
    box.appendChild(btnNext);
    document.body.appendChild(box);

    function lightboxRender(idx) {
      aktifIndex = (idx + haber.galeri.length) % haber.galeri.length;
      var item = haber.galeri[aktifIndex];
      var src = typeof item === 'string' ? item : item.gorsel;
      var cap = typeof item === 'string' ? '' : (item.aciklama || '');

      boxImg.style.backgroundImage = src ? 'url("' + String(src).replace(/"/g, '%22') + '")' : '';
      var sayac = '(' + (aktifIndex + 1) + ' / ' + haber.galeri.length + ') ';
      boxCap.textContent = sayac + (cap || haber.baslik);
    }

    function lightboxAc(idx) {
      lightboxRender(idx);
      box.classList.add('is-open');
      document.body.style.overflow = 'hidden'; // Arkadaki sayfanın kaymasını kilitle
      btnClose.focus();
    }

    function lightboxKapat() {
      box.classList.remove('is-open');
      document.body.style.overflow = '';
    }

    btnClose.addEventListener('click', lightboxKapat);
    btnPrev.addEventListener('click', function (e) {
      e.stopPropagation();
      lightboxRender(aktifIndex - 1);
    });
    btnNext.addEventListener('click', function (e) {
      e.stopPropagation();
      lightboxRender(aktifIndex + 1);
    });
    box.addEventListener('click', function (e) {
      if (e.target === box) lightboxKapat();
    });

    document.addEventListener('keydown', function (e) {
      if (!box.classList.contains('is-open')) return;
      if (e.key === 'Escape') lightboxKapat();
      else if (e.key === 'ArrowLeft') lightboxRender(aktifIndex - 1);
      else if (e.key === 'ArrowRight') lightboxRender(aktifIndex + 1);
    });

    // --- SAĞ SÜTUN GALERİ KARTI ---
    var sahne = document.createElement('div');
    sahne.className = 'story-gallery__stage';
    sahne.title = 'Büyütmek için tıklayın';

    var buyutRozet = document.createElement('span');
    buyutRozet.className = 'story-gallery__zoom-badge';
    buyutRozet.textContent = '⤢ Büyüt';
    sahne.appendChild(buyutRozet);

    // Ana görsele tıklayınca pop-up aç
    sahne.addEventListener('click', function () {
      lightboxAc(aktifIndex);
    });

    var aciklamaEl = document.createElement('p');
    aciklamaEl.className = 'story-gallery__caption';

    var thumbs = document.createElement('div');
    thumbs.className = 'story-gallery__thumbs';

    function galeriGoster(idx) {
      aktifIndex = idx;
      var item = haber.galeri[idx];
      var src = typeof item === 'string' ? item : item.gorsel;
      var cap = typeof item === 'string' ? '' : (item.aciklama || '');

      sahne.style.backgroundImage = src ? 'url("' + String(src).replace(/"/g, '%22') + '")' : '';
      aciklamaEl.textContent = cap;

      var tumThumb = thumbs.querySelectorAll('button');
      tumThumb.forEach(function (b, i) {
        b.classList.toggle('is-active', i === idx);
      });
    }

    haber.galeri.forEach(function (item, idx) {
      var src = typeof item === 'string' ? item : item.gorsel;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'story-gallery__thumb';
      btn.style.backgroundImage = src ? 'url("' + String(src).replace(/"/g, '%22') + '")' : '';
      btn.setAttribute('aria-label', (idx + 1) + '. fotoğrafı göster');
      btn.addEventListener('click', function () {
        galeriGoster(idx);
      });
      thumbs.appendChild(btn);
    });

    var arsivLink = document.createElement('a');
    arsivLink.href = 'fotograf.html?haber=' + haber.id;
    arsivLink.className = 'story-gallery__all-link';
    arsivLink.textContent = 'Fotoğraf galerisinde gör (' + haber.galeri.length + ') →';

    elGaleri.appendChild(sahne);
    elGaleri.appendChild(aciklamaEl);
    elGaleri.appendChild(thumbs);
    elGaleri.appendChild(arsivLink);

    galeriGoster(0);
  }
  // 8.5 Rastgele Köşe Yazısı Kutusu (ekip.js -> Mehmet Taşdöğen bilgileriyle)
  var elKoseWrapper = document.getElementById('h-kose-wrapper');
  var elKoseYazar = document.getElementById('h-kose-yazar');
  var elKoseIcerik = document.getElementById('h-kose-icerik');

  if (elKoseWrapper && elKoseYazar && elKoseIcerik && Array.isArray(HABERLER) && haber.koseYazisi !== true) {
    var koseYazilari = HABERLER.filter(function (item) {
      return item && item.koseYazisi === true && item.id !== haber.id;
    });

    if (koseYazilari.length > 0) {
      var secilenKose = koseYazilari[Math.floor(Math.random() * koseYazilari.length)];

      var yazarBilgi = null;
      if (typeof EKIP !== 'undefined' && Array.isArray(EKIP)) {
        yazarBilgi = EKIP.find(function (u) {
          return u.isim && u.isim.toLowerCase().indexOf('mehmet taşdöğen') !== -1;
        });
      }

      var yazarIsim = (yazarBilgi && yazarBilgi.isim) ? yazarBilgi.isim : 'Mehmet Taşdöğen';
      var yazarTitre = (yazarBilgi && yazarBilgi.titre) ? yazarBilgi.titre : 'Köşe Yazarı/Gazeteci';
      var yazarFoto = (yazarBilgi && yazarBilgi.foto) ? encodeURI(yazarBilgi.foto).replace(/"/g, '%22') : '';

     elKoseYazar.innerHTML =
        '<div class="column-box__photo"' + (yazarFoto ? ' style="background-image:url(\'' + yazarFoto + '\')"' : '') + '></div>' +
        '<div class="column-box__author-meta">' +
          '<strong class="column-box__author-name">' + yazarIsim + '</strong>' +
          '<span class="column-box__author-role">' + yazarTitre + '</span>' +
        '</div>';

      // Köşe yazısının gerçek metnini (paragraf dizisi veya düz metin) hazırla
      var koseMetinHtml = '';
      if (Array.isArray(secilenKose.metin) && secilenKose.metin.length > 0) {
        koseMetinHtml = secilenKose.metin.map(function (p) {
          return '<p>' + p + '</p>';
        }).join('');
      } else if (typeof secilenKose.metin === 'string' && secilenKose.metin.trim()) {
        koseMetinHtml = '<p>' + secilenKose.metin + '</p>';
      } else if (secilenKose.ozet) {
        koseMetinHtml = '<p>' + secilenKose.ozet + '</p>';
      }

      elKoseIcerik.innerHTML =
        '<h3 class="column-box__title"><a href="haber.html?id=' + secilenKose.id + '">' + secilenKose.baslik + '</a></h3>' +
        '<div class="column-box__text">' + koseMetinHtml + '</div>' +
        '<a class="column-box__link" href="haber.html?id=' + secilenKose.id + '">Devamı için tıkla →</a>';

      // 'block' DEĞİL 'flex' olmalı ki CSS'teki yükseklik ve kesme kuralı çalışsın!
      elKoseWrapper.style.display = 'flex';
      // Köşe yazısı kutusunun maksimum yüksekliğini haber metninin yüksekliğine eşitle
      function koseYuksekliginiEsitle() {
        var elHaberBody = document.querySelector('.story__body');
        if (elHaberBody && window.innerWidth > 1150) {
          elKoseWrapper.style.maxHeight = elHaberBody.offsetHeight + 'px';
        } else {
          elKoseWrapper.style.maxHeight = '';
        }
      }
      setTimeout(koseYuksekliginiEsitle, 150);
      window.addEventListener('resize', koseYuksekliginiEsitle);
    }
  }
  // 9. Sağ Sütunu ("Diğer haberler") Sol Metin Yüksekliğiyle Eşitle
  function sagSutunYukseklikEsitle() {
    var solSutun = document.getElementById('h-metin');
    var sagSutun = document.querySelector('.story__more');
    var digerListe = document.getElementById('h-diger');

    if (!solSutun || !sagSutun || !digerListe) return;

    var kartlar = Array.prototype.slice.call(digerListe.querySelectorAll('.rail-item'));

    // Mobilde (900px altı) sütunlar alt alta olduğu için ilk 4 haberi gösterip bırak
    if (window.innerWidth <= 900) {
      kartlar.forEach(function (kart, idx) {
        kart.style.display = idx < 4 ? '' : 'none';
      });
      return;
    }

    // Önce hepsini görünür yapıp gerçek yüksekliği ölçelim
    kartlar.forEach(function (kart) {
      kart.style.display = '';
    });

    var hedefYukseklik = solSutun.offsetHeight;

    // En az 3 haber her zaman görünsün (çok kısa haberlerde sağ taraf bomboş kalmasın)
    for (var i = 0; i < kartlar.length; i++) {
      if (i < 3) continue;
      if (sagSutun.offsetHeight > hedefYukseklik) {
        kartlar[i].style.display = 'none';
      }
    }
  }

  // Sayfa çizildikten hemen sonra ve pencere boyutu değiştiğinde çalıştır
  setTimeout(sagSutunYukseklikEsitle, 50);
  window.addEventListener('load', sagSutunYukseklikEsitle);
  window.addEventListener('resize', sagSutunYukseklikEsitle);
});
// 10. Sağ Üst Modern Gazete Kartı (Tarih, Saat, Eskişehir Canlı Hava Durumu)
  var elEdGun = document.getElementById('ed-gun');
  var elEdAyYil = document.getElementById('ed-ay-yil');
  var elEdHaftaGun = document.getElementById('ed-hafta-gun');
  var elEdSaat = document.getElementById('ed-saat');
  var elEdSicaklik = document.getElementById('ed-sicaklik');
  var elEdDurum = document.getElementById('ed-durum');

  if (elEdGun && elEdAyYil && elEdHaftaGun) {
    function tarihSaatGuncelle() {
      var simdi = new Date();
      var gun = String(simdi.getDate()).padStart(2, '0');
      var ay = simdi.toLocaleDateString('tr-TR', { month: 'long' }).toLocaleUpperCase('tr-TR');
      var yil = simdi.getFullYear();
      var haftaGun = simdi.toLocaleDateString('tr-TR', { weekday: 'long' }).toLocaleUpperCase('tr-TR');
      var saat = simdi.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });

      elEdGun.textContent = gun;
      elEdAyYil.textContent = ay + ' ' + yil;
      elEdHaftaGun.textContent = haftaGun;
      if (elEdSaat) elEdSaat.textContent = saat + ' · TSİ';
    }

    tarihSaatGuncelle();
    setInterval(tarihSaatGuncelle, 30000);
  }

  if (elEdSicaklik && elEdDurum && typeof fetch === 'function') {
    var wmoKodlari = {
      0: 'Açık', 1: 'Az Bulutlu', 2: 'Parçalı Bulutlu', 3: 'Bulutlu',
      45: 'Sisli', 48: 'Kırağı Sisli',
      51: 'Hafif Çisenti', 53: 'Çisenti', 55: 'Yoğun Çisenti',
      61: 'Hafif Yağmurlu', 63: 'Yağmurlu', 65: 'Şiddetli Yağmur',
      71: 'Hafif Karlı', 73: 'Kar Yağışlı', 75: 'Yoğun Karlı',
      80: 'Sağanak Yağış', 95: 'Fırtınalı'
    };

    // Eskişehir koordinatları (39.7767, 30.5206) - API key gerektirmez
    fetch('https://api.open-meteo.com/v1/forecast?latitude=39.7767&longitude=30.5206&current_weather=true')
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (data && data.current_weather) {
          var cw = data.current_weather;
          elEdSicaklik.textContent = Math.round(cw.temperature) + '°C';
          elEdDurum.textContent = wmoKodlari[cw.weathercode] || 'Güncel';
        }
      })
      .catch(function () {
        elEdDurum.textContent = 'Eskişehir';
      });
  }
// 11. Orta Kutu: Canlı Döviz Kurları (USD, EUR, GBP -> TRY)
  var elMkUsd = document.getElementById('mk-usd');
  var elMkEur = document.getElementById('mk-eur');
  var elMkGbp = document.getElementById('mk-gbp');
  var elMkStatus = document.getElementById('mk-status');

  if (elMkUsd && elMkEur && elMkGbp && typeof fetch === 'function') {
    fetch('https://open.er-api.com/v6/latest/USD')
      .then(function (r) {
        if (!r.ok) throw new Error('API hatası');
        return r.json();
      })
      .then(function (data) {
        if (data && data.rates && data.rates.TRY) {
          var usdToTry = data.rates.TRY;
          var eurToTry = data.rates.EUR ? (usdToTry / data.rates.EUR) : null;
          var gbpToTry = data.rates.GBP ? (usdToTry / data.rates.GBP) : null;

          elMkUsd.textContent = usdToTry.toFixed(2).replace('.', ',') + ' ₺';
          if (eurToTry) elMkEur.textContent = eurToTry.toFixed(2).replace('.', ',') + ' ₺';
          if (gbpToTry) elMkGbp.textContent = gbpToTry.toFixed(2).replace('.', ',') + ' ₺';

          if (elMkStatus && data.time_last_update_utc) {
            var guncelleme = new Date(data.time_last_update_utc);
            elMkStatus.textContent = 'Güncelleme: ' + guncelleme.toLocaleDateString('tr-TR');
          } else if (elMkStatus) {
            elMkStatus.textContent = 'Canlı kur verisi';
          }
        }
      })
      .catch(function () {
        if (elMkStatus) elMkStatus.textContent = 'Kur verisi alınamadı';
      });
  }