import 'package:equatable/equatable.dart';

import 'app_locale.dart';

/// User preferences for the Daily Activities module.
/// `isRamadan` is manual until the Hijri calendar is wired in.
class Preferences extends Equatable {
  const Preferences({this.locale = AppLocale.bn, this.isRamadan = false});

  final AppLocale locale;
  final bool isRamadan;

  Preferences copyWith({AppLocale? locale, bool? isRamadan}) => Preferences(
        locale: locale ?? this.locale,
        isRamadan: isRamadan ?? this.isRamadan,
      );

  @override
  List<Object?> get props => [locale, isRamadan];
}
