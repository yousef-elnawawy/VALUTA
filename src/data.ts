import { Currency, NewsItem } from './types';

export const SUPPORTED_CURRENCIES: Currency[] = [
  { code: 'USD', nameAr: 'دولار أمريكي', nameEn: 'US Dollar', flag: '🇺🇸', symbol: '$' },
  { code: 'EUR', nameAr: 'يورو', nameEn: 'Euro', flag: '🇪🇺', symbol: '€' },
  { code: 'GBP', nameAr: 'جنيه إسترليني', nameEn: 'British Pound', flag: '🇬🇧', symbol: '£' },
  { code: 'JPY', nameAr: 'ين ياباني', nameEn: 'Japanese Yen', flag: '🇯🇵', symbol: '¥' },
  { code: 'EGP', nameAr: 'جنيه مصري', nameEn: 'Egyptian Pound', flag: '🇪🇬', symbol: 'ج.م' },
  { code: 'SAR', nameAr: 'ريال سعودي', nameEn: 'Saudi Riyal', flag: '🇸🇦', symbol: 'ر.س' },
  { code: 'AED', nameAr: 'درهم إماراتي', nameEn: 'UAE Dirham', flag: '🇦🇪', symbol: 'د.إ' },
  { code: 'AUD', nameAr: 'دولار أسترالي', nameEn: 'Australian Dollar', flag: '🇦🇺', symbol: 'A$' },
  { code: 'CAD', nameAr: 'دولار كندي', nameEn: 'Canadian Dollar', flag: '🇨🇦', symbol: 'C$' },
  { code: 'CHF', nameAr: 'فرنك سويسري', nameEn: 'Swiss Franc', flag: '🇨🇭', symbol: 'CHF' },
];

export const STATIC_FALLBACK_RATES: { [base: string]: { [target: string]: number } } = {
  USD: { USD: 1.0, EUR: 0.9205, GBP: 0.7912, JPY: 149.8204, EGP: 48.50, SAR: 3.75, AED: 3.673, AUD: 1.5312, CAD: 1.362, CHF: 0.8845 },
  EUR: { USD: 1.0864, EUR: 1.0, GBP: 0.8595, JPY: 162.75, EGP: 52.69, SAR: 4.07, AED: 3.99, AUD: 1.663, CAD: 1.48, CHF: 0.9609 },
  GBP: { USD: 1.2640, EUR: 1.1635, GBP: 1.0, JPY: 189.35, EGP: 61.30, SAR: 4.74, AED: 4.64, AUD: 1.935, CAD: 1.722, CHF: 1.118 },
  EGP: { USD: 0.0206, EUR: 0.0190, GBP: 0.0163, JPY: 3.089, EGP: 1.0, SAR: 0.077, AED: 0.076, AUD: 0.0315, CAD: 0.028, CHF: 0.0182 },
};

export const NEWS_ITEMS: NewsItem[] = [
  {
    id: 'news-1',
    titleAr: 'توقعات بتثبيت أسعار الفائدة من البنك المركزي الأوروبي في الاجتماع القادم وسط استقرار التضخم.',
    titleEn: 'ECB expected to hold interest rates steady in upcoming meeting amid inflation stability.',
    sourceAr: 'البنك المركزي الأوروبي',
    sourceEn: 'ECB Daily',
    timeAr: 'منذ ١٠ دقائق',
    timeEn: '10m ago',
  },
  {
    id: 'news-2',
    titleAr: 'بيانات الوظائف الأمريكية القوية تدفع الدولار لتحقيق مكاسب طفيفة أمام سلة العملات الرئيسية.',
    titleEn: 'Strong US jobs data drives Dollar to post modest gains against major currency basket.',
    sourceAr: 'الاحتياطي الفيدرالي',
    sourceEn: 'Federal Reserve Info',
    timeAr: 'منذ ٤٥ دقيقة',
    timeEn: '45m ago',
  },
  {
    id: 'news-3',
    titleAr: 'تدخلات محتملة من بنك اليابان لدعم الين بعد تراجعه لأدنى مستويات له منذ ثلاثة أشهر.',
    titleEn: 'Potential interventions by Bank of Japan to support Yen after drop to three-month low.',
    sourceAr: 'بنك اليابان',
    sourceEn: 'Bank of Japan',
    timeAr: 'منذ ساعتين',
    timeEn: '2h ago',
  },
  {
    id: 'news-4',
    titleAr: 'الذهب يسجل مستويات قياسية جديدة مع زيادة الإقبال على الملاذات الآمنة وتراجع العوائد.',
    titleEn: 'Gold hits record highs amid increased demand for safe havens and falling yields.',
    sourceAr: 'أسواق المال العالمية',
    sourceEn: 'Global Gold Markets',
    timeAr: 'منذ ٤ ساعات',
    timeEn: '4h ago',
  }
];
