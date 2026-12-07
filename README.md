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

## 5. Sıfırdan Lokale Kurulum ve Çalıştırma (Adım Adım)

Hiç deneyimi olmayan kullanıcılar dahi aşağıdaki adımları izleyerek **Helios**'u bilgisayarına kurup ekran koruyucu veya eğitim aracı olarak çalıştırabilir. *(Tüm görseller ve eğitim verileri yerel üretilir; `.env.example` içindeki API anahtarını doldurmanız **gerekmez**.)*

### Adım 1: Gereksinimler
* Bilgisayarınızda **[Node.js (LTS v18 veya üzeri)](https://nodejs.org/)** kurulu olmalıdır.
* Kurulumu doğrulamak için PowerShell veya Terminal'de şu komutları çalıştırın:
  ```powershell
  node -v
  npm -v
  ```

### Adım 2: Projeyi İndirin ve Bağımlılıkları Kurun
```powershell
git clone https://github.com/sahinbunyamin/solar-system-scrsaver-and-training-material.git
cd solar-system-scrsaver-and-training-material
npm install
```
*(Eğer ZIP olarak indirdiyseniz klasörü çıkartın, klasörün içinde PowerShell açın ve doğrudan `npm install` çalıştırın.)*

### Adım 3: Uygulamayı Başlatın

#### Seçenek A — Hızlı Başlatma (Geliştirme / Günlük Kullanım)
```powershell
npm run dev
```
Komut çalıştıktan sonra tarayıcınızda şu adresi açın:
👉 **`http://localhost:3000`**

#### Seçenek B — Tam Çevrimdışı PWA Modu (Önerilen Kurulum)
Öğrenci/öğretmen bilgisayarlarına bağımsız masaüstü uygulaması (PWA) olarak kurmak veya internetsiz kullanmak için önce üretim paketini derleyin, ardından önizleme sunucusunu başlatın:
```powershell
npm run build      # Çevrimdışı PWA destekli üretim paketini (dist/) oluşturur
npm run preview    # Üretim sunucusunu başlatır (varsayılan: http://localhost:4173)
```
> **Önemli Not:** `dist/index.html` dosyasına doğrudan çift tıklayarak (`file:///`) açmaya çalışmayın; modern tarayıcılar güvenlik nedeniyle ES modüllerini ve çevrimdışı PWA servisini engeller (boş ekran çıkar). Daima `npm run preview` veya WAMP/Apache/Nginx gibi bir yerel HTTP sunucusu üzerinden açın.

---

## 6. Sık Karşılaşılan Sorunlar ve Çözümleri

| Sorun / Hata | Nedeni | Kesin Çözümü |
| :--- | :--- | :--- |
| `'npm' is not recognized` | Node.js kurulu değil veya kurulumdan sonra terminal yeniden başlatılmadı. | Node.js LTS kurun ve PowerShell/Terminal penceresini kapatıp yeniden açın. |
| `dist/index.html` açılınca boş siyah ekran | Dosya `file:///` protokolüyle doğrudan açılmış. | `npm run preview` çalıştırıp `http://localhost:4173` adresinden açın. |
| **Uygulamayı Kur** düğmesi görünmüyor | PWA kurulumu yalnızca `http://localhost` veya `https://` üzerinden ve `npm run build` + `preview` ile tam çalışır (veya uygulama zaten kuruludur). | `npm run build` sonrası `http://localhost:4173` üzerinden açın. |
| `Port 3000 is already in use` | 3000 portu başka bir uygulama tarafından kullanılıyor. | `npx vite --port=3005` ile farklı bir porttan başlatın. |
| `net::ERR_INTERNET_DISCONNECTED` (`localhost` üzerinde) | Chrome/Edge DevTools'taki "Çevrimdışı / Offline" modu `localhost` trafiğini de keser. | Gerçek çevrimdışı testi için DevTools'u normal ("Kısıtlama yok") bırakıp bilgisayarın Wi-Fi/Ethernet bağlantısını kapatın. |
