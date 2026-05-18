import '../../../../core/usecases/usecase.dart';
import '../../../../core/utils/result.dart';
import '../entities/activity.dart';
import '../entities/completion.dart';
import '../repositories/daily_activities_repository.dart';
import 'scheduling.dart';

class SetProgressParams {
  const SetProgressParams({
    required this.definition,
    required this.dateKey,
    required this.progress,
  });
  final ActivityDefinition definition;
  final String dateKey;
  final int progress;
}

/// Records new progress for an activity on a day; derives status from target.
class SetProgress implements UseCase<Completion, SetProgressParams> {
  SetProgress(this._repo);
  final DailyActivitiesRepository _repo;

  @override
  Future<Result<Completion>> call(SetProgressParams params) {
    final met = isTargetMet(params.definition.target, params.progress);
    final completion = Completion(
      activityId: params.definition.id,
      date: params.dateKey,
      status: met ? CompletionStatus.done : CompletionStatus.pending,
      progress: params.progress,
      updatedAt: DateTime.now().toIso8601String(),
    );
    return _repo.saveCompletion(completion);
  }
}
