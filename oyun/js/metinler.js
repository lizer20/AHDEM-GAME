// Sabit metinler: sonlar, kitaplık, yardım, fotoğraf kaynakları.
export const FOTO = {
  'Bülent Ecevit': 'ecevit.webp',
  'Süleyman Demirel': 'demirel.webp',
  'Necmettin Erbakan': 'erbakan.webp',
  'Alparslan Türkeş': 'turkes.webp',
  'Ferruh Bozbeyli': 'bozbeyli.webp',
  'Turhan Feyzioğlu': 'feyzioglu.webp',
  'Mustafa Timisi': 'timisi.webp',
  'Turan Güneş': 'gunes.webp',
  'Deniz Baykal': 'baykal.webp',
  'Orhan Eyüboğlu': 'eyuboglu.webp',
  'Ali Topuz': 'topuz.webp',
  'Yılmaz Ergenekon': 'ergenekon.webp',
  'Sadettin Bilgiç': 'bilgic.webp',
  'Nahit Menteşe': 'mentese.webp',
  'Oğuzhan Asiltürk': 'asilturk.webp',
  'Nizamettin Erkmen': 'erkmen.webp',
  'Mehmet Turgut': 'turgut.webp',
  'Faruk Sükan': 'sukan.webp',
  'Nilüfer Gürsoy': 'gursoy.webp',
  'Hasan Korkmazcan': 'korkmazcan.webp',
  'Ferit Melen': 'melen.webp',
  'Kemal Satır': 'satir.webp',
  'Vefa Tanır': 'tanir.webp',
  'Kemal Demir': 'kdemir.webp',
  'Orhan Öztrak': 'oztrak.webp',
  'Mustafa Kemal Erkovan': 'erkovan.webp',
  'Ali Fuat Eyüboğlu': 'afeyuboglu.webp',
  'Sadi Somuncuoğlu': 'somuncuoglu.webp',
  'Nevzat Kösoğlu': 'kosoglu.webp',
  'Korkut Özal': 'ozal.webp',
  'Süleyman Arif Emre': 'emre.webp',
  'Şevket Kazan': 'kazan.webp',
  'Fehim Adak': 'adak.webp',
  'Fahri Korutürk': 'koruturk.webp',
  'Hasan Esat Işık': 'isik.webp',
  'İhsan Sabri Çağlayangil': 'caglayangil.webp',
  'Rauf Denktaş': 'denktas.webp',
  'Teşkilat müfettişleri': 'ap-teskilat.webp',
};
// TBMM Albümü 1920-2010, 2. cilt (1950-1980), çoğu XV. dönem vesikalıkları. Kullanım izni henüz alınmadı
export const FOTO_ALBUM = ['Bülent Ecevit', 'Süleyman Demirel', 'Necmettin Erbakan', 'Alparslan Türkeş', 'Ferruh Bozbeyli', 'Turhan Feyzioğlu', 'Mustafa Timisi', 'Turan Güneş', 'Deniz Baykal', 'Orhan Eyüboğlu', 'Ali Topuz', 'Yılmaz Ergenekon', 'Sadettin Bilgiç', 'Nahit Menteşe', 'Oğuzhan Asiltürk', 'Korkut Özal', 'Süleyman Arif Emre', 'Şevket Kazan', 'Fehim Adak', 'Nizamettin Erkmen', 'Mehmet Turgut', 'Faruk Sükan', 'Nilüfer Gürsoy', 'Hasan Korkmazcan', 'Ferit Melen', 'Kemal Satır', 'Vefa Tanır', 'Kemal Demir', 'Orhan Öztrak', 'Mustafa Kemal Erkovan', 'Ali Fuat Eyüboğlu', 'Sadi Somuncuoğlu', 'Nevzat Kösoğlu'];
const C = 'https://commons.wikimedia.org/wiki/File:';
export const FOTO_KAYNAK = [
  { ad: 'Teşkilat müfettişleri (Demirel partililerle)', yapan: 'Ekspres gazetesi, 8 Temmuz; M. Akdağ\'ın ÇTTAD 35 (2017) makalesinden', yil: 1979, lisans: 'telif durumu netleşmedi', url: 'https://dergipark.org.tr/tr/download/article-file/474443' },
  { ad: 'Fahri Korutürk', yapan: 'Cumhurbaşkanlığı', yil: 'tarihi belirtilmemiş', lisans: 'telif durumu netleşmedi', url: 'https://tccb.gov.tr/cumhurbaskanlarimiz/fahri_koruturk/' },
  { ad: 'Hasan Esat Işık', yapan: 'Marcelle Jamar, European Communities', yil: 1963, lisans: 'CC BY 4.0', url: C + 'Hasan_Esat_I%C5%9F%C4%B1k.jpg' },
  { ad: 'İhsan Sabri Çağlayangil', yapan: 'Joost Evers / Anefo', yil: 1968, lisans: 'CC BY-SA 3.0 NL', url: C + 'Ihsan_Sabri_Caglayangil_(1968).jpg' },
  { ad: 'Rauf Denktaş', yapan: 'yapımcısı belirtilmemiş', yil: 'tarihi belirtilmemiş', lisans: 'CC BY-SA 3.0', url: C + 'Rauf_Denktash.jpg' },
];
export const SONLAR = {
  darbe: { ust: 'RADYODA MARŞLAR ÇALIYOR', ad: 'Ordu yönetime el koydu', simge: 'kalkan', metin: 'Sabaha karşı tanklar Meclisin önünde durdu. Parlamento kapatıldı, siyaset yasaklandı. Sokaktaki gerilim ve bitmeyen hükûmet krizleri, demokrasinin sabrından önce kışlanın sabrını tüketti.' },
  koltuk: { ust: 'KURULTAYDAN YENİ GENEL BAŞKAN ÇIKTI', ad: 'Koltuk el değiştirdi', simge: 'kursu', metin: 'Delegeler sizi değil, karşınıza çıkan adayı seçti. Odanızı boşaltırken telefon çaldı, artık sizi aramıyordu. Partinin yoluna başkası devam edecek, siz milletvekili sıranıza döneceksiniz.' },
  tekbasina: { ust: 'KOALİSYON DEVRİ KAPANDI', ad: 'Tek başına iktidar', simge: 'sandik', metin: 'Sandıktan salt çoğunluk çıktı. Artık protokol pazarlığı yok, gece yarısı yemekleri yok. Bahaneniz de yok: önünüzde tek renkli bir kabine ve dört yıl var.' },
  birinci: { ust: 'BİRİNCİ PARTİ, AMA…', ad: 'Zafer yarım kaldı', simge: 'sandik', metin: 'Seçimden birinci çıktınız ama çoğunluk birkaç adım ötede kaldı. Genel merkezin balkonunda alkış, arka odada hesap makinesi. Koalisyon kapıları yeniden aralanıyor.' },
  kilit: { ust: 'ANAHTAR YİNE AYNI CEPTE', ad: 'Vazgeçilmez ortak', simge: 'el', metin: 'Büyük partilerden hiçbiri çoğunluğu bulamadı. Sizin vekilleriniz olmadan hükûmet kurulamıyor. Telefon daha sayım bitmeden çalmaya başladı.' },
  yukselis: { ust: 'OYUNU ARTIRDI', ad: 'Yükselen muhalefet', simge: 'megafon', metin: 'Birincilik başkasına gitti, fakat oylarınız 1973\'ün üzerinde. Teşkilat moralli, bir sonraki sandık için hesaplar şimdiden başladı.' },
  muhalefet: { ust: 'MİLLET BEKLEMEYE ALDI', ad: 'Sıralar değişmedi', simge: 'kursu', metin: 'Dört yıllık koşturmanın ardından oylarınız geriledi. Kurultayda zor sorular sorulacak. Siyasette son söz ise hiçbir zaman söylenmiyor.' },
  hezimet: { ust: 'SANDIKTA AĞIR FATURA', ad: 'Seçim hezimeti', simge: 'kurdele', metin: 'Seçmen sırtını döndü. Genel merkezin ışıkları erken söndü, kapıda yalnız gazeteciler kaldı. Yarın sabah ilk istifa mektupları gelecek.' },
  gercek: 'CHP-MSP koalisyonu Ocak 1974\'te kuruldu, Kıbrıs harekâtlarının ardından Eylül\'de Ecevit\'in istifasıyla dağıldı. Sadi Irmak hükûmeti güvenoyu alamadan mart ayına kadar görevde kaldı. 31 Mart 1975\'te AP, MSP, CGP ve MHP, Demirel başbakanlığında Birinci Milliyetçi Cephe\'yi kurdu. 5 Haziran 1977 seçiminde CHP %41,4 oyla 213, AP 189, MSP 24, MHP 16 vekil çıkardı. Ecevit\'in azınlık hükûmeti güvenoyu alamadı.',
};
// Kaç hedefe ulaşıldığına göre son ekrana eklenen cümle
export const HEDEF_SONU = [
  'Dönem başında partinin önüne koyduğu hedeflerin hiçbiri tutmadı. Kurultayda bunun hesabı sorulacak.',
  'Hedeflerden yalnız biri tuttu. Teşkilat gerisinin neden olmadığını soruyor.',
  'Hedeflerin yarısı tuttu. Parti bir eliyle övünüyor, öteki eliyle eksikleri sayıyor.',
  'Hedeflerin çoğu tuttu. Teşkilat bu dönemi kazanç hanesine yazıyor.',
  'Partinin önüne koyduğu bütün hedeflere ulaştınız. Bu dönem uzun yıllar anlatılacak.',
];
export const NASIL = `<h2>Nasıl oynanır?</h2>
<p>Amacınız Ekim 1973'ten Haziran 1977'ye kadar partinizi güçlendirmek, hükûmet kurmak ve programınızı yasalaştırmak. 44 ay, yaklaşık 45-60 dakika.</p><p>Partinizin dört dönem hedefi "Parti" sekmesinde görünür. Dönem sonunda tutan hedefler puanı biraz artırır, tutmayanlar biraz düşürür.</p>
<h3>Bir ay nasıl geçer?</h3>
<ol><li><b>Gazete gelir.</b> Olaylara karşı bir tavır seçersiniz. Seçeneklerin altındaki oklar beklenen etkiyi gösterir: tek ok az, çift ok çok demektir. Yeşil işinize yarar, kırmızı zarar verir.</li>
<li><b>Hamlelerinizi yaparsınız.</b> Kart oynamak, yasa teklif etmek ve koalisyon teklifi sunmak birer hamledir. Konulardan kart çekmek bedavadır; elinizde en çok dört kart tutabilirsiniz.</li>
<li><b>Yukarıdaki "Ayı bitir" düğmesine basarsınız.</b> Ekonomi, sokak ve kamuoyu hareket eder.</li></ol>
<h3>Hükûmet kurmak</h3><p>Cumhurbaşkanı görevi önce birinci partiye verir. İki ay içinde kabine kurulamazsa görev sıradaki partiye geçer. Görev sizde değilken yalnızca görevli partinin kabinesine ortak olabilirsiniz. Görevli parti de kapınızı çalıp size ortaklık önerebilir: kabul edin, şartları pazarlık edin ya da geri çevirin. Hükûmeti düşen başbakanın partisi sıranın sonuna geçer. Üst üste üç görevlendirme sonuçsuz kalırsa (süre dolar, görev iade edilir ya da güvenoyu alınamaz) Meclis erken seçimi oylar. Ret çıkarsa sokakta gerilim artar, iki başarısızlık sonra yeniden oylanır. Haziran 1977 seçimine iki ay kala artık oylama açılmaz.</p><p>Her teklif normal ve zor kademede 1 siyasi güç harcar. Ortağa fazla taviz vermek kendi grubunuzu kızdırır. Ortakları seçin, bakanlıkları paylaştırın, protokole yasa yazın. Ortağın puanı 50'ye ulaşınca kabul eder.</p><p><b>İlişkiler belirleyicidir.</b> Ortak hem sizinle hem öteki ortaklarla ilişkisine bakar. İlişkisi çok kötü olan iki parti ne verirseniz verin aynı kabinede oturmaz. Bütün ilişkileri "Durum" sekmesindeki tabloda görürsünüz. Kulis çalışması ve arabuluculuk kartlarıyla düzeltebilirsiniz. Birinin hasmıyla hükûmet kurarsanız onunla aranız bozulur.</p><p> Güvenoyunda kabuller retleri geçmelidir. Protokoldeki yasayı 15 ay içinde geçirmezseniz ortağın güveni düşer, 20'nin altında hükûmetten çekilir. Ortakların güveni dalgalıdır, bir ayda sert düşebilir. Ortaklık yürümüyorsa istifa edin: başbakan sizseniz görev önce yeniden size verilir ve başka partilerle hükûmet kurabilirsiniz. Küçük ortaksanız "Ortaklıktan çekil" düğmesiyle ayrılabilirsiniz. Bunun bedeli vardır ve sekiz ay içinde ikinci kez yapılamaz.</p>
<h3>Yasa çıkarmak</h3><p>Oylamadan önce metnin kapsamını, ödeneğini ve yürürlük tarihini pazarlık edebilirsiniz: yumuşak metin daha kolay geçer, daha az iş görür. Millet Meclisinden geçen yasa ertesi ay Senatoda oylanır. Senato geri çevirirse daraltılmış metni kabul eder, 226 oyla ısrar eder ya da geri çekersiniz.</p><h3>Liderler</h3><p>Rakip liderler tutulan sözü de atılan kazığı da hatırlar, "Durum" sekmesinde görünür. Birebir görüşmede buzları eritebilir, destek ya da gensoru sözü alabilirsiniz. Verdiğiniz yasa sözünü on ay içinde tutmazsanız unutmazlar.</p><h3>Radyo ve seçim kampanyası</h3><p>TRT mikrofonu size ayrıldığında konuşmayı parça parça kurarsınız: konu, ton, hedef, kapanış. 1977 seçiminden önce 67 il arasında miting, bütçe ve ortak liste kararlarını harita üstünde verirsiniz. Öteki liderler de meydandadır, hiç çalışmazsanız oy kaybedersiniz. Seçim gecesi iller tek tek açılır, haritayı 1973 ile karşılaştırabilirsiniz.</p><h3>Kurultay</h3><p>Parti birliği düşükken kurultayda karşınıza aday çıkar. Delege oylamasını kaybederseniz genel başkanlık da oyun da biter.</p><h3>Vekil hareketleri</h3><p>Vekiller parti değiştirebilir. Huzursuz gruplar topluca kopup yeni parti kurabilir, eski partisine dönebilir, küçük partiler birleşebilir. Parti birliğiniz düşükse sizden de kopanlar olur. "Vekil transferi" ve "Birleşme çağrısı" kartlarıyla siz de grubunuzu büyütebilirsiniz.</p><h3>Taban ve parti içi huzur</h3><p>Sendikalar, odalar ve dernekler aranmazsa sizden uzaklaşır. Kırılan gruplar ve eriyen halk kesimleri parti içi huzursuzluğu artırır: önce mektuplar gelir, sonra vekiller tek tek, en sonunda kanatlar ayrılır. "Parti" ve "Kamuoyu" sekmelerinden izleyin, "Parti işleri" kartlarıyla gönül alın.</p><h3>Ekonomi ve oylar</h3><p>Enflasyon %17'yi aşınca hükûmetteki partiler her ay oy kaybeder, fiyatlar yükseldikçe kayıp büyür. Düşük büyüme ve döviz kıtlığı da oy götürür. Yükün çoğunu başbakanın partisi taşır, ortaklar da payını öder.</p><h3>Yerel seçim</h3><p>Kasım 1973'te aday yöntemini seçersiniz, aralıkta kampanyayı yönetirsiniz: söylem, ittifak ve hangi şehre kaç hafta ayıracağınız. Sonuç beklenene göre ölçülür; zaten önde olduğunuz şehri korumak yetmez, yeni şehir almak kazandırır. Şehirlerdeki oy oranları oyun için tahminîdir.</p><h3>Kıbrıs</h3><p>Hükûmetteyken konferans masasına kendi haritanızla oturursunuz: istediğiniz payı, düzeni ve tavizleri seçersiniz. Kabul ihtimali söylenmez. Ret gelirse harekâta devam edebilir, pazarlığa dönebilir ya da bulunduğunuz hatta kalabilirsiniz. Ülke bütünüyle kargaşadayken (sokak, ordu ve kasa aynı anda çökmüşken) başlatılan harekât kaybedilebilir. Sonuç "Ülke" sekmesinde görünür ve sonraki yılların olaylarını etkiler.</p><h3>Oylamalar</h3><p>Her oylamada bazı vekiller partisinden ayrı oy verir, bu oylar sonucu tersine çevirebilir. Bu yüzden tahmin tek sayı değil, aralıktır. Hükûmet ortaklarında ve güveni düşük gruplarda kopma daha çoktur. Siyasi güç harcayıp grupları ikna edin; kalabalık gruplar daha pahalıdır, en çok işe yarayanlar kararsızlardır. Hükûmeti gensoruyla düşürmek için 226 oy gerekir.</p>
<h3>Dikkat edilecekler</h3><ul><li>Döviz 600 milyon doların altına inerse yokluk başlar.</li><li>Partinizdeki bir kanadın sadakati düşerse vekil kaybedersiniz.</li><li>Ordunun sabrı azaldıkça önce mektup, sonra muhtıra gelir. Muhtıra son çıkıştır: sabır yine tükenirse oyun darbeyle biter. Komutanlarla ilişkiniz bu sabrı besler ya da kemirir. Sokak gerilimi ve uzun hükûmet boşlukları bu sabrı yer.</li><li>Muhalefette kalmak kaybetmek değildir: kürsü, kulis ve gensoru sizindir.</li></ul>`;
export const TARIH = `<h2>Buraya nasıl geldik?</h2><p>Oyun 14 Ekim 1973 seçiminin ertesinde başlıyor. O güne kadar olanlar kısaca şöyle:</p>
<ol class="tarihce"><li><b>1960</b><div>Ordu 27 Mayıs'ta yönetime el koydu, on yıldır iktidarda olan Demokrat Parti kapatıldı. Ertesi yıl Başbakan Adnan Menderes ile iki bakanı idam edildi. 1961 Anayasası geniş özgürlükler, bağımsız bir Anayasa Mahkemesi ve grev hakkı getirdi.</div></li>
<li><b>1965</b><div>Süleyman Demirel'in Adalet Partisi tek başına iktidar oldu. Fabrikalar, barajlar ve göç hızlandı. Kentlerin çevresinde gecekondular, fabrikalarda güçlü sendikalar büyüdü.</div></li>
<li><b>1968-1970</b><div>Üniversitelerde işgaller, sokakta sağ-sol kavgaları başladı. Haziran 1970'te on binlerce işçi yürüdü. Aynı yaz liranın değeri düşürüldü. AP'den kopan bir grup Demokratik Parti'yi kurdu.</div></li>
<li><b>12 Mart 1971</b><div>Komutanlar muhtıra verdi, Demirel istifa etti. Partiler üstü hükûmetler kuruldu, sıkıyönetim ilan edildi, Anayasa'daki özgürlükler daraltıldı. Mayıs 1972'de Deniz Gezmiş, Yusuf Aslan ve Hüseyin İnan idam edildi. Cezaevleri siyasi tutuklularla doldu.</div></li>
<li><b>1972</b><div>Muhtıra döneminin hükûmetine destek CHP'yi böldü. Bülent Ecevit, İsmet İnönü'nün yerine genel başkan seçildi ve partiyi "ortanın solu"na taşıdı. Kapatılan Millî Nizam Partisi'nin ardından Millî Selamet Partisi kuruldu, başına 1973'te Necmettin Erbakan geçti.</div></li>
<li><b>1973</b><div>Meclis, ordunun öne çıkardığı aday Faruk Gürler'i seçmedi; nisanda Fahri Korutürk cumhurbaşkanı oldu. Naim Talu hükûmeti ülkeyi seçime götürdü.</div></li>
<li><b>14 Ekim 1973</b><div>CHP 185, AP 149, MSP 48, DP 45 vekil çıkardı. Kimse 226'ya ulaşamadı. Birbirine güvenmeyen partiler artık konuşmak zorunda.</div></li></ol>
<h3>Masada bekleyen işler</h3><ul><li><b>Af:</b> Yüzlerce genç ve aydın hâlâ içeride.</li><li><b>Petrol:</b> Orta Doğu'da savaş çıktı, fiyatlar tırmanıyor.</li><li><b>Kıbrıs:</b> 1963'ten beri iki toplum çatışıyor, Atina'daki cunta adayla birleşmek istiyor.</li><li><b>Haşhaş:</b> Amerika'nın baskısıyla 1971'de yasaklandı, Afyon köylüsü öfkeli.</li></ul><p>Bundan sonrası size kalmış.</p>`;
export const KITAPLIK = `<h2>Kitaplık</h2><p>Bu bölüm oyunun gazetesinden farklı olarak gerçek tarihi anlatır.</p>
<p>Halkçı Yol Partisi ve Yeni Ufuk Partisi kurgudur. Oyundaki kopmalar, dönüşler ve birleşmeler de gerçek olayların anlatımı değildir.</p><h3>Meclis ve hükûmet</h3><p>1961 Anayasası döneminde yasama, 450 üyeli Millet Meclisi ile Cumhuriyet Senatosundan oluşuyordu. Oyunda Millet Meclisi vekil vekil, Senato ise yaklaşık sayılarla canlandırılır. Göreve başlarken yapılan güvenoylamasında kabullerin retlerden çok olması yetiyordu. Gensoruyla düşürmek için üye tamsayısının salt çoğunluğu, yani 226 oy gerekiyordu.</p>
<h3>Partiler</h3><p><b>CHP:</b> 1972'de genel başkan olan Bülent Ecevit ile "ortanın solu" çizgisine yöneldi. <b>AP:</b> 1965-1971 arasında tek başına iktidardaydı. <b>MSP:</b> 1972'de kuruldu, Millî Görüş hareketinin partisiydi. <b>DP:</b> 1970'te AP'den kopanlar kurdu. <b>CGP:</b> CHP'den ayrılanların partisiydi. <b>MHP:</b> 1969'da bu adı aldı. <b>TBP:</b> özellikle Alevi seçmene seslendi.</p>
<h3>Dönemin dönüm noktaları</h3><ul><li><b>Ekim 1973:</b> Petrol krizi. Petrol fiyatı birkaç ayda yaklaşık dört katına çıktı.</li><li><b>9 Aralık 1973:</b> Yerel seçim. İl genel meclislerinde CHP %37,1, AP %32,3 oy aldı. CHP İstanbul, Ankara ve İzmir'i, AP Bursa'yı, DP Konya'yı, MSP Tokat'ı kazandı.</li><li><b>Temmuz 1974:</b> Haşhaş ekim yasağı kaldırıldı. 15 Temmuz'da Kıbrıs'ta darbe oldu, 20 Temmuz'da Türkiye adaya çıktı. Cenevre'deki görüşmeler sonuçsuz kaldı, ikinci harekât 14 Ağustos'ta başladı ve adanın yaklaşık yüzde 36'sı Türk denetimine geçti. Oyundaki öbür haritalar ve anlaşmalar kurgudur.</li><li><b>Şubat 1975:</b> ABD silah ambargosu. 1978'de kaldırıldı.</li><li><b>Mart 1975:</b> Birinci Milliyetçi Cephe hükûmeti.</li><li><b>1 Mayıs 1977:</b> Taksim'deki kutlamada en az 34 kişi öldü. Failler bulunamadı.</li><li><b>5 Haziran 1977:</b> Genel seçim.</li></ul>
<h3>Oyunda sadeleştirilenler</h3><p>Cumhurbaşkanının görevlendirme sırası, iki aylık süre ve üç başarısız denemeden sonra erken seçim oylaması oyun kuralıdır; anayasa böyle sabit bir takvim koymuyordu. Seçim sistemi, ekonomi ve kamuoyu basit modellerdir. 1973'ün il sonuçları gerçektir; illerin kampanyada öne çıkan konuları, ortak liste kuralı ve radyo metinleri kurgudur. Yasaların etkileri ve parti içi kanatların büyüklükleri oyun için tahmin edilmiştir. Liderlerin görüşmelerdeki sözleri ve mizaçları kurgudur. Senato, Anayasa Mahkemesi ve bakanlık sayısı kısaltılmıştır.</p>`;
