<div align="center">

# 📝 Phrase Notes

**Web sayfalarından ve PDF'lerden alıntı, not ve kelime kartlarını tek tıkla kaydedin; yapışkan notlar (sticker) ile sayfa üzerinde çalışmaya devam edin ve hatırlama modunda pekiştirin.**

[![Manifest V3](https://img.shields.io/badge/Chrome-Manifest%20V3-4285F4?logo=googlechrome&logoColor=white)](manifest.json)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-Zero-22c55e)](#mimari-ve-gizlilik)
[![Tests](https://img.shields.io/badge/Tests-88%20Passing-16a34a)](#testler)
[![License: MIT](https://img.shields.io/badge/License-MIT-eab308.svg)](LICENSE)

[Özellikler](#-öne-çıkan-özellikler) · [Ekran Görüntüleri & Demolar](#-canlı-akış-ve-ekran-görüntüleri) · [Klavye Kısayolları](#-klavye-kısayolları) · [Kurulum](#-kurulum-geliştirici-modu) · [Yayınlama Rehberi](docs/PUBLISHING_GUIDE.md)

</div>

---

<p align="center">
  <img src="docs/assets/hero-dashboard.png" alt="Phrase Notes Çalışma Panosu" width="100%">
</p>

## 🎯 Neden Phrase Notes?

Phrase Notes; **öğrenciler, araştırmacılar, yazılımcılar ve dil öğrenenler** için tasarlanmış, derleme veya harici paket gerektirmeyen saf JavaScript tabanlı, **%100 yerel veri depolamalı** (gizlilik öncelikli) bir Chrome MV3 eklentisidir.

Okuduğunuz teknik dokümanlarda, makalelerde veya PDF dosyalarında:
- Önemli satırları **4 farklı renkte** tek tıkla vurgulayabilir,
- Bilmediğiniz kelimelerin **çevirisini, türünü, alternatif anlamlarını, telaffuzunu ve örnek cümlesini** seçer seçmez görebilir,
- Aldığınız notları **ekranın üzerine yapışkan not (sticker)** olarak iğneleyip istediğiniz gibi taşıyıp boyutlandırabilir,
- İşiniz bitince tek tuşla (`Alt+S`) tüm sticker'ları sağ alt köşede alt alta toplayıp gerektiğinde tam bıraktığınız yerden geri açabilirsiniz.

---

## 🎬 Canlı Akış ve Ekran Görüntüleri

### 1. Yapışkan Notlar (Sticker) & Köşe Rafı (`Alt+S`)
Vurguladığınız bir notun üzerine gelip **`📌`** ile sayfa üzerine yapışkan not olarak sabitleyin. Özel başlık yazın *(yazmazsanız otomatik olarak ilgili cümlenin başını gösterir)*, istediğiniz yere sürükleyin, köşesinden büyütüp küçültün; **`Alt+S`** ile sağ alt köşede alt alta toplayıp tekrar aynı yerlerinde açın.

<p align="center">
  <img src="docs/assets/sticky-notes-demo.gif" alt="Yapışkan Notlar ve Alt+S Köşe Rafı Demosu" width="88%">
</p>

---

### 2. Anında Kelime Çevirisi, Alternatif Anlamlar & Örnek Cümle
Kısa bir kelime veya ifade seçtiğinizde açılan araç çubuğu **otomatik olarak kelime moduna** geçer: çeviriyi, kelime türünü (`isim`, `sf.`, `fiil`), alternatif anlamları, **`🔊` telaffuz** butonunu ve **sözlük örnek cümlesini** *(yoksa sayfadaki gerçek bağlam cümlesini)* anında gösterir.

<p align="center">
  <img src="docs/assets/selection-vocab-pill.png" alt="Seçim Baloncuğu ve Anlık Kelime Çevirisi" width="88%">
</p>

### 3. Akıllı Not Pop-up'ı & Hızlı Kısayollar
`✏️ Not` ile açılan pop-up; tıklanabilir alternatif anlam çipleri, düzenlenebilir örnek cümle kutusu, bağlama duyarlı araştırma siteleri ve tek elle kontrol edilebilen kısayollar (`Alt+Enter`, `Alt+1..4`, `Alt+P`, `Delete`) sunar.

<p align="center">
  <img src="docs/assets/popup-workflow.gif" alt="Not Pop-up Akışı Demosu" width="88%">
</p>

---

### 4. Dahili PDF & Metin Çalışma Tahtası
Tarayıcı içinde yerleşik `pdf.js` motoruyla çalışan **PDF & Metin Tahtası**; PDF'lerdeki başlık hiyerarşisini (`H1`–`H3`), maddeli listeleri, şekil/grafik kırpımlarını ve İçindekiler (`Outline`) panelini okuma kağıdına dönüştürür. Bölünmüş (`Split`), Odak (`Focus`) ve Çalışma Notları (`Notes`) modları arasında anında geçiş yapabilirsiniz.

<p align="center">
  <img src="docs/assets/pdf-reader-split.png" alt="PDF ve Metin Çalışma Tahtası" width="100%">
</p>

---

## ✨ Öne Çıkan Özellikler

### 🚀 Sayfa Üzerinde Akıllı Not & Çeviri (`content.js`)
- **Bağlama Duyarlı Sade Araç Çubuğu:** Kısa kelime seçtiğinizde sözlük araçları (`📚 Tureng`, `💬 Context`), uzun metin seçtiğinizde araştırma siteleri (`🎓 Scholar`, `📖 Wiki`, `🌐 Web`) öne çıkar; diğerleri tek tıkla açılan `⋯` altında kalır.
- **Tam Paragraf Çevirisi & Araştırma:** Uzun bir paragraf seçildiğinde metin ilk cümleye kesilmez; pop-up içindeki `✦ Otomatik çevir` butonu ve araştırma motorları seçtiğiniz **tam metni** kullanır (`> 120` karakterlik paragraflarda `💬 Context` otomatik olarak Google Translate tam metin çevirisine yönlendirir).
- **Çift Yönlü Çeviri & Minimal Kelime Hover'ı:** Hem **İngilizce → Türkçe** hem **Türkçe → İngilizce** (aksansız Türkçe dahil) çalışır; kelime kartlarının üzerine gelindiğinde sadece çeviriyi gösteren sade baloncuk çıkar.
- **Sıkı Sayfa İzolasyonu & Terim Hatırlatma:** Bir sitede (ör. Wikipedia) alınan normal ders notları veya boş vurgular başka bir siteye (ör. `espressif.com`) asla sızmaz. Yalnızca anlamlı kelime/kavram kartları sayfalar arası kesikli alt çizgiyle hatırlatma modunda gösterilir *(Ayarlar'dan kapatılabilir)*.
- **Paragraf Yanı Not Butonu (`Alt+Shift+N`):** Metin seçmeden herhangi bir paragrafın sağ kenarında beliren düğmeyle bütün paragrafa not ekleyin.

### 📌 Yapışkan Notlar / Sticker Sistemi
- **Taşınabilir & Boyutlandırılabilir:** Üst çubuğundan sürükleyin, sağ alt köşesinden istediğiniz en/boy oranına getirin, köşeye çift tıklayarak otomatik yazı uzunluğuna sıfırlayın.
- **Kaydırma Çubuksuz Otomatik Yükseklik:** Sticker metin kutusu yazının uzunluğuna göre otomatik açılır.
- **Özel Başlık + Otomatik Fallback:** Başlık yazmazsanız vurgulanan cümlenin başını gösterir; daralttığınızda (`−`) bile hangi nota ait olduğunu hemen görürsünüz.
- **Köşe Rafı (`Alt+S`):** Tüm sticker'ları sağ alt köşede alt alta toplayıp tekrar aynı yerlerinde açın.

### 📋 Çalışma Panosu & Tekrar Modu (`notes.html`)
- **5 Hazır Tema:** `☀️ Açık`, `🌙 Gece`, `📜 Sepya`, `🌊 Nord`, `🌿 Adaçayı` — tüm sekmelerde canlı senkronize.
- **Çift Dil Desteği (EN / TR):** Arayüz dili tek tıkla canlı değişir; çeviri hedef dili (`TR`, `EN`, `DE`, `FR`, `ES`) özelleştirilebilir.
- **Çalışma Profilleri & Akıllı JSON Birleştirme:** Farklı ders veya projeler için profiller oluşturun; JSON dışa/içe aktarmada yerel daha yeni kayıtlar ezilmez, tekrar istatistikleri korunur. Tek tıkla **Markdown** özeti kopyalayın.
- **Tekrar (Recall) Modu:** Anlamları gizleyip *Bildim / Bilemedim* ile kendinizi test edin; ilerleme sayacı (`x/y`) ve *"Yalnızca bilemediklerim"* filtresiyle eksiklerinize odaklanın.
- **Özelleştirilebilir Araştırma Motorları:** Ayarlar altından `{q}` şablonuyla kendi araştırma veya yapay zeka sitelerinizi ekleyip sıralayabilirsiniz.

---

## ⌨️ Klavye Kısayolları

Tüm kısayolların tam ve detaylı listesi için **[docs/SHORTCUTS.md](docs/SHORTCUTS.md)** dosyasına göz atabilirsiniz.

| Kısayol | Kapsam | İşlev |
|---|---|---|
| `Alt + Shift + P` | Genel | Mini not çekmecesini aç / kapat (`chrome://extensions/shortcuts`) |
| `Alt + N` | Sayfa | Sayfa içi not çekmecesini (Bu Sayfa / Tüm Notlar) aç / kapat |
| `Alt + Shift + N` | Sayfa | İmlecin/odağın bulunduğu paragraf için not pop-up'ı aç |
| `Alt + T` | Sayfa / Pop-up | Seçili kelimeyi anında çevir ve kelime kartı olarak kaydet |
| `Alt + S` | Sayfa (Sticker) | Tüm sticker'ları sağ alt köşede alt alta topla / eski yerlerinde aç |
| `Alt + Enter` / `Ctrl + Enter` | Pop-up / Sticker | Notu kaydet |
| `Delete` *(kart odaklı)* / `Alt + Delete` | Pop-up | Kayıtlı notu ve vurguyu sil |
| `Alt + P` *(veya kartta `P`)* | Pop-up | Notu sticker (yapışkan not) olarak sabitle / kaldır |
| `Alt + 1..4` | Pop-up | Vurgu rengini hızlı seç (`1` Mavi, `2` Sarı, `3` Yeşil, `4` Pembe) |
| `Alt + E` / `Alt + L` | Pop-up | Örnek cümle veya kaynak link alanını aç / kapat |
| `/` | Pano | Çalışma panosunda arama kutusuna odaklan |
| `Esc` | Genel | Açık pop-up'ı / kartı / modalı kapat |

---

## 📦 Kurulum (Geliştirici Modu)

1. Bu depoyu indirin veya klonlayın:
   ```bash
   git clone https://github.com/<kullanici-adin>/phrase-notes.git
   ```
2. Chrome'da `chrome://extensions` adresine gidin.
3. Sağ üstteki **Geliştirici modu** (*Developer mode*) anahtarını açın.
4. **Paketlenmemiş öğe yükle** (*Load unpacked*) düğmesine tıklayıp proje kök klasörünü (içinde doğrudan `manifest.json` bulunan klasör) seçin.
5. İsteğe bağlı: Eklenti simgesini tarayıcı araç çubuğuna sabitleyin.

---

## 📁 Proje Yapısı

```text
├── manifest.json            # Chrome MV3 yapılandırması, izinler ve kısayollar
├── background.js            # Service worker: bağlam menüleri, çeviri motoru & önbellek
├── content.js               # Shadow DOM pop-up, vurgu motoru, hover kartı & sticker sistemi
├── i18n.js                  # EN / TR çoklu dil sözlüğü ve canlı dil senkronizasyonu
├── notes.html / .css / .js  # Çalışma panosu, Tekrar modu & PDF/Metin Tahtası
├── notes-i18n.js            # Pano için HTML i18n bağlayıcı
├── lib/                     # Yerel paketli pdf.js (harici CDN yok)
├── icons/                   # 16, 32, 48, 128 PNG ikonlar ve üreteci
├── docs/
│   ├── assets/              # README ekran görüntüleri ve animasyonlu GIF'ler
│   ├── SHORTCUTS.md         # Kapsamlı klavye kısayolları rehberi
│   └── PUBLISHING_GUIDE.md  # GitHub & Chrome Web Mağazası yayınlama kılavuzu
└── tests/                   # Bağımlılıksız Node.js (node:test) birim testleri
```

---

## 🧪 Testler

Proje harici bağımlılık olmadan Node.js yerleşik `node:test` ve `node:assert` modülleriyle test edilir:

```bash
# Tüm birim testlerini çalıştır (Node 24+ uyumlu)
node --test tests/*.test.js

# Sözdizimi kontrolleri
node --check background.js
node --check content.js
node --check notes.js
node --check i18n.js
```

---

## 🔒 Mimari ve Gizlilik

- **%100 Yerel Depolama:** Tüm notlarınız, sticker konumlarınız, çalışma profilleriniz ve PDF önbelleğiniz cihazınızda (`chrome.storage.local` ve `IndexedDB`) saklanır.
- **Sıfır Takip / Sıfır Analitik:** Eklenti hiçbir kullanıcı verisini, tarama geçmişini veya kimlik bilgisini toplamaz, sunucuya göndermez.
- **İsteğe Bağlı Çeviri İstekleri:** Yalnızca kelime/ifade çevirisi talep ettiğinizde veya *otomatik çeviri önizlemesi* açıkken seçilen ifade çeviri API'sine (`translate.googleapis.com` / yedek `mymemory.translated.net`) gönderilir; Ayarlar'dan tamamen kapatılabilir.
- **CSP Uyumlu & Uzak Kodsuz:** `eval`, `new Function` veya harici CDN betiği içermez; `pdf.js` yerel `lib/` klasöründen çalışır.

---

## ❓ Sık Sorulan Sorular (SSS)

- **Farklı cihazlarda notlarımı nasıl taşırım?**  
  Çalışma panosundaki *Ayarlar & Araçlar → Dışa Aktar* ile `.json` yedeği alıp diğer cihazda *İçe Aktar* yapabilirsiniz. Akıllı birleştirme sayesinde mevcut güncel notlarınız ezilmez.
- **Başka sitedeki eski notlarım görünür mü?**  
  Normal notlar ve vurgular yalnızca alındıkları sayfada görünür. Sadece anlam/örnek içeren kelime ve kavram kartları (*Kelime / İfade*) hatırlatma amacıyla diğer sayfalarda ince kesikli alt çizgiyle vurgulanır; dilerseniz Ayarlar'dan kapatabilirsiniz.
- **İngilizce / Türkçe dışında çeviri hedef dili seçebilir miyim?**  
  Evet, *Ayarlar & Araçlar → Çeviri Hedef Dili* menüsünden `TR`, `EN`, `DE`, `FR`, `ES` dillerinden birini seçebilirsiniz.

---

## 🚀 GitHub & Chrome Web Mağazası Yayınlama

Projeyi GitHub'a yüklerken dikkat edilmesi gereken güvenlik/temizlik adımları ve eklentiyi **Chrome Web Store**'da yayınlamak için adım adım kılavuz **[docs/PUBLISHING_GUIDE.md](docs/PUBLISHING_GUIDE.md)** içinde hazırlanmıştır.

---

## 📄 Lisans

Bu proje [MIT Lisansı](LICENSE) altında lisanslanmıştır.
