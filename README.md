# Phrase Notes

Chrome MV3 eklentisi: web sayfalarında ve PDF'lerde karşılaştığın kelime/ifadeleri kendi anlamın, örnek cümlen ve araştırma bağlantılarınla kaydet; tekrar modunda kendini sına.

## Özellikler

- Metin seçince beliren ikon / sağ tık menüsü ile sayfadan ayrılmadan hızlı not (Shadow DOM popup)
- Tüm notlar sayfası: arama, profiller, renk/kategori, tekrar modu
- Gömülü PDF okuyucu (pdf.js, `lib/`) ve PDF bağlantıları için sağ tık menüsü
- Klavye kısayolu: **Alt+Shift+P** mini paneli açar/kapatır (`chrome://extensions/shortcuts` ile değiştirilebilir)
- Veriler yalnızca yerel (`chrome.storage.local`); çeviri veya bulut eşitleme yok

## Kurulum (paketlenmemiş)

1. `chrome://extensions` → Geliştirici modu
2. **Paketlenmemiş öğe yükle** → bu klasör (içinde doğrudan `manifest.json` olmalı)

Derleme/paket kurulumu gerekmez (düz JS/HTML/CSS).

## Test

```
node --test tests/
```

İkonları yeniden üretmek için: `node icons/generate-icons.js`

## Dosyalar

- `manifest.json`, `background.js` – izinler, bağlam menüsü, kısayol, sekme yönetimi
- `content.js` – sayfa içi ikon ve hızlı not penceresi
- `notes.html/css/js` – tam not sayfası ve PDF okuyucu
- `docs/` – mağaza hazırlık notları; `CHECKPOINT.md` – proje durumu

## Lisans

MIT – bkz. [LICENSE](LICENSE)