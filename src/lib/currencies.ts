import type { Lang } from './types';

export type Currency = { code: string; ar: string; en: string; symbolAr: string };

export const CURRENCIES: Currency[] = [
  { code: 'SAR', ar: 'ريال سعودي', en: 'Saudi Riyal', symbolAr: 'ر.س' },
  { code: 'AED', ar: 'درهم إماراتي', en: 'UAE Dirham', symbolAr: 'د.إ' },
  { code: 'KWD', ar: 'دينار كويتي', en: 'Kuwaiti Dinar', symbolAr: 'د.ك' },
  { code: 'QAR', ar: 'ريال قطري', en: 'Qatari Riyal', symbolAr: 'ر.ق' },
  { code: 'BHD', ar: 'دينار بحريني', en: 'Bahraini Dinar', symbolAr: 'د.ب' },
  { code: 'OMR', ar: 'ريال عماني', en: 'Omani Rial', symbolAr: 'ر.ع' },
  { code: 'JOD', ar: 'دينار أردني', en: 'Jordanian Dinar', symbolAr: 'د.أ' },
  { code: 'ILS', ar: 'شيكل', en: 'Israeli Shekel', symbolAr: '₪' },
  { code: 'EGP', ar: 'جنيه مصري', en: 'Egyptian Pound', symbolAr: 'ج.م' },
  { code: 'IQD', ar: 'دينار عراقي', en: 'Iraqi Dinar', symbolAr: 'د.ع' },
  { code: 'SYP', ar: 'ليرة سورية', en: 'Syrian Pound', symbolAr: 'ل.س' },
  { code: 'LBP', ar: 'ليرة لبنانية', en: 'Lebanese Pound', symbolAr: 'ل.ل' },
  { code: 'YER', ar: 'ريال يمني', en: 'Yemeni Rial', symbolAr: 'ر.ي' },
  { code: 'LYD', ar: 'دينار ليبي', en: 'Libyan Dinar', symbolAr: 'د.ل' },
  { code: 'TND', ar: 'دينار تونسي', en: 'Tunisian Dinar', symbolAr: 'د.ت' },
  { code: 'DZD', ar: 'دينار جزائري', en: 'Algerian Dinar', symbolAr: 'د.ج' },
  { code: 'MAD', ar: 'درهم مغربي', en: 'Moroccan Dirham', symbolAr: 'د.م' },
  { code: 'SDG', ar: 'جنيه سوداني', en: 'Sudanese Pound', symbolAr: 'ج.س' },
  { code: 'MRU', ar: 'أوقية موريتانية', en: 'Mauritanian Ouguiya', symbolAr: 'أ.م' },
  { code: 'SOS', ar: 'شلن صومالي', en: 'Somali Shilling', symbolAr: 'ش.ص' },
  { code: 'DJF', ar: 'فرنك جيبوتي', en: 'Djiboutian Franc', symbolAr: 'ف.ج' },
  { code: 'KMF', ar: 'فرنك قمري', en: 'Comorian Franc', symbolAr: 'ف.ق' },
  { code: 'USD', ar: 'دولار أمريكي', en: 'US Dollar', symbolAr: '$' },
  { code: 'EUR', ar: 'يورو', en: 'Euro', symbolAr: '€' },
  { code: 'GBP', ar: 'جنيه إسترليني', en: 'British Pound', symbolAr: '£' },
  { code: 'TRY', ar: 'ليرة تركية', en: 'Turkish Lira', symbolAr: '₺' },
  { code: 'CAD', ar: 'دولار كندي', en: 'Canadian Dollar', symbolAr: 'CA$' },
  { code: 'AUD', ar: 'دولار أسترالي', en: 'Australian Dollar', symbolAr: 'A$' },
  { code: 'CHF', ar: 'فرنك سويسري', en: 'Swiss Franc', symbolAr: 'CHF' },
  { code: 'SEK', ar: 'كرونة سويدية', en: 'Swedish Krona', symbolAr: 'kr' },
  { code: 'INR', ar: 'روبية هندية', en: 'Indian Rupee', symbolAr: '₹' },
  { code: 'PKR', ar: 'روبية باكستانية', en: 'Pakistani Rupee', symbolAr: '₨' },
  { code: 'MYR', ar: 'رينغيت ماليزي', en: 'Malaysian Ringgit', symbolAr: 'RM' },
  { code: 'IDR', ar: 'روبية إندونيسية', en: 'Indonesian Rupiah', symbolAr: 'Rp' },
];

/** Any other ISO code typed by the admin is shown as-is. */
export function money(amount: number, code: string, lang: Lang): string {
  const c = CURRENCIES.find((x) => x.code === code);
  const n = Number.isInteger(amount) ? String(amount) : amount.toFixed(2);
  return `${n} ${c && lang === 'ar' ? c.symbolAr : code}`;
}

export function currencyName(code: string, lang: Lang): string {
  const c = CURRENCIES.find((x) => x.code === code);
  return c ? `${c[lang]} (${code})` : code;
}
