# ⌨️ Phrase Notes — Genel Kısayollar ve Hareketler Rehberi

Bu sayfa **Phrase Notes** eklentisindeki tüm klavye kısayollarını, fare/sürükleme hareketlerini ve bunları nasıl özelleştirebileceğinizi tek yerde özetler.

---

## 1. Genel ve Web Sayfası Kısayolları

| Kısayol | Ne İşe Yarar? | Not / Koşul |
|---|---|---|
| `Alt + Shift + P` | Sayfa içi **Not Çekmecesini** (Mini Dock) açar / kapatır | Chrome kısayoludur (`chrome://extensions/shortcuts` üzerinden değiştirilebilir). `chrome://` gibi özel sayfalarda panoyu açar. |
| `Alt + N` | Sayfa içi **Not Çekmecesini** (Bu Sayfa / Tüm Notlar) açar / kapatır | Herhangi bir web sayfasında veya PDF çalışma tahtasında çalışır. |
| `Alt + Shift + N` | İmlecin/odağın bulunduğu **paragraf** için metin seçmeden not pop-up'ı açar | Paragraf yanı butonu ayarı açıkken (`pnParaBtn`) çalışır. |
| `Alt + T` | Seçili kelime/kısa ifadeyi **tek tıkla çevirip kelime kartı olarak kaydeder** | Kısa kelime/ifadelerde (`≤ 5` kelime) aktiftir. |
| `Alt + S` | Sayfadaki tüm **yapışkan notları (sticker)** sağ alt köşede alt alta toplar veya eski konumlarına geri açar | Sayfada en az 1 sabitlenmiş sticker varsa çalışır; konum ve boyutlar korunur. |
| `Esc` | Açık pop-up'ı, hover kartını, seçim baloncuğunu veya çekmeceyi kapatır | Her ekranda çalışır. |

---

## 2. Not Pop-up'ı İçi Kısayollar

> 💡 **İpucu:** Metin kutusunun içindeyken `Alt + ...` kombinasyonları doğrudan çalışır. Eğer pop-up kartının boş bir yerine tıklarsanız (metin kutusu odaklı değilken), tek tuşluk `Delete`, `P` ve `E` kısayolları da aktif olur.

| Kısayol | Ne İşe Yarar? | Ne Zaman Çalışır? |
|---|---|---|
| `Alt + Enter` *(veya `Ctrl/Cmd + Enter`)* | Notu anında **kaydeder** | Düzenleme modunda her zaman |
| `Delete` | Kayıtlı notu ve vurguyu **siler** | Pop-up kartı odaklıyken *(metin kutusu dışında)* |
| `Alt + Delete` *(veya `Alt + Backspace`)* | Kayıtlı notu ve vurguyu **siler** | Yazı yazarken bile her zaman |
| `Alt + P` *(veya kart odaklıyken `P`)* | Notu **yapışkan not (sticker)** olarak sayfaya sabitler / kaldırır | Kaydedilmemiş notsa önce kaydedip sonra sticker'a çevirir |
| `Alt + 1` | Vurgu rengini **Mavi** yapar | Düzenleme modunda |
| `Alt + 2` | Vurgu rengini **Sarı** yapar | Düzenleme modunda |
| `Alt + 3` | Vurgu rengini **Yeşil** yapar | Düzenleme modunda |
| `Alt + 4` | Vurgu rengini **Pembe** yapar | Düzenleme modunda |
| `Alt + T` | Pop-up içinden **Otomatik Çeviri** çalıştırır | Çeviri butonu görünürken |
| `Alt + E` | **Örnek cümle / bağlam** kutusunu açar / kapatır | Düzenleme modunda |
| `Alt + L` | **Kaynak link ekleme** çekmecesini açar / kapatır | Düzenleme modunda |
| `E` | **Hatırlatma (Recall)** görünümünden **Düzenleme** moduna geçer | Hatırlatma modunda *(metin kutusu dışında)* |
| `Esc` | Pop-up'ı kapatır | Her zaman |

---

## 3. Yapışkan Notlar (Sticker) Kısayolları & Hareketler

| Eylem / Kısayol | Ne İşe Yarar? |
|---|---|
| Hover kartında veya pop-up'ta `📌` | Notu sayfa üzerine yapışkan not olarak sabitler |
| `Alt + Enter` *(veya `Ctrl/Cmd + Enter`)* | Sticker içindeki notu kaydeder ve odağı çıkarır |
| Başlık kutusunda `Enter` | Özel sticker başlığını kaydeder *(boş bırakırsanız cümlenin/notun başını gösterir)* |
| Başlık kutusunda `Esc` | Başlık değişikliğini iptal eder |
| Üst çubuktan (`⋮⋮`) sürükleme | Sticker'ı ekranın istediğiniz yerine taşır *(sayfa bazlı hatırlanır)* |
| Sağ alt köşeden (`◢`) sürükleme | Sticker'ı yatay ve dikey serbestçe büyütüp küçültür |
| Sağ alt köşeye **çift tıklama** | Özel yüksekliği sıfırlayıp yazının tam uzunluğuna otomatik oturtur |
| `🎯` butonu veya alıntı kutusuna tık | Sayfada o sticker'a ait vurgulanmış metne kaydırır (`scrollIntoView`) |
| `−` / `+` butonu | Tek bir sticker'ı sadece başlık kalacak şekilde daraltır / genişletir |
| `Alt + S` *(veya `📌 Sticker'ları topla`)* | Bütün sticker'ları sağ alt köşede alt alta rafa toplar; tekrar basınca tam eski yer ve boyutlarında açar |

---

## 4. Çalışma Panosu & PDF Tahtası (`notes.html`) Kısayolları

| Kısayol | Ne İşe Yarar? |
|---|---|
| `/` | Doğrudan arama kutusuna odaklanır |
| `Esc` | Arama kutusunu temizler / büyütülmüş PDF şekil görseli modalını kapatır |

---

## 5. Tarayıcı Kısayolunu Özelleştirme

Eğer `Alt + Shift + P` başka bir eklenti veya işletim sistemi kısayolu ile çakışıyorsa:
1. Chrome adres çubuğuna `chrome://extensions/shortcuts` yazıp Enter'a basın.
2. Listede **Phrase Notes** kartını bulun.
3. **Toggle Phrase Notes mini dock** alanındaki kalem ikonuna tıklayıp istediğiniz tuş kombinasyonunu atayın.
