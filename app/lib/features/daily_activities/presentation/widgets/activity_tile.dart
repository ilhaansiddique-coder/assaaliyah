import 'package:flutter/material.dart';

import '../../../../core/constants/app_strings.dart';
import '../../../../core/theme/app_colors.dart';
import '../../domain/entities/activity.dart';
import '../../domain/entities/app_locale.dart';
import '../../domain/entities/completion.dart';
import '../../domain/usecases/scheduling.dart';

class ActivityTile extends StatelessWidget {
  const ActivityTile({
    super.key,
    required this.planned,
    required this.locale,
    required this.onProgress,
  });

  final PlannedActivity planned;
  final AppLocale locale;
  final void Function(ActivityDefinition def, int progress) onProgress;

  @override
  Widget build(BuildContext context) {
    final def = planned.definition;
    final progress = planned.completion.progress;
    final met = isTargetMet(def.target, progress);
    final categoryLabel =
        kCategoryLabels[def.category]?.resolve(locale) ?? def.category;

    return Card(
      child: Padding(
        padding: const EdgeInsets.all(14),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Expanded(
                  child: Text(
                    def.title.resolve(locale),
                    style: const TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.w600,
                      color: AppColors.ink,
                    ),
                  ),
                ),
                if (met)
                  const Icon(Icons.check_circle, color: AppColors.done),
              ],
            ),
            if (def.description != null) ...[
              const SizedBox(height: 4),
              Text(
                def.description!.resolve(locale),
                style: const TextStyle(fontSize: 13, color: AppColors.muted),
              ),
            ],
            const SizedBox(height: 8),
            Row(
              children: [
                Chip(
                  label: Text(categoryLabel),
                  visualDensity: VisualDensity.compact,
                  materialTapTargetSize: MaterialTapTargetSize.shrinkWrap,
                ),
                const Spacer(),
                _control(def, progress, met),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _control(ActivityDefinition def, int progress, bool met) {
    final target = def.target;
    switch (target) {
      case CheckTarget():
        return FilledButton(
          onPressed: () => onProgress(def, met ? 0 : 1),
          child: Text(
            (met ? AppStrings.undo : AppStrings.done).resolve(locale),
          ),
        );
      case CountTarget(:final amount, :final unit):
        return Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            IconButton.filledTonal(
              onPressed: progress <= 0
                  ? null
                  : () => onProgress(def, progress - 1),
              icon: const Icon(Icons.remove),
            ),
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 8),
              child: Text('$progress / $amount ${unit.resolve(locale)}'),
            ),
            IconButton.filledTonal(
              onPressed: progress >= amount
                  ? null
                  : () => onProgress(def, progress + 1),
              icon: const Icon(Icons.add),
            ),
          ],
        );
      case DurationTarget(:final minutes):
        return Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text('$progress / $minutes m'),
            const SizedBox(width: 8),
            OutlinedButton(
              onPressed: progress >= minutes
                  ? null
                  : () => onProgress(
                        def,
                        (progress + 5).clamp(0, minutes),
                      ),
              child: const Text('+5'),
            ),
            const SizedBox(width: 8),
            FilledButton(
              onPressed: () => onProgress(def, met ? 0 : minutes),
              child: Text(
                (met ? AppStrings.undo : AppStrings.done).resolve(locale),
              ),
            ),
          ],
        );
    }
  }
}
