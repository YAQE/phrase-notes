# Phrase Notes

> **Web sayfalarından ve PDF'lerden alıntı, not ve fikirleri tek tıkla kaydedin; hatırlama modunda düzenli olarak gözden geçirin.**

Phrase Notes, tarayıcınızda gezinirken veya PDF okurken dikkatinizi çeken ifadeleri, alıntıları, kavramları ve yapılacakları kaydetmenizi sağlayan, tamamen yerel (gizlilik öncelikli) bir Chrome MV3 eklentisidir.

---

## 🎯 Kimler İçin?

Phrase Notes tek bir kitleyle sınırlı değildir; her okur için pratik bir çalışma arkadaşıdır:

- 🎓 **Öğrenciler:** Ders çalışırken, akademik makale ve PDF okurken önemli tanımları, formülleri ve alıntıları kaynak bağlantısıyla birlikte saklayın.
- 💼 **Çalışanlar ve Profesyoneller:** Sektörel makaleleri, dokümantasyonları incelerken fikirleri, yapılacak işleri ve referans linkleri anında not edin.
- 📖 **Yazarlar ve Araştırmacılar:** Web üzerindeki kaynaklardan dikkat çeken cümleleri, istatistikleri ve kitap alıntılarını derleyin; Markdown olarak dışa aktarın.
- 🌍 **Dil Öğrenenler:** Yabancı dilde okuma yaparken bilinmeyen kelimeleri veya deyimleri kendi cümlelerinizle kaydedin, hatırlama modunda bilip bilmediğinizi test edin.
- 🌐 **Genel Web Okuyucusu:** Okuduğunuz hiçbir değerli fikri kaybetmeyin, sayfa içinde dilediğiniz gibi renklendirip kategorize edin.

---

## ⚡ 3 Adımda Kullanım

1. **Metni Seçin:** Web sayfasında veya PDF'te herhangi bir metni seçin.
2. **Hızlı Not Alın:** Yanında beliren Phrase Notes ikonuna tıklayın (veya sağ tık menüsünden seçin). Dilerseniz kendi açıklamanızı, örnek cümlenizi veya etiketini ekleyip **Ctrl+Enter** ile kaydedin.
3. **Gözden Geçirin ve Çalışın:** Eklenti ikonundan veya `Alt+Shift+P` kısayoluyla panoyu açın. **Hatırlama Modu** ile notlarınızı gözden geçirin, *Bildim / Bilemedim* butonlarıyla ilerlemenizi takip edin.

---

## ✨ Öne Çıkan Özellikler

### 🚀 Sayfadan Ayrılmadan Hızlı Kayıt
- **Seçim Pop-up'ı (Shadow DOM):** Sayfa stillerinden izole pop-up ile anında not alın.
- **Yinelenen Kayıt Koruması:** Önceden kaydettiğiniz bir metni seçtiğinizde mevcut not otomatik gelir ve *"Bu metin zaten kayıtlı — düzenliyorsun"* uyarısı verilir.
- **Tek Tıkla Vurgulama:** Açıklama girmeden de sadece renk seçerek hızlıca kaydedebilirsiniz.
- **Geri Al (Undo):** Sayfada bir notu sildiğinizde not ve renk anında silinir; yanlışlıkla silmelere karşı pop-up içinde **Geri al** bağlantısı sunulur.

### 📋 Zengin Çalışma Panosu (`notes.html`)
- **Filtreleme & Arama:** Renk, profil, kaynak site ve kategoriye göre süzün.
- **Hızlı Arama Kısayolu:** `/` tuşuna basarak doğrudan arama kutusuna odaklanın; `Esc` ile aramayı temizleyin.
- **Hatırlama / Tekrar Modu:** Not kartlarının anlamlarını gizleyerek kendinizi sınayın. *Bildim* veya *Bilemedim* ile işaretleyin; ilerleme sayacı (x/y) ve *"Yalnızca bilemediklerim"* filtresiyle eksiklerinize odaklanın.
- **Korumalı Silme:** Panodan not sildiğinizde 8 saniye boyunca ekranın altında **Geri al** bildirimi görüntülenir; veriniz kaybolmaz.
- **İçe / Dışa Aktarma (Akıllı Birleştirme):** Notlarınızı JSON formatında yedekleyin veya başka bir cihazdan içe aktarın. İçe aktarma sırasında mevcut notlar ezilmez; en güncel zaman damgasına sahip not korunur ve tekrar istatistikleri muhafaza edilir.
- **Markdown Özeti:** Tek tıkla tüm seçili notlarınızı Markdown formatında panoya kopyalayın.

### 📄 Dahili PDF Okuyucu
- `lib/` altında bağımsız `pdf.js` motoru ile yerel ve web üzerindeki PDF'leri doğrudan Phrase Notes içinde açıp metin seçerek not alabilirsiniz.

### 🔒 Gizlilik & Güvenlik
- **%100 Yerel Depolama:** Tüm verileriniz tarayıcınızın `chrome.storage.local` deposunda tutulur.
- **Sıfır İzleme, Sıfır Uzak Kod:** Harici sunuculara hiçbir veri iletilmez; harici CDN veya dinamik kod (`eval`) bulunmaz.

---

## 🎨 Arayüz Sadeleştirme

Gereksiz kalabalığı önlemek ve odağı korumak amacıyla arayüz sadeleştirilmiştir:

- **Hızlı Kayıt Pop-up'ı (`content.js`):**
  - Pop-up başlığındaki kitapçık butonu (📚) kaldırıldı; pop-up yalnızca hızlı not alma amacıyla temiz tutuldu. Not çekmecesine sayfa kenarındaki "Sayfa Notları" rozeti veya `Alt+N` kısayoluyla erişilebilir.
  - Yalnızca temel kontroller bırakıldı: Renk paleti, kategori seçimi, not alanı, bağlantı ekleme, arama kısayolu, sil (yalnızca mevcut notlarda) ve kaydet.
- **Çalışma Panosu (`notes.html` / `notes.js`):**
  - **Ayarlar & Araçlar Bölümü:** Tema seçici (Açık / Koyu / Sistem) ve Dışa / İçe Aktar butonları kenar çubuğundaki *"Ayarlar & Araçlar"* akordeon paneli altına toplandı.
  - **Hatırlama Modunda Sadeleşme:** Hatırlama moduna geçildiğinde istatistik kartları, "Yeni Not" formu, düzen/sıralama butonları ve kart düzenleme aksiyonları otomatik gizlenir; kullanıcı yalnızca öğrenme sürecine odaklanır.

---

## ⌨️ Klavye Kısayolları

| Kısayol | İşlev |
|---|---|
| `Alt+Shift+P` | Mini çekmeceyi / panoyu aç / kapat (`chrome://extensions/shortcuts` ile değiştirilebilir) |
| `Ctrl+Enter` | Pop-up'ta notu kaydet |
| `Esc` | Açık pop-up'ı kapat veya arama kutusunu temizle |
| `/` | Çalışma panosunda doğrudan arama çubuğuna odaklan |
| `Alt+N` | Web sayfasında sayfa notları çekmecesini aç |

---

## 📦 Kurulum (Geliştirici Modu)

1. Proje dosyalarını bir klasöre indirin (kökte doğrudan `manifest.json` bulunmalıdır).
2. Chrome'da `chrome://extensions` sayfasına gidin.
3. Sağ üstteki **Geliştirici modu** (Developer mode) anahtarını açın.
4. **Paketlenmemiş öğe yükle** (Load unpacked) düğmesine tıklayıp bu klasörü seçin.
5. İsteğe bağlı: Eklenti simgesini tarayıcı araç çubuğuna sabitleyin.

---

## 🧪 Testler

Eklenti bağımlılıksız yerel Node.js test paketine (`node:test` ve `node:assert`) sahiptir.

```bash
# Tüm testleri çalıştırma (Node 24+ uyumlu)
node --test

# veya desen belirterek
node --test tests/*.test.js
```

Sözdizimi kontrolleri:
```bash
node --check background.js
node --check content.js
node --check notes.js
```

İkonları pürüzsüz PNG olarak yeniden üretmek için:
```bash
node icons/generate-icons.js
```

---

## ❓ Sık Sorulan Sorular (SSS)

**S: Verilerim sunucuya yükleniyor mu?**  
C: Hayır. Phrase Notes sunucusuzdur. Tüm kayıtlar cihazınızda `chrome.storage.local` üzerinde saklanır.

**S: Farklı bilgisayarlar arasında eşitleme var mı?**  
C: Otomatik bulut eşitlemesi yoktur; verilerinizi korumak için Ayarlar bölümünden JSON olarak dışa aktarabilir ve diğer tarayıcınızda içe aktararak akıllı birleştirme ile birleştirebilirsiniz.

**S: Kısayol tuşunu değiştirebilir miyim?**  
C: Evet, `chrome://extensions/shortcuts` adresinden dilediğiniz tuş kombinasyonunu atayabilirsiniz.

**S: Gelecek planları nelerdir?**  
C: **Phase 2 (i18n):** İngilizce (varsayılan) ve Türkçe çoklu dil desteği, dil anahtarı mekanizması ile planlanmıştır.

---

## 📄 Lisans

Bu proje [MIT Lisansı](LICENSE) altında lisanslanmıştır.