import 'package:equatable/equatable.dart';

import 'activity.dart';

enum CompletionStatus { pending, done, skipped }

CompletionStatus _statusFrom(String? s) => switch (s) {
      'done' => CompletionStatus.done,
      'skipped' => CompletionStatus.skipped,
      _ => CompletionStatus.pending,
    };

/// One day's record for one activity. Keyed by (activityId, date).
class Completion extends Equatable {
  const Completion({
    required this.activityId,
    required this.date,
    required this.status,
    required this.progress,
    required this.updatedAt,
  });

  final String activityId;
  final String date; // YYYY-MM-DD
  final CompletionStatus status;
  final int progress;
  final String updatedAt;

  factory Completion.fresh(String activityId, String date) => Completion(
        activityId: activityId,
        date: date,
        status: CompletionStatus.pending,
        progress: 0,
        updatedAt: DateTime.now().toIso8601String(),
      );

  factory Completion.fromJson(Map<String, dynamic> j) => Completion(
        activityId: j['activityId'] as String,
        date: j['date'] as String,
        status: _statusFrom(j['status'] as String?),
        progress: (j['progress'] as num?)?.toInt() ?? 0,
        updatedAt: (j['updatedAt'] ?? DateTime.now().toIso8601String()) as String,
      );

  Map<String, dynamic> toJson() => {
        'activityId': activityId,
        'date': date,
        'status': status.name,
        'progress': progress,
        'updatedAt': updatedAt,
      };

  Completion copyWith({CompletionStatus? status, int? progress}) => Completion(
        activityId: activityId,
        date: date,
        status: status ?? this.status,
        progress: progress ?? this.progress,
        updatedAt: DateTime.now().toIso8601String(),
      );

  @override
  List<Object?> get props => [activityId, date, status, progress];
}

/// An activity joined with its completion for a specific day.
class PlannedActivity extends Equatable {
  const PlannedActivity({required this.definition, required this.completion});

  final ActivityDefinition definition;
  final Completion completion;

  @override
  List<Object?> get props => [definition, completion];
}

/// The fully resolved, ordered checklist for one day.
class DailyPlan extends Equatable {
  const DailyPlan({required this.date, required this.entries});

  final String date;
  final List<PlannedActivity> entries;

  @override
  List<Object?> get props => [date, entries];
}
