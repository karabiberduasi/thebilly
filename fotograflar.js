// Eğer haberler dışında ekstra tekil fotoğraflar eklemek istersen buraya yazabilirsin (zorunlu değil)
var EKSTRA_FOTOGRAFLAR = [
  // { baslik: "Örnek Başlık", yazar: "The Billy", tarih: "11 Aralık 2026", oran: "4 / 3", gorsel: "images/ornek.jpg" }
];

// Tüm haberlerdeki kapak ve galeri fotoğraflarını otomatik tarayıp FOTOGRAFLAR dizisini üretir
var FOTOGRAFLAR = (function () {
  var sonuc = [];
  var eklenenYollar = {};
  var sayac = 1;

  function ekle(veri) {
    if (!veri || !veri.gorsel || !String(veri.gorsel).trim()) return;
    var yol = String(veri.gorsel).trim();

    // Aynı fotoğraf iki kere listelenmesin
    if (eklenenYollar[yol]) return;
    eklenenYollar[yol] = true;

    sonuc.push({
      id: "foto-" + sayac++,
      baslik: veri.baslik || "The Billy Arşiv",
      yazar: veri.yazar || "The Billy",
      tarih: veri.tarih || "",
      oran: veri.oran || "4 / 3",
      gorsel: yol,
      haberId: veri.haberId || "",
      haberBaslik: veri.haberBaslik || ""
    });
  }

  // 1. haberler.js içindeki bütün haberleri tara
  if (typeof HABERLER !== "undefined" && Array.isArray(HABERLER)) {
    HABERLER.forEach(function (haber) {
      if (!haber || haber.id === "manset") return;

      // Haberin ana kapak fotoğrafı
      if (haber.gorsel) {
        ekle({
          baslik: haber.gorselAciklama || haber.baslik,
          yazar: haber.yazar,
          tarih: haber.tarih,
          oran: "4 / 3",
          gorsel: haber.gorsel,
          haberId: haber.id,
          haberBaslik: haber.baslik
        });
      }

      // Haberin içindeki galeri fotoğrafları
      if (Array.isArray(haber.galeri)) {
        haber.galeri.forEach(function (item) {
          var src = typeof item === "string" ? item : (item && item.gorsel ? item.gorsel : "");
          var cap = (typeof item === "object" && item.aciklama) ? item.aciklama : haber.baslik;
          var oran = (typeof item === "object" && item.oran) ? item.oran : "4 / 3";

          ekle({
            baslik: cap,
            yazar: haber.yazar,
            tarih: haber.tarih,
            oran: oran,
            gorsel: src,
            haberId: haber.id,
            haberBaslik: haber.baslik
          });
        });
      }
    });
  }

  // 2. Varsa ekstra tekil fotoğrafları da ekle
  EKSTRA_FOTOGRAFLAR.forEach(function (f) {
    ekle(f);
  });

  return sonuc;
})();