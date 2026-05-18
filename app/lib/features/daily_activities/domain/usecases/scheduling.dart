import '../../../../core/utils/date_utils.dart';
import '../entities/activity.dart';
import '../entities/completion.dart';

/// Pure scheduling logic — the Dart port of the website's `schedule.ts`.
/// Deterministic given (date, isRamadan); no I/O. Keeps web and app behaviour
/// identical so a day looks the same on both clients.

bool isTargetMet(ActivityTarget target, int progress) => switch (target) {
      CheckTarget() => progress >= 1,
      CountTarget(:final amount) => progress >= amount,
      DurationTarget(:final minutes) => progress >= minutes,
    };

bool isDueOn(ActivityDefinition def, String dateKey, {bool isRamadan = false}) {
  if (!def.enabled) return false;
  return switch (def.recurrence) {
    DailyRecurrence() => true,
    WeeklyRecurrence(:final weekdays) =>
      weekdays.contains(AppDate.weekdayOf(dateKey)),
    MonthlyRecurrence(:final daysOfMonth) =>
      daysOfMonth.contains(AppDate.dayOfMonth(dateKey)),
    RamadanRecurrence() => isRamadan,
    DatesRecurrence(:final dates) => dates.contains(dateKey),
  };
}

const _nominalPrayerMinutes = <String, int>{
  'fajr': 300,
  'sunrise': 330,
  'dhuhr': 750,
  'asr': 960,
  'maghrib': 1080,
  'isha': 1140,
};
const _prayerOrder = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];

/// Default ordering rank (real prayer-time sorting comes later with the
/// `adhan` calculation feeding actual instants).
double anchorRank(ActivityAnchor anchor) => switch (anchor) {
      SahriAnchor() => 270.0,
      IftaarAnchor() => _nominalPrayerMinutes['maghrib']!.toDouble(),
      PrayerAnchor(:final prayer, :final offsetMinutes) =>
        ((_nominalPrayerMinutes[prayer] ?? 720) + offsetMinutes).toDouble() +
            _prayerOrder.indexOf(prayer) / 100,
      ClockAnchor(:final time) => () {
          final p = time.split(':');
          return (int.parse(p[0]) * 60 + int.parse(p[1])).toDouble();
        }(),
      NoneAnchor() => (1 << 30).toDouble(),
    };

/// Resolve the ordered checklist for [dateKey]: every due, enabled activity
/// joined with its stored completion (or a fresh pending one).
DailyPlan buildDailyPlan(
  List<ActivityDefinition> definitions,
  String dateKey,
  List<Completion> completions, {
  bool isRamadan = false,
}) {
  final byActivity = <String, Completion>{
    for (final c in completions)
      if (c.date == dateKey) c.activityId: c,
  };

  final entries = <PlannedActivity>[];
  for (final def in definitions) {
    if (!isDueOn(def, dateKey, isRamadan: isRamadan)) continue;
    entries.add(
      PlannedActivity(
        definition: def,
        completion: byActivity[def.id] ?? Completion.fresh(def.id, dateKey),
      ),
    );
  }

  entries.sort((a, b) {
    final byAnchor =
        anchorRank(a.definition.anchor).compareTo(anchorRank(b.definition.anchor));
    if (byAnchor != 0) return byAnchor;
    final byHint = a.definition.sortHint.compareTo(b.definition.sortHint);
    if (byHint != 0) return byHint;
    return a.definition.slug.compareTo(b.definition.slug);
  });

  return DailyPlan(date: dateKey, entries: entries);
}
