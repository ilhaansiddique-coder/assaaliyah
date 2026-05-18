import 'package:equatable/equatable.dart';

import 'localized_text.dart';

/// Dart twin of the website domain's `ActivityDefinition` and its
/// discriminated unions. JSON shapes match the backend exactly so the same
/// payload round-trips between web and app.

// ─── Recurrence ──────────────────────────────────────────────────────────────
sealed class Recurrence extends Equatable {
  const Recurrence();

  factory Recurrence.fromJson(Map<String, dynamic> j) {
    switch (j['kind']) {
      case 'weekly':
        return WeeklyRecurrence(
          (j['weekdays'] as List).map((e) => e as int).toList(),
        );
      case 'monthly':
        return MonthlyRecurrence(
          (j['daysOfMonth'] as List).map((e) => e as int).toList(),
        );
      case 'ramadan':
        return const RamadanRecurrence();
      case 'dates':
        return DatesRecurrence(
          (j['dates'] as List).map((e) => e as String).toList(),
        );
      default:
        return const DailyRecurrence();
    }
  }

  Map<String, dynamic> toJson();
}

class DailyRecurrence extends Recurrence {
  const DailyRecurrence();
  @override
  Map<String, dynamic> toJson() => {'kind': 'daily'};
  @override
  List<Object?> get props => ['daily'];
}

class WeeklyRecurrence extends Recurrence {
  const WeeklyRecurrence(this.weekdays);
  final List<int> weekdays; // 0=Sun … 6=Sat
  @override
  Map<String, dynamic> toJson() => {'kind': 'weekly', 'weekdays': weekdays};
  @override
  List<Object?> get props => ['weekly', weekdays];
}

class MonthlyRecurrence extends Recurrence {
  const MonthlyRecurrence(this.daysOfMonth);
  final List<int> daysOfMonth;
  @override
  Map<String, dynamic> toJson() =>
      {'kind': 'monthly', 'daysOfMonth': daysOfMonth};
  @override
  List<Object?> get props => ['monthly', daysOfMonth];
}

class RamadanRecurrence extends Recurrence {
  const RamadanRecurrence();
  @override
  Map<String, dynamic> toJson() => {'kind': 'ramadan'};
  @override
  List<Object?> get props => ['ramadan'];
}

class DatesRecurrence extends Recurrence {
  const DatesRecurrence(this.dates);
  final List<String> dates;
  @override
  Map<String, dynamic> toJson() => {'kind': 'dates', 'dates': dates};
  @override
  List<Object?> get props => ['dates', dates];
}

// ─── Anchor ──────────────────────────────────────────────────────────────────
sealed class ActivityAnchor extends Equatable {
  const ActivityAnchor();

  factory ActivityAnchor.fromJson(Map<String, dynamic> j) {
    switch (j['kind']) {
      case 'clock':
        return ClockAnchor(j['time'] as String);
      case 'prayer':
        return PrayerAnchor(
          j['prayer'] as String,
          (j['offsetMinutes'] as num).toInt(),
        );
      case 'sahri':
        return const SahriAnchor();
      case 'iftaar':
        return const IftaarAnchor();
      default:
        return const NoneAnchor();
    }
  }

  Map<String, dynamic> toJson();
}

class NoneAnchor extends ActivityAnchor {
  const NoneAnchor();
  @override
  Map<String, dynamic> toJson() => {'kind': 'none'};
  @override
  List<Object?> get props => ['none'];
}

class ClockAnchor extends ActivityAnchor {
  const ClockAnchor(this.time); // "HH:mm"
  final String time;
  @override
  Map<String, dynamic> toJson() => {'kind': 'clock', 'time': time};
  @override
  List<Object?> get props => ['clock', time];
}

class PrayerAnchor extends ActivityAnchor {
  const PrayerAnchor(this.prayer, this.offsetMinutes);
  final String prayer;
  final int offsetMinutes;
  @override
  Map<String, dynamic> toJson() =>
      {'kind': 'prayer', 'prayer': prayer, 'offsetMinutes': offsetMinutes};
  @override
  List<Object?> get props => ['prayer', prayer, offsetMinutes];
}

class SahriAnchor extends ActivityAnchor {
  const SahriAnchor();
  @override
  Map<String, dynamic> toJson() => {'kind': 'sahri'};
  @override
  List<Object?> get props => ['sahri'];
}

class IftaarAnchor extends ActivityAnchor {
  const IftaarAnchor();
  @override
  Map<String, dynamic> toJson() => {'kind': 'iftaar'};
  @override
  List<Object?> get props => ['iftaar'];
}

// ─── Target ──────────────────────────────────────────────────────────────────
sealed class ActivityTarget extends Equatable {
  const ActivityTarget();

  factory ActivityTarget.fromJson(Map<String, dynamic> j) {
    switch (j['kind']) {
      case 'count':
        return CountTarget(
          (j['amount'] as num).toInt(),
          LocalizedText.fromJson(j['unit'] as Map<String, dynamic>),
        );
      case 'duration':
        return DurationTarget((j['minutes'] as num).toInt());
      default:
        return const CheckTarget();
    }
  }

  Map<String, dynamic> toJson();
}

class CheckTarget extends ActivityTarget {
  const CheckTarget();
  @override
  Map<String, dynamic> toJson() => {'kind': 'check'};
  @override
  List<Object?> get props => ['check'];
}

class CountTarget extends ActivityTarget {
  const CountTarget(this.amount, this.unit);
  final int amount;
  final LocalizedText unit;
  @override
  Map<String, dynamic> toJson() =>
      {'kind': 'count', 'amount': amount, 'unit': unit.toJson()};
  @override
  List<Object?> get props => ['count', amount, unit];
}

class DurationTarget extends ActivityTarget {
  const DurationTarget(this.minutes);
  final int minutes;
  @override
  Map<String, dynamic> toJson() => {'kind': 'duration', 'minutes': minutes};
  @override
  List<Object?> get props => ['duration', minutes];
}

// ─── ActivityDefinition ──────────────────────────────────────────────────────
class ActivityDefinition extends Equatable {
  const ActivityDefinition({
    required this.id,
    required this.slug,
    required this.source,
    required this.category,
    required this.title,
    this.description,
    required this.recurrence,
    required this.anchor,
    required this.target,
    this.reminderOffsetMinutes,
    required this.enabled,
    required this.sortHint,
    required this.createdAt,
    required this.updatedAt,
  });

  final String id;
  final String slug;
  final String source; // 'preset' | 'custom'
  final String category;
  final LocalizedText title;
  final LocalizedText? description;
  final Recurrence recurrence;
  final ActivityAnchor anchor;
  final ActivityTarget target;
  final int? reminderOffsetMinutes;
  final bool enabled;
  final int sortHint;
  final String createdAt;
  final String updatedAt;

  ActivityDefinition copyWith({bool? enabled}) => ActivityDefinition(
        id: id,
        slug: slug,
        source: source,
        category: category,
        title: title,
        description: description,
        recurrence: recurrence,
        anchor: anchor,
        target: target,
        reminderOffsetMinutes: reminderOffsetMinutes,
        enabled: enabled ?? this.enabled,
        sortHint: sortHint,
        createdAt: createdAt,
        updatedAt: updatedAt,
      );

  @override
  List<Object?> get props => [id, source, enabled, sortHint];
}
