import type { CameraPresetId } from './SolarSystemEngine';

export type CelestialObjectId =
  | 'sun'
  | 'mercury'
  | 'venus'
  | 'earth'
  | 'moon'
  | 'mars'
  | 'asteroid-belt'
  | 'jupiter'
  | 'io'
  | 'europa'
  | 'ganymede'
  | 'saturn'
  | 'titan'
  | 'uranus'
  | 'neptune';

export interface CelestialStat {
  label: string;
  value: string;
}

export interface CelestialInfo {
  id: CelestialObjectId;
  name: string;
  category: string;
  accentColor: string;
  shortHint: string;
  summary: string;
  funFact: string;
  stats: CelestialStat[];
  focusPreset?: CameraPresetId;
}

export const CELESTIAL_DATA: Record<CelestialObjectId, CelestialInfo> = {
  sun: {
    id: 'sun',
    name: 'Güneş',
    category: 'G-Tipi Anakol Yıldızı',
    accentColor: '#f59e0b',
    shortHint: 'Güneş Sistemi kütlesinin %99,86’sını oluşturan merkez yıldızımız.',
    summary:
      'Çekirdeğindeki hidrojenin helyuma dönüşmesiyle (nükleer füzyon) her saniye muazzam miktarda ısı ve ışık üretir. Tüm gezegenler Güneş’in kütleçekimi sayesinde yörüngelerinde kalır.',
    funFact:
      'Güneş’in içine yaklaşık 1,3 milyon adet Dünya sığabilir; ışığının Dünya’ya ulaşması ise 8 dakika 20 saniye sürer.',
    stats: [
      { label: 'Çap', value: '1.392.700 km' },
      { label: 'Yüzey Sıcaklığı', value: '5.500 °C' },
      { label: 'Çekirdek Sıcaklığı', value: '15.000.000 °C' },
      { label: 'Yaş', value: '4,6 milyar yıl' },
    ],
    focusPreset: 'wide',
  },
  mercury: {
    id: 'mercury',
    name: 'Merkür',
    category: 'Karasal Gezegen',
    accentColor: '#a8a29e',
    shortHint: 'Güneş’e en yakın ve Güneş Sistemi’ndeki en küçük gezegen.',
    summary:
      'Çok ince bir ekzosfere sahip olduğu için ısıyı tutamaz; bu nedenle gündüz aşırı sıcak, gece ise dondurucu soğuktur. Yüzeyi meteorit çarpmalarıyla oluşan kraterlerle kaplıdır.',
    funFact:
      'Güneş etrafındaki turunu yalnızca 88 Dünya gününde tamamlayarak en hızlı dönen gezegen unvanını taşır.',
    stats: [
      { label: 'Çap', value: '4.879 km' },
      { label: 'Güneş’e Uzaklık', value: '57,9 milyon km' },
      { label: 'Yörünge Süresi', value: '88 Dünya günü' },
      { label: 'Sıcaklık', value: '-180 °C / +430 °C' },
    ],
    focusPreset: 'mercury',
  },
  venus: {
    id: 'venus',
    name: 'Venüs',
    category: 'Karasal Gezegen',
    accentColor: '#eab308',
    shortHint: 'Yoğun sera etkisi nedeniyle Güneş Sistemi’nin en sıcak gezegeni.',
    summary:
      'Büyüklük bakımından Dünya’nın ikizi sayılsa da kalın karbondioksit atmosferi ve sülfürik asit bulutları yüzünden yüzeyi kurşunu eritecek kadar sıcaktır.',
    funFact:
      'Çoğu gezegenin aksine kendi ekseni etrafında ters yönde (doğudan batıya) döner; Venüs’te bir gün bir yıldan daha uzundur.',
    stats: [
      { label: 'Çap', value: '12.104 km' },
      { label: 'Güneş’e Uzaklık', value: '108,2 milyon km' },
      { label: 'Yörünge Süresi', value: '225 Dünya günü' },
      { label: 'Ortalama Sıcaklık', value: '+465 °C' },
    ],
    focusPreset: 'venus',
  },
  earth: {
    id: 'earth',
    name: 'Dünya',
    category: 'Karasal Gezegen',
    accentColor: '#3b82f6',
    shortHint: 'Yüzeyinde sıvı su ve yaşam barındırdığı bilinen tek gezegen.',
    summary:
      'Azot ve oksijen ağırlıklı atmosferi, koruyucu manyetik alanı ve Güneş’e olan ideal mesafesi (yaşanabilir kuşak) sayesinde milyarlarca yıldır canlılığa ev sahipliği yapar.',
    funFact:
      '23,4°’lik eksen eğikliği yıl boyunca mevsimlerin oluşmasını sağlar; yüzeyinin yaklaşık %71’i okyanuslarla kaplıdır.',
    stats: [
      { label: 'Çap', value: '12.742 km' },
      { label: 'Güneş’e Uzaklık', value: '149,6 milyon km' },
      { label: 'Yörünge Süresi', value: '365,25 gün' },
      { label: 'Uydu Sayısı', value: '1 (Ay)' },
    ],
    focusPreset: 'earth',
  },
  moon: {
    id: 'moon',
    name: 'Ay',
    category: 'Doğal Uydu (Dünya)',
    accentColor: '#d4d4d8',
    shortHint: 'Dünya’nın tek doğal uydusu ve okyanus gelgitlerinin baş mimarı.',
    summary:
      'Dünya’ya kütleçekim kilidiyle bağlı olduğu için bize her zaman aynı yüzünü gösterir. Koyu renkli bölgeler (maria) eski lav ovaları, açık bölgeler ise kraterli yaylalardır.',
    funFact:
      'Ay her yıl Dünya’dan yaklaşık 3,8 santimetre uzaklaşmaktadır ve insanlığın ayak bastığı tek gök cismidir.',
    stats: [
      { label: 'Çap', value: '3.474 km' },
      { label: 'Dünya’ya Uzaklık', value: '384.400 km' },
      { label: 'Yörünge Süresi', value: '27,3 gün' },
      { label: 'Sıcaklık', value: '-173 °C / +127 °C' },
    ],
    focusPreset: 'earth',
  },
  mars: {
    id: 'mars',
    name: 'Mars',
    category: 'Karasal Gezegen',
    accentColor: '#ea580c',
    shortHint: 'Yüzeyindeki demir oksit nedeniyle Kızıl Gezegen olarak bilinir.',
    summary:
      'İnce karbondioksit atmosferi, kutup buzulları, dev toz fırtınaları ve kurumuş eski nehir yataklarıyla bilim insanlarının yaşam izi aradığı en önemli hedeftir.',
    funFact:
      'Güneş Sistemi’nin en yüksek yanardağı olan Olympus Mons (21,9 km — Everest’in yaklaşık 2,5 katı) Mars’tadır.',
    stats: [
      { label: 'Çap', value: '6.779 km' },
      { label: 'Güneş’e Uzaklık', value: '227,9 milyon km' },
      { label: 'Yörünge Süresi', value: '687 Dünya günü' },
      { label: 'Uydu Sayısı', value: '2 (Phobos, Deimos)' },
    ],
    focusPreset: 'mars',
  },
  'asteroid-belt': {
    id: 'asteroid-belt',
    name: 'Asteroit Kuşağı',
    category: 'Küçük Cisimler Bölgesi',
    accentColor: '#a1a1aa',
    shortHint: 'Mars ve Jüpiter arasında dönen milyonlarca kayalık ve metalik gök cismi.',
    summary:
      'Güneş Sistemi’nin ilk dönemlerinden kalma, Jüpiter’in güçlü kütleçekimi yüzünden tek bir gezegen hâlinde birleşememiş kaya ve metal parçalarından oluşur.',
    funFact:
      'Filmlerdekinin aksine asteroitler birbirine çok uzaktır; aralarından geçen uzay araçlarının çarpışma ihtimali neredeyse sıfırdır.',
    stats: [
      { label: 'Konum', value: 'Mars – Jüpiter arası' },
      { label: 'Güneş’e Uzaklık', value: '330 – 480 milyon km' },
      { label: 'En Büyük Cisim', value: 'Ceres (940 km)' },
      { label: 'Tahmini Sayı', value: '1 milyondan fazla (>1 km)' },
    ],
    focusPreset: 'wide',
  },
  jupiter: {
    id: 'jupiter',
    name: 'Jüpiter',
    category: 'Gaz Devi',
    accentColor: '#d97706',
    shortHint: 'Güneş Sistemi’nin en büyük ve en kütleli gezegeni.',
    summary:
      'Hidrojen ve helyumdan oluşan dev bir atmosfer tabakasına sahiptir. Hızlı dönüşü, yüzeyde paralel bulut kuşakları ve yüzyıllardır süren Büyük Kırmızı Leke fırtınasını oluşturur.',
    funFact:
      'Diğer tüm gezegenlerin toplam kütlesinin 2,5 katından daha ağırdır ve kendi ekseni etrafında sadece 9 saat 55 dakikada döner.',
    stats: [
      { label: 'Çap', value: '139.820 km' },
      { label: 'Güneş’e Uzaklık', value: '778,5 milyon km' },
      { label: 'Yörünge Süresi', value: '11,86 Dünya yılı' },
      { label: 'Uydu Sayısı', value: '95 (bilinen)' },
    ],
    focusPreset: 'jupiter',
  },
  io: {
    id: 'io',
    name: 'İo',
    category: 'Galilei Uydusu (Jüpiter)',
    accentColor: '#facc15',
    shortHint: 'Güneş Sistemi’ndeki en yüksek volkanik aktiviteye sahip gök cismi.',
    summary:
      'Jüpiter’in güçlü kütleçekiminin oluşturduğu gelgit sürtünmesi iç yapısını sürekli ısıtır; bu sayede yüzeyinde 400’den fazla aktif kükürt yanardağı püskürür.',
    funFact:
      'İo’daki bazı volkanik patlamalar uzaya 400 kilometre yüksekliğe kadar kükürt dumanı fırlatabilir.',
    stats: [
      { label: 'Çap', value: '3.643 km' },
      { label: 'Jüpiter’e Uzaklık', value: '421.700 km' },
      { label: 'Yörünge Süresi', value: '1,77 gün' },
      { label: 'Özellik', value: '400+ aktif yanardağ' },
    ],
    focusPreset: 'jupiter',
  },
  europa: {
    id: 'europa',
    name: 'Europa',
    category: 'Galilei Uydusu (Jüpiter)',
    accentColor: '#cbd5e1',
    shortHint: 'Kalın buz kabuğunun altında dev bir sıvı okyanus barındıran uydu.',
    summary:
      'Pürüzsüz ve çatlaklarla kaplı buz yüzeyinin kilometrelerce altında, Dünya’daki tüm okyanusların toplamından daha fazla sıvı su olduğu düşünülmektedir.',
    funFact:
      'Buz altı okyanusu nedeniyle bilim insanları Europa’yı Dünya dışı yaşam olasılığı en yüksek yerlerden biri olarak görür.',
    stats: [
      { label: 'Çap', value: '3.122 km' },
      { label: 'Jüpiter’e Uzaklık', value: '671.000 km' },
      { label: 'Yörünge Süresi', value: '3,55 gün' },
      { label: 'Yüzey', value: 'Su buzu kabuğu' },
    ],
    focusPreset: 'jupiter',
  },
  ganymede: {
    id: 'ganymede',
    name: 'Ganymede',
    category: 'Galilei Uydusu (Jüpiter)',
    accentColor: '#94a3b8',
    shortHint: 'Güneş Sistemi’nin en büyük uydusu — Merkür gezegeninden bile büyük.',
    summary:
      'Kayaç ve buz karışımından oluşan bu dev uydu, Güneş Sistemi’nde kendine ait bir manyetik alana sahip olduğu bilinen tek doğal uydudur.',
    funFact:
      'Eğer Jüpiter yerine doğrudan Güneş’in etrafında dönseydi, büyüklüğü sayesinde rahatlıkla bir gezegen olarak sınıflandırılırdı.',
    stats: [
      { label: 'Çap', value: '5.268 km' },
      { label: 'Jüpiter’e Uzaklık', value: '1.070.400 km' },
      { label: 'Yörünge Süresi', value: '7,15 gün' },
      { label: 'Özellik', value: 'Kendi manyetik alanı var' },
    ],
    focusPreset: 'jupiter',
  },
  saturn: {
    id: 'saturn',
    name: 'Satürn',
    category: 'Gaz Devi',
    accentColor: '#eab308',
    shortHint: 'Buz ve kaya parçacıklarından oluşan görkemli halka sistemiyle tanınır.',
    summary:
      'Büyük ölçüde hidrojen ve helyumdan oluşan ikinci en büyük gezegendir. 280.000 km genişliğe yayılan halkaları yalnızca birkaç on metre kalınlığındadır.',
    funFact:
      'Ortalama yoğunluğu sudan daha düşüktür (0,69 g/cm³); yeterince büyük bir okyanus olsaydı Satürn suyun üzerinde yüzebilirdi.',
    stats: [
      { label: 'Çap', value: '116.460 km' },
      { label: 'Güneş’e Uzaklık', value: '1,43 milyar km' },
      { label: 'Yörünge Süresi', value: '29,45 Dünya yılı' },
      { label: 'Uydu Sayısı', value: '146 (bilinen)' },
    ],
    focusPreset: 'saturn',
  },
  titan: {
    id: 'titan',
    name: 'Titan',
    category: 'Doğal Uydu (Satürn)',
    accentColor: '#f59e0b',
    shortHint: 'Kalın atmosfere ve yüzeyinde sıvı metan göllerine sahip tek uydu.',
    summary:
      'Turuncu puslu azot atmosferi, bulutları, yağmurları ve nehirleriyle Dünya’ya benzer bir döngüye sahiptir; ancak su yerine dondurucu soğukta sıvı metan ve etan akar.',
    funFact:
      '2005 yılında Huygens sondası Titan’ın yüzeyine inerek dış Güneş Sistemi’ndeki bir uydudan ilk fotoğrafları gönderdi.',
    stats: [
      { label: 'Çap', value: '5.150 km' },
      { label: 'Satürn’e Uzaklık', value: '1.221.870 km' },
      { label: 'Yörünge Süresi', value: '15,95 gün' },
      { label: 'Yüzey Sıcaklığı', value: '-179 °C' },
    ],
    focusPreset: 'saturn',
  },
  uranus: {
    id: 'uranus',
    name: 'Uranüs',
    category: 'Buz Devi',
    accentColor: '#38bdf8',
    shortHint: '97,8°’lik eksen eğikliğiyle yörüngesinde neredeyse yan yatmış hâlde döner.',
    summary:
      'Atmosferindeki metan gazı kırmızı ışığı soğurduğu için soluk camgöbeği-mavi renkte görünür. Su, amonyak ve metan buzlarından oluşan yoğun bir mantoya sahiptir.',
    funFact:
      'Aşırı eğik ekseni nedeniyle Uranüs’ün her bir kutbu 42 yıl boyunca kesintisiz gündüz, ardından 42 yıl boyunca kesintisiz gece yaşar.',
    stats: [
      { label: 'Çap', value: '50.724 km' },
      { label: 'Güneş’e Uzaklık', value: '2,87 milyar km' },
      { label: 'Yörünge Süresi', value: '84 Dünya yılı' },
      { label: 'Ortalama Sıcaklık', value: '-195 °C' },
    ],
    focusPreset: 'uranus',
  },
  neptune: {
    id: 'neptune',
    name: 'Neptün',
    category: 'Buz Devi',
    accentColor: '#3b82f6',
    shortHint: 'Güneş’e en uzak gezegen ve saatte 2.100 km’ye ulaşan fırtınaların dünyası.',
    summary:
      'Teleskopla görülmeden önce matematiksel hesaplamalarla varlığı öngörülen ilk gezegendir. Derin kobalt mavisi atmosferinde Güneş Sistemi’nin en şiddetli rüzgârları eser.',
    funFact:
      '1846 yılında keşfedilmesinden bu yana Güneş etrafındaki ilk tam turunu ancak 2011 yılında tamamlayabilmiştir.',
    stats: [
      { label: 'Çap', value: '49.244 km' },
      { label: 'Güneş’e Uzaklık', value: '4,50 milyar km' },
      { label: 'Yörünge Süresi', value: '164,8 Dünya yılı' },
      { label: 'Ortalama Sıcaklık', value: '-200 °C' },
    ],
    focusPreset: 'neptune',
  },
};
