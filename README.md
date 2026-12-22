# Odak — Görev Takip Uygulaması

Görevlerini tek bir ekrandan oluşturmak, önceliklendirmek ve ilerlemeni takip etmek için hazırlanmış responsive görev yönetim uygulaması.

## Özellikler

- Görev ekleme, düzenleme ve silme
- Görev durumları: Yapılacak, Devam ediyor, Tamamlandı
- Öncelik ve kategori belirleme
- Teslim tarihi ekleme
- Bugün, yaklaşanlar ve tamamlananlar filtreleri
- Görevlerde arama ve sıralama
- Toplam görev, devam eden görev, tamamlanan görev ve ilerleme istatistikleri
- Verileri tarayıcıda `localStorage` ile saklama
- Mobil ve masaüstü uyumlu arayüz

## Kullanılan teknolojiler

- HTML5
- CSS3
- Vanilla JavaScript
- Browser Local Storage

## Kurulum

1. Depoyu bilgisayarına klonla:
   ```bash
   git clone https://github.com/KULLANICI-ADIN/odak-gorev-takip.git
   ```
2. Proje klasörüne gir:
   ```bash
   cd odak-gorev-takip
   ```
3. `index.html` dosyasını tarayıcıda aç.

Herhangi bir paket kurulumu veya backend gerekmez.

## GitHub Pages ile yayınlama

1. Projeyi GitHub deposuna yükle.
2. Depoda **Settings → Pages** bölümünü aç.
3. **Deploy from a branch** seçeneğini seç.
4. Branch olarak `main`, klasör olarak `/ (root)` seçip kaydet.
5. Birkaç dakika sonra GitHub Pages bağlantın hazır olur.

## Veri gizliliği

Görevler sunucuya gönderilmez; yalnızca uygulamanın açıldığı tarayıcının yerel depolama alanında saklanır. Tarayıcı verileri temizlenirse görevler silinebilir.
