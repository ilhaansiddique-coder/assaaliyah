import '../../../../core/usecases/usecase.dart';
import '../../../../core/utils/result.dart';
import '../entities/completion.dart';
import '../repositories/daily_activities_repository.dart';
import 'scheduling.dart';

class GetDailyPlanParams {
  const GetDailyPlanParams({required this.dateKey, required this.isRamadan});
  final String dateKey;
  final bool isRamadan;
}

/// Loads definitions + completions and resolves the ordered checklist for a day.
class GetDailyPlan implements UseCase<DailyPlan, GetDailyPlanParams> {
  GetDailyPlan(this._repo);
  final DailyActivitiesRepository _repo;

  @override
  Future<Result<DailyPlan>> call(GetDailyPlanParams params) async {
    final defsResult = await _repo.getDefinitions();
    switch (defsResult) {
      case Err(:final failure):
        return Err(failure);
      case Ok(value: final defs):
        final compResult = await _repo.getCompletions(params.dateKey);
        final completions = switch (compResult) {
          Ok(value: final list) => list,
          Err() => const <Completion>[], // tolerate; show empty progress
        };
        return Ok(
          buildDailyPlan(
            defs,
            params.dateKey,
            completions,
            isRamadan: params.isRamadan,
          ),
        );
    }
  }
}
