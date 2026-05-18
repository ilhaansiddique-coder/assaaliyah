import 'package:equatable/equatable.dart';

import 'app_locale.dart';

/// A string authored in all three first-class languages.
/// The Dart twin of the website's `LocalizedText`.
class LocalizedText extends Equatable {
  const LocalizedText({required this.bn, required this.en, required this.ar});

  final String bn;
  final String en;
  final String ar;

  factory LocalizedText.fromJson(Map<String, dynamic> json) => LocalizedText(
        bn: (json['bn'] ?? '') as String,
        en: (json['en'] ?? '') as String,
        ar: (json['ar'] ?? '') as String,
      );

  Map<String, dynamic> toJson() => {'bn': bn, 'en': en, 'ar': ar};

  /// Best string for [locale], degrading: requested → English → any non-empty.
  String resolve(AppLocale locale) {
    final preferred = switch (locale) {
      AppLocale.bn => bn,
      AppLocale.en => en,
      AppLocale.ar => ar,
    };
    if (preferred.trim().isNotEmpty) return preferred;
    if (en.trim().isNotEmpty) return en;
    for (final v in [bn, ar]) {
      if (v.trim().isNotEmpty) return v;
    }
    return '';
  }

  @override
  List<Object?> get props => [bn, en, ar];
}
