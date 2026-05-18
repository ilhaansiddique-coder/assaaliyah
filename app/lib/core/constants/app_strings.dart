import '../../features/daily_activities/domain/entities/localized_text.dart';

/// UI chrome strings, authored in all three first-class languages.
/// Mirrors the website's `strings.ts` so both clients read identically.
class AppStrings {
  const AppStrings._();

  static const appName = LocalizedText(bn: 'আস-সালিহাহ', en: 'As-Saaliyah', ar: 'الصالحة');
  static const tagline = LocalizedText(
    bn: 'দৈনন্দিন ইসলামিক আমল',
    en: 'Daily Islamic activities',
    ar: 'الأعمال اليومية',
  );
  static const today = LocalizedText(bn: 'আজ', en: 'Today', ar: 'اليوم');
  static const ramadanMode =
      LocalizedText(bn: 'রমজান মোড', en: 'Ramadan mode', ar: 'وضع رمضان');
  static const done = LocalizedText(bn: 'সম্পন্ন', en: 'Done', ar: 'تم');
  static const undo = LocalizedText(bn: 'পূর্বাবস্থায়', en: 'Undo', ar: 'تراجع');
  static const offline = LocalizedText(
    bn: 'অফলাইন — ক্যাশ থেকে দেখানো হচ্ছে',
    en: 'Offline — showing cached data',
    ar: 'غير متصل — عرض البيانات المخزنة',
  );
  static const noActivities = LocalizedText(
    bn: 'আজকের জন্য কোনো আমল নেই',
    en: 'No activities for today',
    ar: 'لا توجد أعمال لهذا اليوم',
  );
  static const completed =
      LocalizedText(bn: 'সম্পন্ন', en: 'completed', ar: 'مكتمل');
}

/// Localised labels for each activity category.
const Map<String, LocalizedText> kCategoryLabels = {
  'salah': LocalizedText(bn: 'নামাজ', en: 'Salah', ar: 'الصلاة'),
  'quran': LocalizedText(bn: 'কুরআন', en: 'Quran', ar: 'القرآن'),
  'hadith': LocalizedText(bn: 'হাদিস', en: 'Hadith', ar: 'الحديث'),
  'dhikr': LocalizedText(bn: 'জিকির', en: 'Dhikr', ar: 'الذكر'),
  'dua': LocalizedText(bn: 'দোয়া', en: 'Dua', ar: 'الدعاء'),
  'fasting': LocalizedText(bn: 'রোজা', en: 'Fasting', ar: 'الصيام'),
  'learning': LocalizedText(bn: 'শিক্ষা', en: 'Learning', ar: 'التعلم'),
  'charity': LocalizedText(bn: 'দান', en: 'Charity', ar: 'الصدقة'),
  'custom': LocalizedText(bn: 'নিজস্ব', en: 'Custom', ar: 'مخصص'),
};
