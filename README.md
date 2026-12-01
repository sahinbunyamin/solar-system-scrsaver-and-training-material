# Helios — Güneş Sistemi Ekran Koruyucu ve Eğitim Uygulaması

**Dil / Language:** Türkçe | [English](./ReadMeEng.md)

![Helios Güneş Sistemi Önizleme](./docs/preview.jpg)

> **10 Saniyelik Video Önizleme Eklemek İçin (GitHub):**  
> GitHub, depodaki yerel `.webm` dosyalarını `<video>` etiketiyle doğrudan oynatmaz. Uygulamadan kaydettiğiniz 10 saniyelik `.webm` videoyu README içinde doğrudan oynatılabilir hâle getirmek için GitHub'da bu dosyayı **Düzenle (kalem simgesi)** ile açıp `.webm` dosyasını doğrudan metin alanına **sürükleyip bırakmanız** yeterlidir. GitHub videoyu otomatik yükleyip oynatıcı olarak gömecektir.

**Helios**, siyah uzay arka planında Güneş Sistemi'ni gerçekçi ışık efektleriyle canlandıran, hem **sinematik ekran koruyucu** hem de **öğrenciler için etkileşimli astronomi eğitim aracı** olarak kullanılabilen tek bir 3B uygulamadır.

---

## 1. Ekran Koruyucu (Screensaver) Kullanımı

Uygulama açıldığında doğrudan ekran koruyucu modunda başlar.

- **Otomatik Gizlenen Arayüz:** Fare 5 saniye hareket etmediğinde tüm düğmeler ve imleç kendiliğinden gizlenir; ekran tamamen uzay görüntüsüne bırakılır.
- **Tam Ekran:** Alt paneldeki **Tam Ekran** düğmesine tıklayın veya klavyeden `F` tuşuna basın.
- **Önerilen Ekran Koruyucu Ayarları:**
  - Hız: Sakin ve akıcı bir süzülüş için `0.5×` veya `1×`
  - Güneş Parlaklığı: Gözü almayan hareketli turuncu yüzey için `%35 – %50`
  - Kamera Açısı: `Geniş Sistem`, `Güneşsiz Açı` veya `Ekliptik`
  - Kontrolleri anında gizlemek için `H` tuşuna basabilirsiniz.
- **Ekran Koruyucu Videosu Kaydetme (`.webm`):**
  1. İstediğiniz kamera açısını, hızı ve Güneş parlaklığını seçin.
  2. Alt paneldeki **Video Kaydet** düğmesine tıklayın (isterseniz `H` tuşuyla paneli küçültebilirsiniz; kayıt arka planda temiz görüntü alır).
  3. Yeterli süre dolduğunda **Bitir** düğmesine tıklayın; video bilgisayarınıza `.webm` dosyası olarak otomatik indirilir.
  4. İndirdiğiniz videoyu dilediğiniz ekran koruyucu oynatıcısında (ör. Lively Wallpaper, Aerial/Video Screensaver araçları) döngüye alabilirsiniz.

---

## 2. Öğrenci ve Öğretmenler İçin Eğitim Modu

Öğrencilerin kullanması için ek bir program kurmasına gerek yoktur; modern herhangi bir tarayıcı (Chrome, Edge, Safari, Firefox) yeterlidir.

### Eğitim Modunu Başlatma
1. Alt kontrol panelinden **Eğitim Modu** düğmesine tıklayın (veya `E` tuşuna basın).
2. **İpucu (Üzerine Gelme):** Farenizi Güneş'in, gezegenlerin, uyduların veya Asteroit Kuşağı'nın üzerine getirdiğinizde hızlı bilgi ipucu görünür.
3. **Detaylı Bilgi Kartı (Tıklama):** Herhangi bir gök cismine tıkladığınızda sağ üstte çap, Güneş'e uzaklık, yörünge süresi, sıcaklık/uydu bilgisi ve *"Biliyor muydunuz?"* notunu içeren bilgi kartı açılır.
4. **Yakından İnceleme:** Kart içindeki **Yakından İncele** düğmesiyle veya alt paneldeki gezegen adlarına tıklayarak kamerayı doğrudan o gezegene kilitleyebilirsiniz. Fareyle sürükleyerek gezegenin her açısına bakabilir, kaydırma tekerleğiyle yakınlaşıp uzaklaşabilirsiniz.
5. **Kamera Kaybolursa:** Görüş açısı elle düzeltilemeyecek bir konuma gelirse alt paneldeki **Varsayılan Açı** düğmesine (veya `R` tuşuna) tıklayarak anında başlangıç görünümüne dönebilirsiniz.

### Etkileşimli Gök Cisimleri
- **Yıldız:** Güneş
- **Gezegenler:** Merkür, Venüs, Dünya, Mars, Jüpiter, Satürn, Uranüs, Neptün
- **Uydular ve Kuşak:** Ay (Dünya), İo · Europa · Ganymede (Jüpiter), Titan (Satürn), Asteroit Kuşağı

### Ek Yazılımsız Kurulum ve Çevrimdışı (İnternetsiz) Kullanım
Helios, kurulum destekli bir **PWA (Progressive Web App)** uygulamasıdır. İlk açılıştan sonra tüm 3B dokular ve eğitim içerikleri cihazda önbelleğe alınır.

- **Bilgisayar (Windows / macOS / Chromebook) ve Android:** Alt panelde görünen **Uygulamayı Kur** düğmesine (veya tarayıcı adres çubuğundaki kurulum simgesine) tıklayın. Uygulama masaüstüne bağımsız bir program gibi eklenir ve internet olmadan da açılır.
- **iPad / iPhone (Safari):** Alt paneldeki **Uygulamayı Kur** düğmesine dokunup ekrandaki adımları izleyin (*Paylaş → Ana Ekrana Ekle*).

---

## 3. Kontrol Paneli Özeti

| Kontrol | Görevi |
| :--- | :--- |
| **Eğitim Modu** | Gezegen ipuçlarını ve tıklanabilir bilgi kartlarını açar / kapatır |
| **Oynat / Duraklat** | Yörünge hareketini durdurur veya devam ettirir |
| **Hız (`0.5×` – `8×`)** | Gezegenlerin yörüngedeki hareket hızını ayarlar |
| **Güneş (`%10` – `%150`)** | Güneş parlaklığını ve parıltı şiddetini ayarlar |
| **Yörüngeler** | Gezegen yörünge çizgilerini gösterir / gizler |
| **Varsayılan Açı** | Kamerayı her durumdan başlangıç fabrika açısına döndürür |
| **Video Kaydet** | Sahneyi doğrudan `.webm` video dosyası olarak kaydeder |
| **Uygulamayı Kur** | Çevrimdışı bağımsız uygulama kurulumunu başlatır |
| **Tam Ekran** | Tam ekran görünümünü açar / kapatır |
| **Geniş Sistem / Güneşsiz Açı / Ekliptik** | Genel uzay kamera açılarını seçer |
| **Merkür – Neptün** | Seçilen gezegeni yörüngesinde takip ederek yakından gösterir |

---

## 4. Klavye Kısayolları

| Tuş | İşlev |
| :--- | :--- |
| `Boşluk (Space)` | Oynat / Duraklat |
| `E` | Eğitim Modunu aç / kapat |
| `H` | Alt kontrol panelini gizle / göster |
| `F` | Tam ekranı aç / kapat |
| `R` veya `0` | Varsayılan fabrika kamera açısına dön |
| `1` – `8` | Sırasıyla Merkür (1) → Neptün (8) yakın inceleme |
| `Esc` | Açık bilgi kartını kapat |

---

## 5. Geliştiriciler İçin Yerel Çalıştırma

```bash
npm install
npm run dev      # Yerel geliştirme sunucusu
npm run build    # Çevrimdışı PWA destekli üretim paketi (dist/)
```
![Helios Güneş Sistemi Önizleme](./docs/gunes-sistemi-ekran-koruyucu-1796055012416.webm)
