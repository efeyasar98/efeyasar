export const PORTFOLIO_PDF_URL = '/assets/aistudio/Mimari_Portfolyo__2__e4a13bf9.pdf';
export const PORTFOLIO_DOWNLOAD_NAME = 'Efe_Yasar_Mimari_Portfolyo.pdf';

export interface PortfolioContact {
  name: string;
  role: string;
  location: string;
  phoneDisplay: string;
  phoneHref: string;
  email: string;
}

export const PORTFOLIO_CONTACT: PortfolioContact = {
  name: 'Efe Yaşar',
  role: 'Mimar',
  location: 'İstanbul',
  phoneDisplay: '0544 130 17 88',
  phoneHref: 'tel:+905441301788',
  email: 'efeyasar98@gmail.com',
};

export interface PortfolioPageInfo {
  pageNumber: number;
  code: string;
  shortLabel: string;
  title: string;
  subtitle: string;
  meta: string;
  sectionId?: string;
}

export const PORTFOLIO_PAGES: PortfolioPageInfo[] = [
  {
    pageNumber: 1,
    code: '01',
    shortLabel: 'Kapak',
    title: 'Mimari Portfolyo',
    subtitle: 'Avan ve Uygulama Projeleri · Uygulama Detayları · 3D Görselleştirme',
    meta: 'Efe Yaşar · Mimar',
  },
  {
    pageNumber: 2,
    code: '02',
    shortLabel: 'Genel Bakış',
    title: '00. Genel Bakış',
    subtitle: 'Dört proje, tamamı onaylı uygulama projesi aşamasında — Bahçelievler Belediyesi',
    meta: 'Proje Özeti',
    sectionId: 'genel-bakis',
  },
  {
    pageNumber: 3,
    code: '03',
    shortLabel: 'Dağlar Plan',
    title: '01. Dağlar Sokak — Normal Kat Planı',
    subtitle: '2 Bodrum + Zemin + 5 Normal Kat · Her katta iki daire, ortada merdiven ve asansör çekirdeği',
    meta: 'Konut · Yapı sınıfı 3-C · Ölçek 1/50',
    sectionId: 'projeler',
  },
  {
    pageNumber: 4,
    code: '04',
    shortLabel: 'Dağlar Kesit',
    title: '01. Dağlar Sokak — Cephe ve Kesit',
    subtitle: 'Ön görünüş ve B-B kesiti',
    meta: 'Konut · Ölçek 1/50',
  },
  {
    pageNumber: 5,
    code: '05',
    shortLabel: 'Gülnihal',
    title: '02. Gülnihal Sokak',
    subtitle: 'Zemin kat planı, parsel yerleşimi ve ön görünüş',
    meta: '1 Bodrum + Zemin + 6 Normal · 1.049,00 m² · Ölçek 1/50',
  },
  {
    pageNumber: 6,
    code: '06',
    shortLabel: 'Fatih Cad.',
    title: '03. Fatih Caddesi',
    subtitle: 'Zemin kat dükkân planı ve sistem kesiti',
    meta: '1 Bodrum + Zemin + 4 Normal · 799,00 m² · Ölçek 1/50',
  },
  {
    pageNumber: 7,
    code: '07',
    shortLabel: 'Toptaşı',
    title: '04. Toptaşı Sokak',
    subtitle: 'A-A kesiti ve çizimlerden üretilen izometrik kütle çalışması',
    meta: '2 Bodrum + Zemin + 5 Normal · 1.202,00 m² · Ölçek 1/50',
  },
  {
    pageNumber: 8,
    code: '08',
    shortLabel: '3D Görsel',
    title: '05. 3D Görselleştirme',
    subtitle: 'Konut projeleri için dış cephe, iç mekân ve kütle çalışmaları',
    meta: 'Görselleştirme',
  },
  {
    pageNumber: 9,
    code: '09',
    shortLabel: 'Detaylar',
    title: '06. Uygulama Detayları',
    subtitle: 'Tipik çatı sistem detayları, saçak, mahya ve doğrama detayları',
    meta: 'Ölçek 1/10 – 1/20',
    sectionId: 'detaylar',
  },
  {
    pageNumber: 10,
    code: '10',
    shortLabel: 'Şantiye',
    title: '07. Şantiye Koordinasyonu ve Yetkinlikler',
    subtitle: 'Uygulama projesinden sahaya detay, malzeme, disiplinler arası uyum ve kontrol',
    meta: 'Yetkinlikler & Yazılımlar',
  },
];

export interface ProjectSummary {
  index: string;
  name: string;
  location: string;
  floors: string;
  area: string;
  usage: string;
  targetPage: number;
}

export const PROJECT_SUMMARIES: ProjectSummary[] = [
  {
    index: '01',
    name: 'Dağlar Sokak',
    location: 'Hürriyet Mah. · Parsel 4043',
    floors: '2 Bodrum + Zemin + 5 Normal',
    area: '963,50 m²',
    usage: 'Konut',
    targetPage: 3,
  },
  {
    index: '02',
    name: 'Gülnihal Sokak',
    location: 'Hürriyet Mah. · Ada 330, Parsel 9',
    floors: '1 Bodrum + Zemin + 6 Normal',
    area: '1.049,00 m²',
    usage: 'Konut',
    targetPage: 5,
  },
  {
    index: '03',
    name: 'Fatih Caddesi',
    location: 'Fevzi Çakmak Mah. · Parsel 6698',
    floors: '1 Bodrum + Zemin + 4 Normal',
    area: '799,00 m²',
    usage: 'Ticaret + Konut',
    targetPage: 6,
  },
  {
    index: '04',
    name: 'Toptaşı Sokak',
    location: 'Çobançeşme Mah. · Parsel 9048',
    floors: '2 Bodrum + Zemin + 5 Normal',
    area: '1.202,00 m²',
    usage: 'Konut',
    targetPage: 7,
  },
];

export const SOFTWARE_SKILLS = [
  'AutoCad',
  'SketchUp',
  'Revit',
  '3ds Max',
  'Adobe Photoshop',
  'MS Office',
];

export const TECHNICAL_SKILLS = [
  'Uygulama Projesi Çizimi',
  'Shop Drawing Detay Çizimi',
  '3D Görselleştirme',
  'Metraj - Hakediş',
];
