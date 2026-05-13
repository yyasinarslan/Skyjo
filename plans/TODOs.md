# Skyjo Geliştirme Planı (TODOs) 📝

Bu dosya, Skyjo kart oyununun geliştirilmesi için önem sırasına göre belirlenmiş görevleri içerir.

---

## 🔴 Kritik Öncelikli (Oyun Kuralları ve Temel Mantık)

1.  **[x] Tur Bitirme Mantığı Düzeltmesi:** Bir oyuncu tüm kartlarını açtığında, diğer oyuncunun mutlaka son bir hamle yapması (son elini dönmesi) ve ardından turun bitmesi sağlanmalı.
2.  **[ ] Deste Yenileme Sistemi:** Çekme destesi bittiğinde, atma destesindeki kartlar (en üstteki hariç) karıştırılarak tekrar çekme destesi oluşturulmalı.
3.  **[x] Görsel Çekilen Kart Göstergesi:** Çekilen kartın `toast` veya `alert` yerine, çekme destesinin hemen yanında veya üzerinde animasyonlu bir şekilde gösterilmesi.
4.  **[x] Sıranın yanlış kişide oluşunu belirtme:** Yeni tur başladığında oyuncu etrafında yanan çerçeve (sıranın onda olduğunu belirten) yanlış oyuncuda olabiliyor,  kart destesine falan tıklayınca doğru yere geliyor hemen.

---

## 🟡 Orta Öncelikli (Kullanıcı Deneyimi ve Ayarlar)

4.  **[ ] Oyun Ayarları Paneli:**
    -   Bitiş puanı sınırı (50, 100, 200 vb.) seçebilme.
    -   Oyuncu sayısı belirleme (şimdilik 2 oyuncu sabit).
5.  **[ ] Veri Kalıcılığı (LocalStorage):** Sayfa yenilendiğinde aktif oyunun, skorların ve oyuncu isimlerinin kaybolmaması.
6.  **[ ] Görsel Geri Bildirim ve Animasyonlar:**
    -   Kartların desteden oyuncu alanına uçma efekti.
    -   Sütun temizleme sırasında parlama efekti.
    -   Oyun sonunda konfeti animasyonu.

---

## 🟢 Düşük Öncelikli / Uzun Vadeli (Modlar ve Yapı)

7.  **[x] AI / Tek Oyunculu Mod:** Bilgisayara karşı oynayabilme seçeneği (basit bir karar verme algoritması ile).
8.  **[ ] Peer-to-Peer (P2P) Multiplayer:** WebRTC veya benzeri bir teknoloji ile iki farklı cihazdan eş zamanlı oynayabilme.
9.  **[ ] Dosya Yapısı Refaktörü (En Son):**
    -   `style.css` dosyasının doldurulup HTML'den ayrılması.
    -   `script.js` dosyasının doldurulup HTML'den ayrılması.
    -   Kodun modüler (ES6 Modules) hale getirilmesi.

---

## ✍️ Notlar ve Gözlemler
-   "Son elini dönme" kuralı şu anki kodda tam olarak doğru çalışmıyor olabilir, kontrol edilmeli.
-   Çekilen kartın UI üzerinde belirgin bir alanda gösterilmesi oyuncu takibini kolaylaştıracaktır.
