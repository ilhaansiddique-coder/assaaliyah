import 'package:flutter/widgets.dart' show TextDirection;

/// The three first-class languages. Arabic is RTL and is also the language of
/// Quran/Hadith source text, so the UI must honour [direction].
enum AppLocale {
  bn(code: 'bn', nativeName: 'বাংলা', direction: TextDirection.ltr),
  en(code: 'en', nativeName: 'English', direction: TextDirection.ltr),
  ar(code: 'ar', nativeName: 'العربية', direction: TextDirection.rtl);

  const AppLocale({
    required this.code,
    required this.nativeName,
    required this.direction,
  });

  final String code;
  final String nativeName;
  final TextDirection direction;

  static AppLocale fromCode(String? code) => values.firstWhere(
        (l) => l.code == code,
        orElse: () => AppLocale.bn, // Bangla = primary audience default
      );
}
