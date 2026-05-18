import 'package:flutter/foundation.dart';

import '../../../../core/usecases/usecase.dart';
import '../../../../core/utils/date_utils.dart';
import '../../domain/entities/activity.dart';
import '../../domain/entities/app_locale.dart';
import '../../domain/entities/completion.dart';
import '../../domain/entities/preferences.dart';
import '../../domain/usecases/get_daily_plan.dart';
import '../../domain/usecases/manage_preferences.dart';
import '../../domain/usecases/scheduling.dart';
import '../../domain/usecases/set_progress.dart';

/// Presentation state for the Daily Activities screen (archit: ChangeNotifier).
class DailyActivitiesProvider extends ChangeNotifier {
  DailyActivitiesProvider({
    required GetDailyPlan getDailyPlan,
    required SetProgress setProgress,
    required GetPreferences getPreferences,
    required SavePreferences savePreferences,
  })  : _getDailyPlan = getDailyPlan,
        _setProgress = setProgress,
        _getPreferences = getPreferences,
        _savePreferences = savePreferences;

  final GetDailyPlan _getDailyPlan;
  final SetProgress _setProgress;
  final GetPreferences _getPreferences;
  final SavePreferences _savePreferences;

  Preferences prefs = const Preferences();
  DailyPlan? plan;
  bool loading = true;
  String? errorMessage;

  String get dateKey => AppDate.todayKey();

  int get total => plan?.entries.length ?? 0;
  int get completed =>
      plan?.entries
          .where((e) => isTargetMet(e.definition.target, e.completion.progress))
          .length ??
      0;

  Future<void> init() async {
    final p = await _getPreferences(const NoParams());
    prefs = p.fold((_) => const Preferences(), (v) => v);
    await refresh();
  }

  Future<void> refresh() async {
    loading = true;
    notifyListeners();
    final result = await _getDailyPlan(
      GetDailyPlanParams(dateKey: dateKey, isRamadan: prefs.isRamadan),
    );
    result.fold(
      (f) {
        errorMessage = f.message;
        plan = null;
      },
      (p) {
        errorMessage = null;
        plan = p;
      },
    );
    loading = false;
    notifyListeners();
  }

  Future<void> setLocale(AppLocale locale) async {
    prefs = prefs.copyWith(locale: locale);
    await _savePreferences(prefs);
    notifyListeners();
  }

  Future<void> toggleRamadan(bool value) async {
    prefs = prefs.copyWith(isRamadan: value);
    await _savePreferences(prefs);
    await refresh();
  }

  Future<void> setProgress(ActivityDefinition def, int progress) async {
    await _setProgress(
      SetProgressParams(definition: def, dateKey: dateKey, progress: progress),
    );
    await refresh();
  }
}
