// Zincirleme olaylar: bugünkü karar aylar sonra karşınıza çıkar.
// IZLER: hangi olayda hangi seçenek iz bırakır. Olay: iz = bekledigi iz, bekle = [en az, en çok] ay.
import { PARTILER } from './partiler.js';
import { unut, say, anilar, hatirla, ANILAR, hafizaPuani } from './hafiza.js';

export const IZLER = {
  cezaevi: { 'Koşulların düzelmesini iste': 'cezaevi_yumusak', 'Kapıdaki ailelerle konuş': 'cezaevi_yumusak', 'Düzenin sağlanmasını savun': 'cezaevi_sert', '"Devlet isyanla pazarlık etmez" de': 'cezaevi_sert' },
  sansur: { 'Sansürün kalkmasını savun': 'sansur_karsi', 'Aile değerlerini hatırlat': 'sansur_yana', 'Sansür kurulunun arkasında dur': 'sansur_yana' },
  radyo_sarki: { '"Halk ne dinliyorsa değerlidir" de': 'sarki_acik', 'Şarkıyı kendin mırıldan': 'sarki_acik', 'Yasağı savun: "Her plak radyoda çalınmaz"': 'sarki_yasak', 'Plağın satışının da durdurulmasını iste': 'sarki_yasak' },
  grev: { 'İşçinin talebini destekle': 'grev_destek', 'Grev çadırını ziyaret et': 'grev_destek', 'Grevi ertele': 'grev_karsi', 'Üretim aksamasın de': 'grev_karsi' },
  hashas: { 'Yasağı kaldır, ekim serbest': 'hashas_serbest', 'Çizilmeden toplama şartıyla kaldır': 'hashas_serbest', 'Yasağı sürdür': 'hashas_yasak' },
  saldiri: { 'Kendi korumanı kur': 'koruma' },
  bakan_skandal: { 'Bakanın arkasında dur': 'bakan_koru', 'Bakanı görevden al': 'bakan_al' },
  sizinti: { 'Sızdıranı bul, ihraç et': 'ihrac' },
  vekil_pazari: { 'Görüş, ikna et': 'vekil_al' },
  ogrenci: { 'Kampüslere polis gönder': 'kampus_polis', '"Kampüse polis girsin, dersler sürsün" de': 'kampus_polis', 'İki tarafı aynı masaya çağır': 'kampus_masa' },
  dcm: { 'Kapıyı ardına kadar aç': 'dcm_acik' },
  lice: { 'Yardımı valiliğe bırak': 'lice_gec', 'Bütün imkânları Lice\'ye yolla': 'lice_iyi', 'Parti örgütüyle yardım topla': 'lice_iyi' },
  kiyi_arsasi: { 'Turizm yatırımını savun': 'kiyi_otel' },
  cocuk_mektubu: { 'Soba ve top gönder': 'cocuk', 'Mektubu Meclis\'te oku': 'cocuk', 'El yazınla cevap yaz': 'cocuk', 'Okula bayrak ve tarih kitabı da yolla': 'cocuk' },
  kan_davasi: { 'Git, sofrayı sen kur': 'koy_baris', 'Köyün imamını ve büyüklerini araya koy': 'koy_baris', '"Bu işe savcı bakar" de': 'koy_kavga' },
  basin: { 'Dava aç': 'basin_dava' },
  zamlar: { 'Zam yok, Hazine karşılasın': 'zam_yok', 'Zammı bir defada yap': 'zam_sert' },
  sokak_catisma: { 'Sıkıyönetim ilan et': 'sikiyonetim', 'Rakip liderle ortak çağrı yap': 'ortak_cagri' },
  almanya_isci: { 'Gurbetçinin birikimini sanayiye çağır': 'isci_sirketi' },
};
export const izBirak = (S, olay, secenek) => { const iz = IZLER[olay]?.[secenek]; if (iz) { S.iz[iz] = S.ay; } return iz; };

// En ağır kırgınlığı taşıyan lider; eski defteri o açar
export const kirginLider = S => Object.keys(S.iliski).filter(p => PARTILER[p]?.lider && S.sandalye[p] && !['HYP', 'YUP'].includes(p)).map(p => [hafizaPuani(S, p), p]).filter(x => x[0] <= -8).sort((a, b) => a[0] - b[0])[0]?.[1] ?? null;
const enAgir = (S, p) => anilar(S, p).filter(a => ANILAR[a.tur].puan < 0).sort((a, b) => ANILAR[a.tur].puan - ANILAR[b.tur].puan)[0];

export const ZINCIR = [
{ id: 'z_cezaevi_rapor', iz: 'cezaevi_sert', bekle: [5, 14], simge: 'terazi', ust: 'BARODAN KALIN BİR DOSYA', ad: 'Cezaevi raporu yayımlandı',
  metin: 'Koğuşlar yandığında düzenden yana konuşmuştunuz. Aylar sonra baronun raporu geldi: müdahalede yaralanan mahkûmların listesi, doktor bekleyenlerin adları. Gazeteciler o günkü sözünüzü soruyor.',
  secenek: [
    { ad: 'Soruşturmanın açılmasını iste', etki: { dem: 4, mer: -1, oy: { genc: .8, memur: .7, esnaf: -.4 } }, yon: [-.3, -.4], sonuc: '"Düzen isterken işkence istemedik" dediniz. Barodan teşekkür, teşkilattan homurtu geldi.' },
    { ad: 'Görevlilerin arkasında dur', etki: { ord: 4, dem: -4, oy: { esnaf: 1, koylu: .6, genc: -1.2 } }, yon: [.4, .5], sonuc: 'Sözünüzden dönmediniz. Gardiyanların aileleri genel merkeze çiçek gönderdi.' },
    { ad: 'Dosyayı Meclis komisyonuna havale et', etki: { kay: 1, dem: -1, ger: -1 }, sonuc: 'Komisyon toplanma tarihini belirlemek için toplandı.' }] },
{ id: 'z_cezaevi_mektup', iz: 'cezaevi_yumusak', bekle: [5, 14], simge: 'gazete', ust: 'KOĞUŞTAN GELEN ZARF', ad: 'Cezaevinden teşekkür mektubu',
  metin: 'İsyan günlerinde mahkûmların hâlini sormuştunuz. Şimdi koğuşlardan iki yüz imzalı bir teşekkür mektubu geldi. Rakip gazeteler mektubu "onların adayı belli" diye bastı.',
  secenek: [
    { ad: 'Mektubu kürsüde oku', etki: { dem: 3, oy: { genc: 1, memur: .5, esnaf: -.8 } }, yon: [-.5, -.4], sonuc: 'Sol sıralar alkışladı. Sağ sıralardan "oy mu topluyorsun" sesleri yükseldi.' },
    { ad: '"Suçluya değil, insana sahip çıktık" de', etki: { oy: { koylu: .5, memur: .4 }, mer: 2 }, sonuc: 'Tartışma iki günde söndü. Cümle birkaç köşe yazısında kaldı.' },
    { ad: 'Mağdur aileleriyle fotoğraf ver', etki: { ord: 2, dem: -1, oy: { esnaf: .9, koylu: .5, genc: -.6 } }, yon: [.3, .4], sonuc: 'Terazinin öbür kefesi de doldu. Mektubu yazanlar kırıldı.' }] },
{ id: 'z_film_odul', iz: 'sansur_karsi', bekle: [5, 15], simge: 'plak', ust: 'SANSÜRLÜ FİLME ALTIN ÖDÜL', ad: 'Savunduğunuz film ödül aldı',
  metin: 'Kurulda takılan, sizin de gösterilmesini istediğiniz film yurt dışındaki bir festivalden ödülle döndü. Yönetmen galaya ilk daveti size yolladı.',
  secenek: [
    { ad: 'Galaya git, sahneye çık', etki: { dem: 2, oy: { genc: 1.3, memur: .8, koylu: -.6 } }, yon: [-.2, -.5], sonuc: 'Salon ayakta alkışladı. Taşradan gelen il başkanı "biz bu filmi göremedik" dedi.' },
    { ad: 'Filmin Anadolu\'da gösterilmesini iste', etki: { kay: -1, oy: { koylu: .8, genc: .8 } }, sonuc: 'Okul bahçelerine perde gerildi. Çocuklar ön sırayı kaptı.' },
    { ad: 'Kutla ama galaya gitme', etki: { mer: 2, oy: { memur: .3 } }, sonuc: 'Bir telgraf çektiniz. Ne teşkilat kızdı ne sanatçılar küstü.' }] },
{ id: 'z_film_bize', iz: 'sansur_yana', bekle: [5, 15], simge: 'plak', ust: 'KURUL BU KEZ SİZE TAKILDI', ad: 'Partinizin filmi sansürden döndü',
  metin: 'Kurulun arkasında durduğunuz günün üstünden aylar geçti. Aynı kurul bu kez partinizin tanıtım filmindeki miting görüntülerini "halkı tahrik edici" bulup kestirdi.',
  secenek: [
    { ad: '"Kural herkese işler" de, filmi kısalt', etki: { ord: 2, oy: { memur: 1, esnaf: .4 }, mer: -2 }, yon: [.2, .4], sonuc: 'Tutarlılığınız not edildi. Filmi çeken gençlik kolları bir hafta ortalıkta görünmedi.' },
    { ad: 'Kurula itiraz et', etki: { kay: -1, mer: 3, oy: { genc: .5 } }, sonuc: 'Kesilen dört sahneden üçü geri verildi.' },
    { ad: 'Kurulun kaldırılmasını iste', etki: { dem: 4, oy: { genc: 1, esnaf: -.7, memur: -.4 } }, yon: [-.3, -.6], sonuc: 'Gazeteler eski demecinizle yenisini yan yana bastı.' }] },
{ id: 'z_sarki_miting', iz: 'sarki_acik', bekle: [4, 14], simge: 'plak', ust: 'PLAĞIN SAHİBİ KAPIDA', ad: 'Yasaklı şarkıcı mitinginize gelmek istiyor',
  metin: 'Şarkısı yasaklıyken arkasında durduğunuz sanatçı haber yolladı: mitinginizde bedava söyleyecek. Meydan dolacak. Aydınlar ve radyo çevresi ise burun kıvırıyor.',
  secenek: [
    { ad: 'Sahneyi ona bırak', etki: { oy: { isci: 1.2, koylu: .9, memur: -.8 } }, sonuc: 'Meydan taştı. Konuşmanızı kimse hatırlamıyor, şarkıyı herkes ezbere biliyor.' },
    { ad: 'Halk ozanlarıyla birlikte çıkar', etki: { kay: -1, oy: { koylu: 1, isci: .6, genc: .4 } }, sonuc: 'Saz ile bağlamaya elektro gitar eşlik etti. Bir sonraki ilçe aynısını istedi.' },
    { ad: 'Teşekkür et, mitingi sade tut', etki: { mer: 2, oy: { memur: .6, isci: -.4 } }, yon: [.1, .2], sonuc: 'Kalabalık az, sözünüz uzundu. Ciddiyetiniz övüldü.' }] },
{ id: 'z_sarki_kacak', iz: 'sarki_yasak', bekle: [4, 14], simge: 'plak', ust: 'YASAK PLAK ÜÇ KATI SATTI', ad: 'Yasağı istediğiniz şarkı her minibüste',
  metin: 'Çalınmasını istemediğiniz şarkı elden ele kaset olmuş. Minibüste, kahvede, düğünde o çalıyor. Sanatçı bir söyleşide adınızı anıp "reklamım için sağ olsun" dedi.',
  secenek: [
    { ad: 'Kaçak kaset satışına denetim iste', etki: { ger: 2, oy: { memur: .9, esnaf: -.6, isci: -.9 } }, yon: [.4, .6], sonuc: 'Tezgâhlar bir gün kalktı, ertesi gün yan sokakta açıldı. Öğretmenler derneği sizi kutladı.' },
    { ad: 'Radyoda Türk müziği saati öner', etki: { kay: -1, oy: { koylu: .7, memur: .7 } }, yon: [.1, .5], sonuc: 'Akşam yedide yeni program başladı. Kahveler yarısını dinliyor.' },
    { ad: 'Söyleşiye gülerek cevap ver', etki: { oy: { isci: .7, genc: .6 }, mer: -2 }, sonuc: '"Ben yasağı savundum, zevki değil" dediniz. Gazeteler güldü, muhafazakâr kanat gülmedi.' }] },
{ id: 'z_grev_sendika', iz: 'grev_destek', bekle: [4, 13], simge: 'yumruk', ust: 'SENDİKA BORCUNU ÖDÜYOR', ad: 'Grev çadırından seçim daveti',
  metin: 'Grevde yanlarında durduğunuz işçiler toplu sözleşmeyi kazandı. Sendika şube başkanları şimdi fabrika kapılarını size açmak istiyor. Aynı hafta iki sanayici partiye yaptığı yardımı kestiğini bildirdi.',
  secenek: [
    { ad: 'Fabrika kapılarını dolaş', etki: { oy: { isci: 1.5, tuccar: -1.2 }, kay: -1, grup: { disk: 6, tusiad: -6 } }, yon: [-.6, -.1], sonuc: 'Vardiya çıkışında tulumlu bir kalabalık sizi omuzladı.' },
    { ad: 'İki tarafı da yemeğe çağır', etki: { ger: -3, oy: { isci: .5, tuccar: .4 } }, sonuc: 'Aynı masada sustular ama aynı masada oturdular.' },
    { ad: 'Sanayicinin gönlünü al', etki: { kay: 2, oy: { isci: -1.1, tuccar: .8 }, grup: { tusiad: 7, disk: -7 } }, yon: [.5, 0], sonuc: 'Yardım geri geldi. Grev çadırındaki fotoğrafınız duvardan indirildi.' }] },
{ id: 'z_grev_yuh', iz: 'grev_karsi', bekle: [4, 13], simge: 'fabrika', ust: 'FABRİKA KAPISINDA YUHALANDI', ad: 'Karşı çıktığınız grevin işçileri unutmadı',
  metin: 'Aylar önce üretim aksamasın demiştiniz. Bugün bir fabrikanın önünden geçerken vardiyadan çıkan işçiler makam arabasını durdurdu. Ellerinde o günkü gazetenin kupürü var.',
  secenek: [
    { ad: 'Arabadan in, dinle', etki: { kay: -1, oy: { isci: 1.1 }, grup: { turkis: 5 } }, sonuc: 'Yarım saat ayakta tartıştınız. Kimse ikna olmadı ama kimse de taş atmadı.' },
    { ad: 'Sözünün arkasında dur', etki: { ger: 2, oy: { esnaf: .8, tuccar: 1, isci: -.9 } }, yon: [.6, .2], sonuc: '"Duran tezgâh kimseye ekmek vermez" dediniz. İşveren sendikası demecinizi çoğalttı.' },
    { ad: 'Ücretlerin enflasyona bağlanmasını öner', etki: { oy: { isci: .8, memur: .7, tuccar: -.8 }, mer: -1 }, yon: [-.4, 0], sonuc: 'Öneriniz sendika bülteninin ikinci sayfasında yer buldu.' }] },
{ id: 'z_hashas_heyet', iz: 'hashas_serbest', bekle: [6, 15], simge: 'cicek', ust: 'AFYON\'A YABANCI HEYET', ad: 'Birleşmiş Milletler tarlaları gezdi',
  metin: 'Ekimi serbest bırakan kararınızın ilk hasadı kalktı. Birleşmiş Milletler uzmanları kapsülleri tek tek saydı, kaçağa giden mala rastlamadı. Washington raporu bekliyor, köylü fiyatı.',
  secenek: [
    { ad: 'Raporu Washington\'a elden götür', etki: { abd: 7, kay: -1, oy: { memur: .5 } }, sonuc: 'Masadaki dosya kalınlaştı, sesler alçaldı.' },
    { ad: 'Afyon\'da hasat şenliğine katıl', etki: { abd: -2, oy: { koylu: 1.3, genc: .4 } }, sonuc: 'Davul, zurna, haşhaşlı çörek. Kimse raporu sormadı.' },
    { ad: 'Denetimi köy kooperatiflerine bıraktır', etki: { dem: 2, oy: { koylu: .8 }, grup: { ziraat: 6 } }, yon: [-.3, .1], sonuc: 'Kooperatif başkanları defter tutmayı bir haftada öğrendi.' }] },
{ id: 'z_hashas_yuruyus', iz: 'hashas_yasak', bekle: [4, 12], simge: 'cicek', ust: 'AFYON ANKARA YOLUNDA', ad: 'Haşhaş köylüsü traktörlerle geldi',
  metin: 'Yasağı sürdürme kararınızın üstünden bir ekim mevsimi geçti. Otuz traktör Ankara girişinde bekliyor. En öndekinin kasasında "Tarlamız boş, sözünüz dolu" yazıyor.',
  secenek: [
    { ad: 'Traktörlerin yanına git', etki: { kay: -1, oy: { koylu: 1.3 }, abd: -2 }, sonuc: 'Kasaya çıkıp konuştunuz. Söz vermediniz, dinlediğiniz yetti.' },
    { ad: 'Bir temsilci heyeti kabul et', etki: { ger: -2, oy: { koylu: .5 } }, sonuc: 'Beş köylü kravat taktı, üç saat bekledi, yarım saat konuştu.' },
    { ad: 'Kararın arkasında dur', etki: { abd: 5, ger: 2, oy: { tuccar: .6, koylu: -1 } }, yon: [.3, 0], sonuc: 'Traktörler iki gün sonra döndü. Afyon teşkilatı tabelayı indirdi, sonra geri astı.' }] },
{ id: 'z_koruma', iz: 'koruma', bekle: [3, 12], simge: 'yumruk', ust: 'KORUMALAR KAVGADA', ad: 'Kurduğunuz koruma ekibi olay çıkardı',
  metin: 'Mitingin basıldığı gün kendi korumanızı kurmuştunuz. Ekip dün gece bir kahvede kavgaya karıştı, iki genç hastanede. Kollarında partinizin bandı vardı.',
  secenek: [
    { ad: 'Ekibi dağıt, özür dile', etki: { ger: -4, dem: 2, mer: -3 }, sonuc: 'Hastaneye çiçek gitti. Bantlar bir torbada genel merkeze teslim edildi.' },
    { ad: 'Olaya karışanları ihraç et, ekibi koru', etki: { ger: -1, mer: 1, oy: { esnaf: .3 } }, sonuc: 'Üç isim silindi. Kalanlar artık liste hâlinde dolaşıyor.' },
    { ad: '"Gençler kendini savundu" de', etki: { ger: 5, mer: 4, dem: -3, oy: { genc: .6, memur: -.8 } }, sonuc: 'Ekip omuz verdi. Savcılık dosya açtı.' }] },
{ id: 'z_bakan_mahkeme', iz: 'bakan_koru', bekle: [4, 13], simge: 'terazi', ust: 'İHALE DOSYASI GERİ DÖNDÜ', ad: 'Arkasında durduğunuz bakana yeni belge',
  metin: 'İhale tartışmasında bakanınızı bırakmamıştınız. Şimdi bir müfettiş raporu daha çıktı: imza aynı, tutar daha büyük. Sorulan kişi artık yalnızca bakan değil, sizsiniz.',
  secenek: [
    { ad: 'Yüce Divan yolunu aç', etki: { dem: 5, mer: -5, oy: { memur: 1, genc: .5 } }, sonuc: 'Kendi grubunuzdan el kaldıranlar oldu. Kaldırmayanlar sizi not etti.' },
    { ad: 'Yanıldığını söyle, bağını kes', etki: { kay: -2, oy: { memur: .7, esnaf: .5 } }, sonuc: '"Dosttum, yanılmışım" dediniz. Siyasette az duyulan bir cümleydi.' },
    { ad: 'Yine arkasında dur', etki: { mer: 5, dem: -4, oy: { memur: -1.2, isci: -.5 } }, sonuc: 'Grup alkışladı, gazeteler alkışlamadı.' }] },
{ id: 'z_bakan_aklandi', iz: 'bakan_al', bekle: [4, 13], simge: 'terazi', ust: 'ESKİ BAKAN AKLANDI', ad: 'Görevden aldığınız bakan haklı çıktı',
  metin: 'İhale iddiası üzerine koltuktan indirdiğiniz bakan beraat etti. Belgelerin bir bölümü sahte çıktı. Kendisi şimdi koridorda önünüzden selam vermeden geçiyor.',
  secenek: [
    { ad: 'Kürsüden özür dile', etki: { mer: 4, dem: 1, kay: -1 }, sonuc: 'Salon sustu, sonra eski bakan ayağa kalkıp elinizi sıktı.' },
    { ad: 'Partide önemli bir görev ver', etki: { mer: 2, huz: -4, oy: { memur: -.3 } }, sonuc: 'Yeni odasının kapısında eski unvanı da yazıyor.' },
    { ad: '"O gün doğrusu buydu" de', etki: { mer: -4, oy: { memur: .9, genc: .4 } }, sonuc: 'Kamuoyu ilkenizi anladı. Bakanın hemşehrileri anlamadı.' }] },
{ id: 'z_ihrac_kitap', iz: 'ihrac', bekle: [5, 15], simge: 'kitap', ust: 'İHRAÇ EDİLEN ADAM YAZDI', ad: 'Eski partilinizin anıları kitapçıda',
  metin: 'Sızıntı yüzünden ihraç ettiğiniz isim "Kapalı Kapılar" adıyla bir kitap çıkardı. İlk baskı bir haftada bitti. Kırk ikinci sayfada sizin o günkü sözleriniz var.',
  secenek: [
    { ad: 'Kitabı imzalatmaya git', etki: { oy: { genc: .7, memur: .7 }, mer: -2 }, sonuc: 'Fotoğraf kitabın ikinci baskısına kapak oldu.' },
    { ad: 'Toplatma davası aç', etki: { mer: 3, dem: -4, oy: { memur: -.5 } }, yon: [.2, .3], sonuc: 'Kitap toplatıldı, teksirle çoğaltıldı.' },
    { ad: 'Partiye dönmesini öner', etki: { huz: -5, kay: -1 }, sonuc: 'Çay içildi. Üçüncü baskıda o sayfa yumuşadı.' }] },
{ id: 'z_vekil_makam', iz: 'vekil_al', bekle: [3, 12], simge: 'el', ust: 'TRANSFER FATURASI GELDİ', ad: 'Aldığınız vekiller karşılığını istiyor',
  metin: 'Kapınızdan giren vekiller sabırla bekledi. Artık beklemiyorlar: biri komisyon başkanlığı, öteki listede ilk sıra istiyor. Eski partililer "biz ne güne duruyoruz" diye soruyor.',
  secenek: [
    { ad: 'İstediklerini ver', etki: { kay: 1, mer: -5, huz: 4 }, sonuc: 'Yeni gelenler yerleşti. Yerinden olanlar kulise indi.' },
    { ad: 'Herkes sırasını beklesin de', etki: { mer: 3, dem: 1, kay: -2 }, sonuc: 'Vekillerden biri kapıyı çarptı ama rozetini çıkarmadı.' },
    { ad: 'Seçim bölgelerine yatırım sözü ver', etki: { oy: { koylu: .7, memur: -.5 }, kay: -1 }, sonuc: 'İki ilçeye köprü projesi çizildi. Kâğıt üstünde çok güzel duruyor.' }] },
{ id: 'z_kampus_dava', iz: 'kampus_polis', bekle: [4, 13], simge: 'kitap', ust: 'POLİS DAVASI AMFİDE KONUŞULUYOR', ad: 'Kampüs baskınının davası başladı',
  metin: 'Üniversiteye polis girmesini istemiştiniz. O gün yaralanan bir öğrencinin davası bugün başladı. Duruşma salonunda iki ayrı gençlik grubu, kapıda iki ayrı slogan var.',
  secenek: [
    { ad: 'Öğrencinin ailesini ara', etki: { kay: -1, ger: -2, oy: { genc: .9 } }, yon: [-.2, -.2], sonuc: 'Baba telefonu kapatmadı. Uzun bir sessizlikten sonra teşekkür etti.' },
    { ad: 'Polisin yargılanmasına karşı çık', etki: { ord: 3, ger: 2, oy: { esnaf: .9, genc: -1.1 } }, yon: [.5, .5], sonuc: 'Emniyet teşkilatı sözünüzü duydu. Amfiler de duydu.' },
    { ad: 'Kararı mahkemeye bırak', etki: { dem: 2, oy: { memur: .4 } }, sonuc: 'Tek cümlelik demeç, tek sütunluk haber.' }] },
{ id: 'z_kampus_gazete', iz: 'kampus_masa', bekle: [4, 13], simge: 'kitap', ust: 'AYNI MASADAN ORTAK DERGİ', ad: 'Masaya oturttuğunuz öğrenciler dergi çıkardı',
  metin: 'Karşı karşıya gelen iki grubu aynı odaya sokmuştunuz. İçlerinden altı kişi o günden sonra görüşmeyi sürdürmüş, ilk sayısı 500 basan bir dergi çıkarmış. Kapakta "Kavga etmeden tartışmak" yazıyor.',
  secenek: [
    { ad: 'Dergiye yazı ver', etki: { ger: -3, oy: { genc: 1, esnaf: -.3 } }, sonuc: 'Yazınızın karşı sayfasında sizi eleştiren bir yazı vardı. İkisi de okundu.' },
    { ad: 'Öteki üniversitelere de taşı', etki: { kay: -2, ger: -5, dem: 2 }, sonuc: 'Üç şehirde daha masa kuruldu. Birinde sandalye uçtu, ikisinde çay içildi.' },
    { ad: 'Sessizce destekle, adını koyma', etki: { mer: 1, ger: -2, kay: 1 }, sonuc: 'Kâğıt parası ödendi. Kimin ödediğini yalnızca matbaacı biliyor.' }] },
{ id: 'z_dcm_vade', iz: 'dcm_acik', bekle: [12, 24], simge: 'para', ust: 'VADE GELDİ, KASA BOŞ', ad: 'Dövize çevrilebilir mevduatın faturası',
  metin: 'Kapıyı ardına kadar açtığınız günlerde kasa dolmuştu. Şimdi yabancı bankalar parasını geri istiyor ve kur farkını Hazine ödeyecek. Merkez Bankası başkanı randevu saatini beklemeden geldi.',
  gelis: { dovA: -6 }, gidis: { dov: -120, dovA: -8 },
  iktidar: [
    { ad: 'Vadesi geleni öde', etki: { dov: -260, aet: 4 }, sonuc: 'Bankalar teşekkür telgrafı çekti. İthalat listesinden yedi kalem çizildi.' },
    { ad: 'Daha yüksek faizle uzat', etki: { dovA: -10, but: -.6 }, sonuc: 'Altı ay kazanıldı. Altı ayın sonunda aynı odada buluşulacak.' },
    { ad: 'Kur farkını Hazineden karşılama', etki: { aet: -7, abd: -4, oy: { tuccar: -1.4, isci: .6 } }, yon: [-.6, 0], sonuc: 'Sanayiciler sokağa değil, telefona çıktı. Telefon gece boyunca çaldı.' }],
  muhalefet: [
    { ad: 'Kararın yanlış olduğunu kabul et', etki: { oy: { memur: 1, tuccar: -.3 }, mer: -2 }, sonuc: 'Kapıyı siz açmıştınız. Söylemeniz ekonomi sayfalarında takdir gördü.' },
    { ad: 'Hesabı bugünkü hükûmete sor', etki: { huk: -.7, oy: { isci: .5 } }, sonuc: 'Maliye Bakanı imzanızın olduğu kararnameyi kürsüye getirdi.' }] },
{ id: 'z_lice_kis', iz: 'lice_gec', bekle: [3, 8], simge: 'ev', ust: 'ÇADIRDA İKİNCİ KAR', ad: 'Lice hâlâ konut bekliyor',
  metin: 'Yardımı valiliğe bıraktığınız Lice\'de çadırların üstüne kar yağdı. Bir muhabir sobasız çadırda üç çocuğun fotoğrafını çekti. Fotoğraf bütün gazetelerin birinci sayfasında.',
  secenek: [
    { ad: 'O gece yola çık', etki: { kay: -2, oy: { koylu: 1.1, memur: .5 } }, sonuc: 'Yol kapalıydı, son on kilometreyi jandarma cipiyle gittiniz. Çocuklara kestane götürdünüz.' },
    { ad: 'Partiden soba ve battaniye yolla', etki: { kay: -1, mer: 2, oy: { koylu: .5 } }, sonuc: 'Üç kamyon yüklendi. Ellisinin sobası dumansız yandı, kalanını ustalar düzeltti.' },
    { ad: 'Yerel yöneticilerin hesap vermesini iste', etki: { dem: 1, ger: 1, oy: { memur: .6, koylu: -.3 } }, sonuc: 'Vali merkeze alındı. Çadırların yeri değişmedi.' }] },
{ id: 'z_lice_okul', iz: 'lice_iyi', bekle: [5, 14], simge: 'ev', ust: 'LİCE\'DE İLK ZİL', ad: 'Depremde yetiştiğiniz ilçede okul açıldı',
  metin: 'Yıkıntıların arasında yanlarında olmuştunuz. Lice\'de yeni okul bitti, ilk zili sizin çalmanızı istiyorlar. Bölge vekilleri ise törenin parti gösterisine dönmesinden çekiniyor.',
  secenek: [
    { ad: 'Zili bir öğrenciye çaldır', etki: { oy: { koylu: .8, memur: .6 }, ger: -1 }, sonuc: 'Kız öğrenci ipi üç kere çekti. Siz arkada alkışladınız.' },
    { ad: 'Töreni büyük mitinge çevir', etki: { oy: { koylu: 1.5, memur: -.7 }, kay: -1 }, sonuc: 'On bin kişi geldi. Okulun bahçesi üç bin kişilikti.' },
    { ad: 'Öğretmen lojmanı için söz al', etki: { kay: -2, oy: { memur: .9, koylu: .9 } }, sonuc: 'Bakanlıktan yazı çıktı. İlk öğretmen bavuluyla geldi.' }] },
{ id: 'z_kiyi_otel', iz: 'kiyi_otel', bekle: [6, 16], simge: 'gemi', ust: 'KOYDA OTEL, KAPIDA BALIKÇI', ad: 'Savunduğunuz otel açılıyor',
  metin: 'Yatırımdan yana konuştuğunuz koyda otel bitti. Açılış kurdelesi sizi bekliyor. Kapıda ise teknesini çekecek yer bulamayan balıkçılar ağlarını asfalta sermiş.',
  secenek: [
    { ad: 'Kurdeleyi kes, istihdamı anlat', etki: { kay: 1, oy: { tuccar: 1.1, esnaf: .6, koylu: -.8 } }, yon: [.5, -.1], sonuc: 'Yüz yirmi kişi işe başladı. Ağların yanından arka kapıyla geçtiniz.' },
    { ad: 'Balıkçılara iskele yeri ayırt', etki: { kay: -1, oy: { koylu: .7, tuccar: -.3 } }, sonuc: 'Otelin sol ucunda yirmi metre boşaltıldı. Turistler sabahları oraya toplanıyor.' },
    { ad: 'Açılışa gitme', etki: { oy: { genc: .5, tuccar: -.7 }, dem: 1 }, yon: [-.3, 0], sonuc: 'Kurdeleyi kaymakam kesti. Yerinizde bir çiçek vardı.' }] },
{ id: 'z_cocuk_karne', iz: 'cocuk', bekle: [6, 16], simge: 'gazete', ust: 'O ÇOCUK YİNE YAZDI', ad: 'Mektubu yazan çocuk karnesini yolladı',
  metin: '"Sayın amca, siz ilgilenmiştiniz diye karnemi gönderiyorum. Türkçe beş, matematik iki. Babam artık size kızmıyor ama yine de düşünecekmiş."',
  secenek: [
    { ad: 'Matematik kitabı gönder', etki: { oy: { memur: .7, koylu: .4 } }, sonuc: 'Kitabın ilk sayfasına "iki olur, dört de olur" yazdınız.' },
    { ad: 'Babasıyla tanışmaya git', etki: { kay: -1, oy: { koylu: 1.1, isci: .6 } }, sonuc: 'Baba düşündü. Çayı tazeledi, biraz daha düşündü.' },
    { ad: 'Köy okullarına karne ödülü başlat', etki: { mer: 2, oy: { koylu: .5, genc: .5 } }, sonuc: 'Kadın kolları üç yüz kalem kutusu topladı.' }] },
{ id: 'z_koy_dugun', iz: 'koy_baris', bekle: [5, 15], simge: 'el', ust: 'KAVGALI KÖYLER DÜNÜR OLDU', ad: 'Barıştırdığınız köylerden düğün davetiyesi',
  metin: 'Aynı sofraya oturttuğunuz iki köy çocuklarını evlendiriyor. Nikâh şahidi olarak sizi istiyorlar. Aynı gün Mecliste kritik bir grup toplantısı var.',
  secenek: [
    { ad: 'Düğüne git, şahit ol', etki: { oy: { koylu: 1.3 }, mer: -2, ger: -1 }, sonuc: 'Davul üç saat susmadı. İki köyün sandığı bundan sonra aynı renk çıkarsa kimse şaşırmaz.' },
    { ad: 'Grup toplantısında kal, altın yolla', etki: { mer: 3, oy: { koylu: .4 } }, sonuc: 'Altını yerel vekil taktı, mikrofonda adınızı üç kere okudular.' },
    { ad: 'Köyler arası yolu düğün hediyesi yap', etki: { kay: -2, oy: { koylu: 1, esnaf: .5 } }, sonuc: 'Greyder gelin arabasının önünden gitti.' }] },
{ id: 'z_koy_kavga', iz: 'koy_kavga', bekle: [4, 12], simge: 'kalkan', ust: 'SAVCIYA KALAN KAVGA BÜYÜDÜ', ad: 'Gitmediğiniz köyde kan döküldü',
  metin: '"Bu işe savcı bakar" demiştiniz. Savcı baktı, dosya kalınlaştı, geçen hafta iki köyün yol kavgasında bir genç yaralandı. Yaşlılar bu kez size değil, gazeteye gitti.',
  secenek: [
    { ad: 'Şimdi git, taziye ve geçmiş olsun ziyareti yap', etki: { kay: -1, oy: { koylu: .9 }, ger: -2 }, sonuc: 'Geç kaldığınızı yüzünüze söylediler. Sonra sofraya buyur ettiler.' },
    { ad: 'Jandarma karakolu kurulmasını iste', etki: { ord: 2, ger: -3, oy: { koylu: -.4, esnaf: .5 } }, yon: [.3, .4], sonuc: 'Karakol iki köyün tam ortasına kuruldu. Yol açıldı, bakışlar açılmadı.' },
    { ad: 'Arabulucu heyet için yasa öner', etki: { dem: 2, oy: { memur: .7, koylu: -.3 } }, sonuc: 'Taslak hukuk fakültesinde ders konusu oldu.' }] },
{ id: 'z_basin_karar', iz: 'basin_dava', bekle: [4, 14], simge: 'gazete', ust: 'GAZETE DAVASI BİTTİ', ad: 'Açtığınız davada karar çıktı',
  metin: 'Mahkeme yazıların bir bölümünü haksız buldu ve gazeteyi tazminata mahkûm etti. Yazı işleri müdürü elinde karar, sizi arıyor: "Öderim, ama her gün birinci sayfadan yazarım."',
  secenek: [
    { ad: 'Tazminatı gazeteciler sendikasına bağışla', etki: { dem: 3, oy: { memur: .8 }, kay: -1 }, sonuc: 'Ertesi gün küçük ama nazik bir haber çıktı.' },
    { ad: 'Son kuruşuna kadar al', etki: { kay: 2, dem: -3, oy: { memur: -.5 } }, yon: [.2, .2], sonuc: 'Para geldi. Birinci sayfa sözünü de tuttular.' },
    { ad: 'Tekzip karşılığında vazgeç', etki: { mer: 2, oy: { esnaf: .5 } }, sonuc: 'Tekzip aynı punto, aynı sütun. Çerçeveletip odanıza astılar.' }] },
{ id: 'z_zam_birikti', iz: 'zam_yok', bekle: [5, 13], simge: 'para', ust: 'ERTELENEN ZAM KAPIYI ÇALDI', ad: 'Hazine artık taşıyamıyor',
  metin: 'Zam yapmayıp farkı Hazineye yazdırmıştınız. Şeker ve demir fabrikalarının borcu bir yılda ikiye katlandı. Maliye bu kez tek cümlelik bir yazı gönderdi: "Karşılık kalmamıştır."',
  gidis: { but: -.5, enf: .4 },
  iktidar: [
    { ad: 'Birikmiş zammı yap', etki: { enf: 2, but: 1.9, huk: -1.5 }, yon: [.6, 0], sonuc: 'Bir yılın faturası tek sabahta geldi. Bakkallar etiket yetiştiremedi.' },
    { ad: 'Yalnızca sanayi girdilerine zam yap', etki: { enf: .8, but: .8, oy: { tuccar: -1.3, koylu: .4 } }, yon: [-.3, 0], sonuc: 'Şeker aynı kaldı, demir uçtu. İnşaatlar yarım.' },
    { ad: 'Para bas, devam et', etki: { enf: 1.5, but: .7, huk: .3, oy: { memur: -.8 } }, sonuc: 'Darphane geceleri de çalışıyor.' }],
  muhalefet: [
    { ad: 'O günkü kararını savun', etki: { oy: { isci: .7, koylu: .5, tuccar: -.6 } }, yon: [-.4, 0], sonuc: '"Biz halkı koruduk" dediniz. Yarısı inandı, yarısı hesap sordu.' },
    { ad: 'Fabrikaların yönetimini eleştir', etki: { huk: -.4, oy: { memur: .6, tuccar: .4 } }, sonuc: 'Yönetim kurulu listeleri kürsüye geldi.' }] },
{ id: 'z_zam_duruldu', iz: 'zam_sert', bekle: [6, 14], simge: 'para', ust: 'ACI İLAÇ İŞE YARADI MI?', ad: 'Zammın birinci yılında bilanço',
  metin: 'Zammı bir gecede yapmış, bütün tepkiyi üstünüze almıştınız. Bir yıl sonra devlet fabrikalarının zararı azaldı. İktisatçılar övüyor, mutfaktakiler hâlâ o geceyi anlatıyor.',
  secenek: [
    { ad: 'Rakamları meydanda anlat', etki: { oy: { memur: .7, tuccar: .8, isci: -.4 } }, yon: [.3, 0], sonuc: 'Grafik tahtası rüzgârda devrildi. Yine de dinlediler.' },
    { ad: 'Dar gelirliye telafi öner', etki: { kay: -1, oy: { isci: .9, memur: .6 } }, yon: [-.3, 0], sonuc: 'Gecikmiş bir jestti. Gecikmesi de konuşuldu, jest de.' },
    { ad: 'Konuyu açma', etki: { kay: 1, oy: { esnaf: .2 } }, sonuc: 'Kimse sormadı, siz de hatırlatmadınız.' }] },
{ id: 'z_sikiyonetim', iz: 'sikiyonetim', bekle: [2, 8], simge: 'kalkan', ust: 'SIKIYÖNETİMİN SÜRESİ DOLUYOR', ad: 'Uzatılsın mı, kalksın mı?',
  metin: 'İstediğiniz sıkıyönetim sokakları boşalttı. Süresi bu ay doluyor. Komutan uzatma istiyor, barolar kaldırma. Esnaf ise kepengini akşam sekizde kapatmaktan yoruldu.',
  secenek: [
    { ad: 'Uzatılmasını savun', etki: { ord: 6, ger: -5, dem: -6, oy: { esnaf: -.4, genc: -.8 } }, yon: [.5, .5], sonuc: 'İki ay daha. Duvarlar temiz, kahveler fısıltılı.' },
    { ad: 'Kalksın, polis güçlensin de', etki: { dem: 2, ger: 1, oy: { esnaf: .8 } }, yon: [.2, .2], sonuc: 'Askerî araçlar kışlaya döndü. Köşe başlarında lacivert üniforma çoğaldı.' },
    { ad: 'Hemen kalksın, tutuklular bırakılsın de', etki: { dem: 6, ord: -6, oy: { genc: 1.2, isci: .5, koylu: -.5 } }, yon: [-.5, -.5], sonuc: 'Cezaevi kapısında kavuşmalar oldu. Karargâhta toplantı uzadı.' }] },
{ id: 'z_ortak_cagri', iz: 'ortak_cagri', bekle: [3, 12], simge: 'el', ust: 'İKİ LİDERİN FOTOĞRAFI DUVARDA', ad: 'Ortak çağrınız bir mahalleyi barıştırdı',
  metin: 'Rakip liderle birlikte şiddete karşı çağrı yapmıştınız. Bir mahallede iki kahvenin sahibi o fotoğrafı büyütüp duvara asmış, aradaki duvarı da yıkmış. İkinizi birden çaya çağırıyorlar.',
  secenek: [
    { ad: 'Rakibini ara, birlikte gidin', etki: { ger: -5, mer: -3, il: { CHP: 5, AP: 5 } }, sonuc: 'Aynı masada aynı tavlayı oynadınız. Kim kazandı, iki taraf farklı anlatıyor.' },
    { ad: 'Tek başına git', etki: { ger: -2, oy: { esnaf: .9, genc: .5 } }, sonuc: 'Çay güzeldi. Boş sandalyenin önüne de bardak koydular.' },
    { ad: 'Selam yolla, seçim çalışmasına dön', etki: { kay: 1, mer: 2 }, sonuc: 'Selamınız tahtaya tebeşirle yazıldı.' }] },
{ id: 'z_isci_sirketi', iz: 'isci_sirketi', bekle: [8, 20], simge: 'fabrika', ust: 'GURBETÇİNİN FABRİKASI YARIM KALDI', ad: 'Çağırdığınız birikim bozkırda paslanıyor',
  metin: 'Gurbetçiyi parasını sanayiye yatırmaya çağırmıştınız. Yozgat yolunda bir işçi şirketinin fabrikası çatısız duruyor. Köln\'den gelen ortaklar ellerinde hisse senetleriyle sizi bekliyor.',
  secenek: [
    { ad: 'Devlet ortaklığı iste', etki: { kay: -1, oy: { isci: 1, tuccar: -.6 } }, yon: [-.5, .1], sonuc: 'Dosya kalkınma bankasına gitti. Ortaklar ilk kez gülümsedi.' },
    { ad: 'Yerli sanayiciyle buluştur', etki: { kay: -1, oy: { tuccar: .8, esnaf: .6 } }, yon: [.4, .1], sonuc: 'Çatı bitti, tabela değişti. Hisseler eridi ama battı denmedi.' },
    { ad: 'Yöneticiler hakkında suç duyurusu iste', etki: { dem: 1, oy: { isci: .7, esnaf: -.3 } }, sonuc: 'Kasadan bir defter, defterden bir yığın imza çıktı.' }] },
// Liderlerin hafızası: kırgın lider eski defteri açar
{ id: 'eski_defter', genel: 1, tekrar: 12, simge: 'el', kosul: S => S.ay >= 5 && !!kirginLider(S), giris: S => { S.bayrak.kirgin = kirginLider(S); }, ust: 'ESKİ DEFTER AÇILDI', ad: S => `${PARTILER[S.bayrak.kirgin]?.lider || 'Bir lider'} unutmadığını söyledi`,
  metin: S => { const p = S.bayrak.kirgin, a = p && enAgir(S, p); return `${PARTILER[p]?.lider || 'Lider'}, grup konuşmasında adınızı anmadan uzun uzun sizden söz etti. ${a ? `Aklında kalan belli: ${ANILAR[a.tur].metin.toLocaleLowerCase('tr')}.` : ''} Bir daha aynı masaya oturulacaksa önce bu konuşulacak.`; },
  secenek: [
    { ad: 'Ayağına git, gönlünü al', etki: { kay: -2, mer: -3 }, not: 'Kırgınlığının çoğunu unutur, ilişkiniz ısınır.', yap: (S, A) => { const p = S.bayrak.kirgin; if (!p) return; unut(S, p, 1); say(S, 'helal'); hatirla(S, p, 'kutlama'); A.iliskiDegis(S, S.parti, p, 6); }, sonuc: 'Kapıda karşıladı. Kahve sade geldi, sohbet uzadı, el sıkışıldı.' },
    { ad: 'Aracı yolla', etki: { kay: -1 }, not: 'Kırgınlığının yarısını unutur.', yap: S => { if (S.bayrak.kirgin) unut(S, S.bayrak.kirgin, .5); }, sonuc: 'Aracı iki kere gidip geldi. "Konuşuruz" cevabını getirdi.' },
    { ad: '"Siyasette alınganlık olmaz" de', etki: { mer: 3, kay: 1 }, not: 'O liderle ilişkiniz biraz daha soğur.', yap: (S, A) => { if (S.bayrak.kirgin) A.iliskiDegis(S, S.parti, S.bayrak.kirgin, -5); }, sonuc: 'Kendi grubunuz güldü. Karşı grup gülmedi.' }] },
];
export const ZINCIR_OLAYLARI = ZINCIR.filter(o => o.iz);
// Bu ay hangi eski karar geri dönüyor? En çok bir tane
export const zincirAdaylari = S => ZINCIR_OLAYLARI.filter(o => !S.gorulen[o.id] && S.iz[o.iz] !== undefined && S.ay - S.iz[o.iz] >= o.bekle[0] && S.ay - S.iz[o.iz] <= o.bekle[1]);
