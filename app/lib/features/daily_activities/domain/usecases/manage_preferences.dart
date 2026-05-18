import '../../../../core/usecases/usecase.dart';
import '../../../../core/utils/result.dart';
import '../entities/preferences.dart';
import '../repositories/daily_activities_repository.dart';

class GetPreferences implements UseCase<Preferences, NoParams> {
  GetPreferences(this._repo);
  final DailyActivitiesRepository _repo;

  @override
  Future<Result<Preferences>> call(NoParams params) => _repo.getPreferences();
}

class SavePreferences implements UseCase<Preferences, Preferences> {
  SavePreferences(this._repo);
  final DailyActivitiesRepository _repo;

  @override
  Future<Result<Preferences>> call(Preferences params) =>
      _repo.savePreferences(params);
}
