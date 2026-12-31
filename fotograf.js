document.addEventListener('DOMContentLoaded', function () {
  var grid = document.getElementById('icerik') || document.querySelector('.photo-grid');
  if (!grid || typeof HABERLER === 'undefined' || !Array.isArray(HABERLER)) return;

  // URL'de ?haber=haber-id varsa filtrelemek için al
  var params = new URLSearchParams(window.location.search);
  var filtreHaberId = params.get('haber');

  // 1. Tüm haberlerin galeri (ve kapak) fotoğraflarını topla
  // Ayrıca her haberin kendi galerisini ayrı ayrı sakla ki tıklayınca bağlı olduğu galeri açılsın
  var tumFotograflar = [];
  var haberGalerileri = {}; // { "haber-id": { haber, fotograflar: [...] } }

  HABERLER.forEach(function (haber) {
    if (filtreHaberId && haber.id !== filtreHaberId) return;

    var galeriListesi = [];

    if (Array.isArray(haber.galeri) && haber.galeri.length > 0) {
      haber.galeri.forEach(function (item) {
        var src = typeof item === 'string' ? item : item.gorsel;
        var aciklama = typeof item === 'string' ? '' : (item.aciklama || '');
        if (!src) return;
        galeriListesi.push({
          src: src,
          aciklama: aciklama,
          haberId: haber.id,
          haberBaslik: haber.baslik || '',
          kategori: haber.kategori || ''
        });
      });
    } else if (haber.gorsel) {
      // Eğer haberin ayrıca galeri dizisi yoksa ana görselini al
      galeriListesi.push({
        src: haber.gorsel,
        aciklama: haber.gorselAciklama || '',
        haberId: haber.id,
        haberBaslik: haber.baslik || '',
        kategori: haber.kategori || ''
      });
    }

    if (galeriListesi.length > 0) {
      haberGalerileri[haber.id] = galeriListesi;
      galeriListesi.forEach(function (foto, idx) {
        foto.galeriIndex = idx; // Kendi galerisi içindeki sırası
        tumFotograflar.push(foto);
      });
    }
  });

  // 2. Puzzle / Mozaik hissi için fotoğrafları rastgele karıştır (filtre yoksa)
  if (!filtreHaberId) {
    for (var i = tumFotograflar.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var gecici = tumFotograflar[i];
      tumFotograflar[i] = tumFotograflar[j];
      tumFotograflar[j] = gecici;
    }
  }

  // 3. Lightbox (Pop-Up) oluştur
  var box = document.createElement('div');
  box.className = 'lightbox';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', 'Fotoğraf galerisi');

  var boxImg = document.createElement('div');
  boxImg.className = 'lightbox__img';

  var boxCap = document.createElement('p');
  boxCap.className = 'lightbox__cap';

  var boxStoryLink = document.createElement('a');
  boxStoryLink.className = 'lightbox__story-link';
  boxStoryLink.textContent = 'Habere git →';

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
  box.appendChild(boxStoryLink);
  box.appendChild(btnClose);
  box.appendChild(btnPrev);
  box.appendChild(btnNext);
  document.body.appendChild(box);

  var aktifGaleri = [];
  var aktifIndex = 0;

  function renderLightbox() {
    if (!aktifGaleri.length) return;
    aktifIndex = (aktifIndex + aktifGaleri.length) % aktifGaleri.length;
    var f = aktifGaleri[aktifIndex];

    boxImg.style.backgroundImage = 'url("' + String(f.src).replace(/"/g, '%22') + '")';

    var sayac = aktifGaleri.length > 1 ? '(' + (aktifIndex + 1) + ' / ' + aktifGaleri.length + ') ' : '';
    boxCap.textContent = sayac + (f.aciklama || f.haberBaslik);

    boxStoryLink.href = 'haber.html?id=' + f.haberId;
    boxStoryLink.textContent = 'Habere git: ' + f.haberBaslik + ' →';

    // Tek fotoğraflı galeride okları gizle
    var okGorunsun = aktifGaleri.length > 1 ? 'flex' : 'none';
    btnPrev.style.display = okGorunsun;
    btnNext.style.display = okGorunsun;
  }

  function acLightbox(haberId, baslangicIndex) {
    aktifGaleri = haberGalerileri[haberId] || [];
    if (!aktifGaleri.length) return;
    aktifIndex = baslangicIndex || 0;
    renderLightbox();
    box.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    btnClose.focus();
  }

  function kapatLightbox() {
    box.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  btnClose.addEventListener('click', kapatLightbox);
  btnPrev.addEventListener('click', function (e) {
    e.stopPropagation();
    aktifIndex--;
    renderLightbox();
  });
  btnNext.addEventListener('click', function (e) {
    e.stopPropagation();
    aktifIndex++;
    renderLightbox();
  });
  box.addEventListener('click', function (e) {
    if (e.target === box) kapatLightbox();
  });

  document.addEventListener('keydown', function (e) {
    if (!box.classList.contains('is-open')) return;
    if (e.key === 'Escape') kapatLightbox();
    else if (e.key === 'ArrowLeft') {
      aktifIndex--;
      renderLightbox();
    } else if (e.key === 'ArrowRight') {
      aktifIndex++;
      renderLightbox();
    }
  });

  // 4. Başlıksız, boşluksuz, puzzle/mozaik duvarı çiz
  grid.innerHTML = '';
  grid.classList.add('photo-mosaic');

  // Puzzle hissi için farklı boyut/oran sınıfları
  var boyutlar = ['tile--wide', 'tile--tall', 'tile--big', 'tile--normal', 'tile--normal'];

  tumFotograflar.forEach(function (foto, idx) {
    var tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'mosaic-tile ' + boyutlar[idx % boyutlar.length];
    tile.style.backgroundImage = 'url("' + String(foto.src).replace(/"/g, '%22') + '")';
    tile.setAttribute('aria-label', foto.haberBaslik + ' galerisini aç');

    tile.addEventListener('click', function () {
      acLightbox(foto.haberId, foto.galeriIndex);
    });

    grid.appendChild(tile);
  });
});