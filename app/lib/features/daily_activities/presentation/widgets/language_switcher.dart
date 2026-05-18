import 'package:flutter/material.dart';

import '../../domain/entities/app_locale.dart';

class LanguageSwitcher extends StatelessWidget {
  const LanguageSwitcher({
    super.key,
    required this.current,
    required this.onChanged,
  });

  final AppLocale current;
  final ValueChanged<AppLocale> onChanged;

  @override
  Widget build(BuildContext context) {
    return Wrap(
      spacing: 6,
      children: [
        for (final locale in AppLocale.values)
          ChoiceChip(
            label: Text(locale.nativeName),
            selected: locale == current,
            onSelected: (_) => onChanged(locale),
          ),
      ],
    );
  }
}
