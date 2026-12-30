// Partiler, hizipler, toplumsal kesimler ve bakanlıklar.
// konum: [ekonomi (-2 sol … +2 sağ), kültür (-2 laik/ilerici … +2 muhafazakâr)]

export const PARTILER = {
  CHP: { ad: 'Cumhuriyet Halk Partisi', kisa: 'CHP', lider: 'Bülent Ecevit', renk: '#C8372D', konum: [-1.2, -1.0], sandalye: 185, oy: 33.3 },
  HYP: { ad: 'Halkçı Yol Partisi', kisa: 'HYP', lider: 'Halkçı Yol genel başkanı', renk: '#E58A7B', konum: [-1.0, -0.9], sandalye: 0, oy: .01 },
  TBP: { ad: 'Türkiye Birlik Partisi', kisa: 'TBP', lider: 'Mustafa Timisi', renk: '#8E3B75', konum: [-1.3, -1.5], sandalye: 1, oy: 1.1 },
  CGP: { ad: 'Cumhuriyetçi Güven Partisi', kisa: 'CGP', lider: 'Turhan Feyzioğlu', renk: '#6F8F3A', konum: [0.6, -0.5], sandalye: 13, oy: 5.3 },
  BGS: { ad: 'Bağımsızlar', kisa: 'Bağımsız', lider: '', renk: '#8C97A6', konum: [0.3, 0], sandalye: 6, oy: 2.8 },
  DP: { ad: 'Demokratik Parti', kisa: 'DP', lider: 'Ferruh Bozbeyli', renk: '#D98A2B', konum: [1.2, 0.9], sandalye: 45, oy: 11.9 },
  YUP: { ad: 'Yeni Ufuk Partisi', kisa: 'YUP', lider: 'Yeni Ufuk genel başkanı', renk: '#C9A227', konum: [0.9, 0.7], sandalye: 0, oy: .01 },
  AP: { ad: 'Adalet Partisi', kisa: 'AP', lider: 'Süleyman Demirel', renk: '#2F6DB5', konum: [1.0, 0.6], sandalye: 149, oy: 29.8 },
  MSP: { ad: 'Millî Selâmet Partisi', kisa: 'MSP', lider: 'Necmettin Erbakan', renk: '#16838A', konum: [0.2, 1.8], sandalye: 48, oy: 11.8 },
  MHP: { ad: 'Milliyetçi Hareket Partisi', kisa: 'MHP', lider: 'Alparslan Türkeş', renk: '#5A4632', konum: [0.4, 1.3], sandalye: 3, oy: 3.4 },
};
export const SIRA = Object.keys(PARTILER);
// Kopan grupların kurduğu kurgusal partiler; oyun başında yokturlar
export const KURULACAK = ['HYP', 'YUP'];

export const HIZIPLER = {
  CHP: [
    { id: 'merkez', ad: 'Genel Merkezciler', sandalye: 90, konum: [-1.1, -0.9], aciklama: 'Genel başkanın çevresi. "Ortanın solu" çizgisini iktidara taşımak ister.', bag: { grup: ['turkis'], kesim: ['koylu'] } },
    { id: 'kanatA', ad: 'Sol Kanat', sandalye: 45, konum: [-2.0, -1.6], aciklama: 'Sendikalara ve gençliğe yakın. Köklü reform bekler, sağ ortaklardan hoşlanmaz.', bag: { grup: ['disk', 'ogrenci'], kesim: ['isci', 'genc'] } },
    { id: 'kanatB', ad: 'Ilımlılar', sandalye: 50, konum: [-0.3, -0.9], aciklama: 'Devlet geleneğine bağlı eski kuşak. Aceleye ve sokağa mesafelidir.', bag: { grup: ['turkis', 'tobder'], kesim: ['memur'] } },
  ],
  AP: [
    { id: 'merkez', ad: 'Genel Merkezciler', sandalye: 85, konum: [1.0, 0.5], aciklama: 'Genel başkana bağlı ana gövde. Kalkınma, baraj ve yol siyaseti güder.', bag: { grup: ['ziraat'], kesim: ['koylu'] } },
    { id: 'kanatA', ad: 'Sanayici Kanat', sandalye: 34, konum: [1.9, -0.2], aciklama: 'Büyük şehir sanayicisine yakın. İstikrar, ihracat ve Avrupa ister.', bag: { grup: ['tusiad'], kesim: ['tuccar'] } },
    { id: 'kanatB', ad: 'Muhafazakâr Kanat', sandalye: 30, konum: [0.8, 1.7], aciklama: 'Anadolu teşkilatının sesi. DP\'ye giden arkadaşlarının dönmesini bekler.', bag: { grup: ['esnafk', 'ziraat'], kesim: ['esnaf'] } },
  ],
  MSP: [
    { id: 'merkez', ad: 'Genel Merkezciler', sandalye: 28, konum: [0.1, 1.7], aciklama: 'Genel başkanın "ağır sanayi" ve "önce ahlâk ve maneviyat" çizgisi.', bag: { grup: ['esnafk'], kesim: ['esnaf'] } },
    { id: 'kanatA', ad: 'Gelenekçi Kanat', sandalye: 12, konum: [0.5, 2.0], aciklama: 'Maneviyat meselelerinde tavizsizdir. CHP ile ortaklığa kuşkuyla bakar.', bag: { grup: ['ziraat'], kesim: ['koylu', 'genc'] } },
    { id: 'kanatB', ad: 'Anadolu Sermayesi', sandalye: 8, konum: [1.1, 1.2], aciklama: 'Taşra esnafı ve küçük sanayici. Kredi, teşvik ve yatırım bekler.', bag: { grup: ['esnafk', 'tusiad'], kesim: ['tuccar', 'isci'] } },
  ],
};

// Oynanmayan partilerin blokları
export const AI_BLOKLARI = {
  DP: [
    { id: 'bozbeyli', ad: 'Genel Başkan çevresi', sandalye: 25, konum: [1.1, 0.8] },
    { id: 'apyakin', ad: 'AP\'ye dönüş isteyenler', sandalye: 20, konum: [1.2, 1.0] },
  ],
};

export const OYNANIR = {
  CHP: {
    zorluk: 'Dengeli', amac: 'Birinci partisiniz ama tek başınıza çoğunluğunuz yok.',
    tanitim: 'Sandıktan 185 vekille birinci çıktınız. Halk değişim istiyor, Meclis aritmetiği ise sizi hiç anlaşamadığınız ortaklara mecbur ediyor. Partinizin sol kanadı reform, ılımlıları sükûnet bekliyor.',
    program: ['af', 'toprak', 'grev', 'trt', 'vergi', 'kidem'],
  },
  AP: {
    zorluk: 'Zor başlangıç', amac: 'Sekiz yıllık iktidardan sonra ikinci partisiniz.',
    tanitim: '149 vekille ikinci sıraya gerilediniz. Oylarınızın bir kısmı DP\'ye, bir kısmı MSP\'ye gitti. Sağı yeniden tek çatı altında toplayabilir ya da muhalefette bekleyip rakiplerinizin yıpranmasını seyredebilirsiniz.',
    program: ['ihracat', 'yabanci', 'polis', 'kidem', 'taban', 'enerji'],
  },
  MSP: {
    zorluk: 'Kilit parti', amac: '48 vekille kimin hükümet kuracağına siz karar verirsiniz.',
    tanitim: 'İlk seçiminizde 48 vekil çıkardınız. Ne CHP ne AP sizsiz kolay kolay hükümet kurabilir. Başbakanlığı büyük ortağa bırakıp programınızı protokole yazdırmak en gerçekçi yolunuz.',
    program: ['agirsanayi', 'imamhatip', 'ahlak', 'desiyab', 'af', 'kucuksanayi'],
  },
};

export const KESIMLER = {
  isci: { ad: 'İşçiler', pay: 20 },
  koylu: { ad: 'Köylüler', pay: 40 },
  esnaf: { ad: 'Esnaf ve zanaatkâr', pay: 14 },
  memur: { ad: 'Memurlar ve aydınlar', pay: 11 },
  tuccar: { ad: 'Tüccar ve sanayici', pay: 4 },
  genc: { ad: 'Gençler', pay: 11 },
};
// Kesimlerin partilere göreli yakınlığı (1973 sonuçlarına ölçeklenir)
export const YAKINLIK = {
  isci: { CHP: 1.6, AP: .85, MSP: .7, DP: .5, CGP: .5, MHP: .6, TBP: 1.8, BGS: 1 },
  koylu: { CHP: .8, AP: 1.15, MSP: 1.1, DP: 1.35, CGP: 1.1, MHP: 1.1, TBP: .9, BGS: 1.4 },
  esnaf: { CHP: .7, AP: 1.15, MSP: 1.6, DP: 1.1, CGP: .7, MHP: 1.1, TBP: .5, BGS: .6 },
  memur: { CHP: 1.4, AP: .8, MSP: .5, DP: .5, CGP: 2, MHP: .8, TBP: .8, BGS: .6 },
  tuccar: { CHP: .4, AP: 1.7, MSP: .9, DP: 1.3, CGP: 1.2, MHP: .5, TBP: .1, BGS: .6 },
  genc: { CHP: 1.4, AP: .7, MSP: .8, DP: .6, CGP: .6, MHP: 1.9, TBP: 1.6, BGS: .6 },
};
for (const k in YAKINLIK) { YAKINLIK[k].HYP = 1; YAKINLIK[k].YUP = 1; }

// Baskı grupları. konum partilerle aynı ölçekte; kesim: grubun sözcülük ettiği halk kesimi
export const GRUPLAR = {
  turkis: { ad: 'Türk-İş', kesim: 'isci', konum: [-.4, .1], aciklama: 'En büyük işçi konfederasyonu. Partiler üstü durur, ücrete ve kıdeme bakar.' },
  disk: { ad: 'DİSK', kesim: 'isci', konum: [-1.8, -1.4], aciklama: 'Solun işçi konfederasyonu. Grev hakkı ve sosyal devlet ister.' },
  tusiad: { ad: 'TÜSİAD', kesim: 'tuccar', konum: [1.6, -.5], aciklama: 'Büyük sanayici ve iş adamları. İstikrar, döviz ve Avrupa ister.' },
  esnafk: { ad: 'Esnaf birlikleri', kesim: 'esnaf', konum: [.6, 1.0], aciklama: 'Odalar ve kefalet kooperatifleri. Kredi ve ucuz mal arar.' },
  ziraat: { ad: 'Ziraat Odaları', kesim: 'koylu', konum: [.5, .8], aciklama: 'Çiftçinin sözcüsü. Taban fiyatı, gübre ve mazot konuşur.' },
  tobder: { ad: 'TÖB-DER ve memur dernekleri', kesim: 'memur', konum: [-1.0, -1.1], aciklama: 'Öğretmenler ve memurlar. Özlük hakkı ve güvence ister.' },
  ogrenci: { ad: 'Gençlik dernekleri', kesim: 'genc', konum: [-.8, -.6], aciklama: 'Üniversite ve mahalle dernekleri. Yurt, burs ve söz hakkı peşinde.' },
};

export const BAKANLIKLAR = [
  ['icisleri', 'İçişleri'], ['disisleri', 'Dışişleri'], ['maliye', 'Maliye'], ['savunma', 'Millî Savunma'],
  ['egitim', 'Millî Eğitim'], ['adalet', 'Adalet'], ['sanayi', 'Sanayi ve Teknoloji'], ['ticaret', 'Ticaret'],
  ['tarim', 'Gıda, Tarım'], ['calisma', 'Çalışma'], ['enerji', 'Enerji'], ['bayindirlik', 'Bayındırlık'],
  ['koy', 'Köyişleri'], ['ulastirma', 'Ulaştırma'], ['saglik', 'Sağlık'], ['kultur', 'Kültür'],
].map(([id, ad]) => ({ id, ad }));

// Partilerin özellikle istediği bakanlıklar
export const ISTEK = {
  CHP: ['disisleri', 'maliye', 'calisma', 'egitim', 'koy'],
  AP: ['maliye', 'icisleri', 'bayindirlik', 'enerji', 'disisleri'],
  MSP: ['sanayi', 'icisleri', 'tarim', 'adalet'],
  DP: ['adalet', 'tarim', 'bayindirlik'],
  CGP: ['savunma', 'egitim', 'disisleri'],
  MHP: ['egitim', 'kultur'],
  TBP: ['kultur', 'saglik'],
  HYP: ['calisma', 'koy', 'kultur'],
  YUP: ['ticaret', 'bayindirlik', 'tarim'],
};

// Özel geçmişler: simetrik düzeltmeler
// Partiler arası ilişki (0-100), Ekim 1973 başlangıcı. Oyun boyunca değişir; dönemin siyasetinden yola çıkan oyun değerleridir.
export const ILISKILER = {
  'AP|CHP': 15, 'AP|DP': 20, 'AP|MSP': 42, 'AP|CGP': 54, 'AP|MHP': 60, 'AP|TBP': 28,
  'CHP|DP': 36, 'CHP|MSP': 52, 'CGP|CHP': 34, 'CHP|MHP': 10, 'CHP|TBP': 68,
  'DP|MSP': 56, 'CGP|DP': 48, 'DP|MHP': 46, 'DP|TBP': 30, 'CGP|MSP': 32, 'MHP|MSP': 50, 'MSP|TBP': 10,
  'CGP|MHP': 50, 'CGP|TBP': 32, 'MHP|TBP': 5,
  'CHP|HYP': 28, 'HYP|TBP': 55, 'AP|HYP': 40, 'CGP|HYP': 55, 'DP|HYP': 45, 'HYP|MSP': 42, 'HYP|MHP': 18, 'HYP|YUP': 48,
  'AP|YUP': 30, 'DP|YUP': 54, 'MSP|YUP': 46, 'CHP|YUP': 38, 'CGP|YUP': 55, 'MHP|YUP': 45, 'TBP|YUP': 30,
};

export const DANISMANLAR = {
  CHP: [
    { id: 'gunes', ad: 'Turan Güneş', gorev: 'Dış siyaset', simge: 'dunya', eylemler: [
      { muhalefet: 1, ad: 'Avrupa\'daki kardeş partilerle görüşsün', etki: { aet: 3, kay: 1 }, sonuc: 'Bonn ve Stockholm\'de kapılar açıldı. İmza yok, dostluk var.' },
      { muhalefet: 1, ad: 'Dış siyaset raporu yazsın', etki: { kay: -1, huk: -.3, oy: { memur: 1.4, genc: .6 } }, sonuc: 'Rapor basına dağıtıldı. Dışişleri koridorlarında elden ele dolaştı.' },
      { iktidar: 1, ad: 'Batı başkentlerini dolaşsın', etki: { abd: 6, aet: 6 }, sonuc: 'Heyet Washington ve Brüksel\'den ılık karşılıklarla döndü.' },
      { iktidar: 1, ad: 'Kıbrıs dosyasını hazırlasın', etki: { yun: -5, dem: 1, kay: 1 }, sonuc: 'Dosya hazır. Dışişleri artık masaya daha güçlü oturuyor.' }] },
    { id: 'baykal', ad: 'Deniz Baykal', gorev: 'Maliye', simge: 'para', eylemler: [
      { muhalefet: 1, ad: 'Bütçeyi satır satır incelesin', etki: { huk: -.4, oy: { memur: 1.2, esnaf: .6 } }, sonuc: 'Komisyonda sorduğu sorular ertesi gün gazetelerin ekonomi sayfasındaydı.' },
      { muhalefet: 1, ad: 'Alternatif vergi programı hazırlasın', etki: { kay: -1, oy: { isci: 1.3, memur: .8, tuccar: -.6 } }, sonuc: 'Broşür kısa, rakamlar uzun. Sendikalar ilgiyle okudu.' },
      { iktidar: 1, ad: 'Bütçe disiplini çalışsın', etki: { but: .8, enf: -.6, oy: { memur: -.8 } }, yon: [.4, 0], sonuc: 'Harcamalar gözden geçirildi, bazı kalemler kısıldı.' },
      { iktidar: 1, ad: 'Vergi kaçağının üstüne gitsin', etki: { but: .6, oy: { tuccar: -1.5, isci: .8 } }, yon: [-.7, 0], sonuc: 'Denetim ekipleri büyük şehirlere dağıldı.' }] },
    { id: 'eyuboglu', ad: 'Orhan Eyüboğlu', gorev: 'Parti örgütü', simge: 'el', eylemler: [
      { ad: 'Hizipleri barıştırsın', etki: { mer: 7 }, sonuc: 'Uzun gecelerin ardından grup toplantısı sakin geçti.' },
      { ad: 'Aidatları toplasın', etki: { kay: 2 }, sonuc: 'İl örgütlerinden gelen para kasaya girdi.' }] },
    { id: 'isik', ad: 'Hasan Esat Işık', gorev: 'Millî savunma', simge: 'kalkan', eylemler: [
      { muhalefet: 1, ad: 'Emekli komutanlarla görüşsün', etki: { ord: 3, kay: -1 }, sonuc: 'Eski silah arkadaşları partiyi dikkatle dinledi.' },
      { iktidar: 1, ad: 'Komutanlarla temas kursun', etki: { ord: 8, kay: -1 }, sonuc: 'Görüşmeler nezaket içinde geçti, kuşkular bir ölçüde dağıldı.' }] },
    { id: 'topuz', ad: 'Ali Topuz', gorev: 'İstanbul örgütü', simge: 'fabrika', eylemler: [
      { ad: 'Gecekondularda çalışsın', etki: { oy: { isci: 1.6, genc: .8 }, kay: -1 }, sonuc: 'Mahalle toplantıları doldu taştı.' }] },
  ],
  AP: [
    { id: 'caglayangil', ad: 'İhsan Sabri Çağlayangil', gorev: 'Dış siyaset', simge: 'dunya', eylemler: [
      { muhalefet: 1, ad: 'Büyükelçilerle yemek yesin', etki: { abd: 3, kay: 1 }, sonuc: 'Davetli listesi kabarıktı. Söz verilmedi, not alındı.' },
      { muhalefet: 1, ad: 'Hükûmetin dış siyasetini eleştirsin', etki: { huk: -.4, oy: { memur: 1, tuccar: .7 } }, sonuc: 'Eski Dışişleri Bakanı kürsüde konuşunca salon sustu.' },
      { iktidar: 1, ad: 'Washington\'la konuşsun', etki: { abd: 9, ssc: -2 }, sonuc: 'Eski dostluklar tazelendi, kapılar aralandı.' },
      { iktidar: 1, ad: 'Moskova\'yla ticareti açsın', etki: { ssc: 8, dov: 60 }, sonuc: 'Sanayi tesisleri için yeni bir kredi görüşmesi başladı.' }] },
    { id: 'ergenekon', ad: 'Yılmaz Ergenekon', gorev: 'Maliye', simge: 'para', eylemler: [
      { muhalefet: 1, ad: 'Ekonomi raporu yazsın', etki: { kay: -1, huk: -.3, oy: { tuccar: 1.6, esnaf: .7 } }, sonuc: 'Rapor sanayi odalarında çoğaltılıp dağıtıldı.' },
      { muhalefet: 1, ad: 'İş çevrelerinden destek arasın', etki: { kay: 2, oy: { isci: -.5 } }, sonuc: 'Sanayi odasındaki yemekten hem fikir hem bağış çıktı.' },
      { iktidar: 1, ad: 'Piyasaları yatıştırsın', etki: { enf: -.8, oy: { tuccar: 1.2 } }, sonuc: 'İş çevreleri bir nebze rahatladı.' },
      { iktidar: 1, ad: 'Dış kredi arasın', etki: { dov: 180, but: -.3 }, sonuc: 'Kısa vadeli bir kredi bulundu. Vadesi de çabuk gelecek.' }] },
    { id: 'bilgic', ad: 'Sadettin Bilgiç', gorev: 'Anadolu teşkilatı', simge: 'el', eylemler: [
      { ad: 'DP\'li eski dostlarla görüşsün', etki: { il: { DP: 8 }, oy: { koylu: .8 } }, sonuc: 'Eski yol arkadaşları aynı sofraya oturdu.' },
      { ad: 'Teşkilatı toparlasın', etki: { mer: 7 }, sonuc: 'İl başkanları genel merkeze bağlılık bildirdi.' }] },
    { id: 'mentese', ad: 'Nahit Menteşe', gorev: 'Grup yönetimi', simge: 'kursu', eylemler: [
      { ad: 'Kulisi canlı tutsun', etki: { kay: 2, il: { CGP: 4, MHP: 3 } }, sonuc: 'Meclis kulisinde pazarlıklar hız kazandı.' }] },
    { id: 'sukan', ad: 'Teşkilat müfettişleri', gorev: 'Saha', simge: 'bugday', eylemler: [
      { ad: 'Köyleri gezsinler', etki: { oy: { koylu: 1.2 }, kay: -1 }, sonuc: 'Köy kahvelerinde eski seçmen yeniden kazanılıyor.' }] },
  ],
  MSP: [
    { id: 'asilturk', ad: 'Oğuzhan Asiltürk', gorev: 'İçişleri', simge: 'kalkan', eylemler: [
      { muhalefet: 1, ad: 'Asayiş raporu hazırlasın', etki: { huk: -.4, oy: { esnaf: 1.2, koylu: .5 } }, sonuc: 'İl il olay dökümü Meclise sunuldu.' },
      { iktidar: 1, ad: 'Asayişe eğilsin', etki: { ger: -5, dem: -1 }, sonuc: 'Valilere gönderilen talimatlar bir süreliğine etkisini gösterdi.' }] },
    { id: 'kozal', ad: 'Korkut Özal', gorev: 'Tarım', simge: 'bugday', eylemler: [
      { ad: 'Çiftçiyle buluşsun', etki: { oy: { koylu: 1.4 }, kay: -1 }, sonuc: 'Orta Anadolu\'da toplantılar ilgi gördü.' },
      { iktidar: 1, ad: 'Petrol için Arap ülkelerine gitsin', etki: { dov: 150, abd: -2 }, sonuc: 'Ödemede kolaylık sözü alındı.' }] },
    { id: 'emre', ad: 'Süleyman Arif Emre', gorev: 'Parti kurmayı', simge: 'el', eylemler: [
      { ad: 'Grubu bir arada tutsun', etki: { mer: 8 }, sonuc: 'Kapalı grup toplantısından birlik kararı çıktı.' },
      { ad: 'Büyük partileri yoklasın', etki: { il: { CHP: 5, AP: 5 } }, sonuc: 'İki taraf da kapıyı açık bıraktı.' }] },
    { id: 'kazan', ad: 'Şevket Kazan', gorev: 'Adalet', simge: 'terazi', eylemler: [
      { ad: 'Tasarıları hazırlasın', etki: { kay: 2 }, sonuc: 'Gerekçeler yazıldı, grup hazırlıklı.' }] },
    { id: 'adak', ad: 'Fehim Adak', gorev: 'Ticaret', simge: 'fabrika', eylemler: [
      { ad: 'Taşra sanayicisini toplasın', etki: { oy: { esnaf: 1.5, tuccar: .8 }, kay: -1 }, sonuc: 'Kayseri\'den Konya\'ya temel atma sözleri verildi.' }] },
  ],
};
