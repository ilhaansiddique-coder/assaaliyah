import '../../../../core/errors/exceptions.dart';
import '../../../../core/errors/failures.dart';
import '../../../../core/utils/result.dart';
import '../../domain/entities/activity.dart';
import '../../domain/entities/completion.dart';
import '../../domain/entities/preferences.dart';
import '../../domain/repositories/daily_activities_repository.dart';
import '../datasources/local_data_source.dart';
import '../datasources/remote_data_source.dart';

/// Offline-first repository: the network is the source of truth when reachable,
/// the local cache otherwise. UI writes are applied locally first (instant),
/// then synced best-effort.
class DailyActivitiesRepositoryImpl implements DailyActivitiesRepository {
  DailyActivitiesRepositoryImpl({
    required this.remote,
    required this.local,
  });

  final RemoteDataSource remote;
  final LocalDataSource local;

  @override
  Future<Result<List<ActivityDefinition>>> getDefinitions() async {
    try {
      final presets = await remote.fetchPresets();
      await local.cachePresets(presets);
      final custom = await remote.fetchCustom(local.userId());
      await local.cacheCustom(custom);
      return Ok([...presets, ...custom]);
    } on NetworkException {
      return _cachedDefinitionsOr(const NetworkFailure());
    } on ServerException catch (e) {
      return _cachedDefinitionsOr(ServerFailure(e.message));
    }
  }

  Result<List<ActivityDefinition>> _cachedDefinitionsOr(Failure f) {
    final cached = [...local.readPresets(), ...local.readCustom()];
    return cached.isNotEmpty ? Ok(cached) : Err(f);
  }

  @override
  Future<Result<List<Completion>>> getCompletions(String dateKey) async {
    try {
      final list = await remote.fetchCompletions(local.userId(), dateKey);
      await local.cacheCompletions(list);
      return Ok(list);
    } on ServerException {
      return Ok(local.readCompletions(dateKey));
    } on NetworkException {
      return Ok(local.readCompletions(dateKey));
    }
  }

  @override
  Future<Result<Completion>> saveCompletion(Completion completion) async {
    await local.upsertCompletion(completion); // write-through (instant UI)
    try {
      final saved =
          await remote.upsertCompletion(local.userId(), completion);
      await local.upsertCompletion(saved);
      return Ok(saved);
    } on ServerException {
      return Ok(completion); // kept locally; will reconcile on next sync
    } on NetworkException {
      return Ok(completion);
    }
  }

  @override
  Future<Result<ActivityDefinition>> addCustomActivity(
    ActivityDefinition def,
  ) async {
    try {
      final created = await remote.createCustom(local.userId(), def);
      await local.cacheCustom([...local.readCustom(), created]);
      return Ok(created);
    } on ServerException {
      await local.cacheCustom([...local.readCustom(), def]);
      return Ok(def);
    } on NetworkException {
      await local.cacheCustom([...local.readCustom(), def]);
      return Ok(def);
    }
  }

  @override
  Future<Result<Preferences>> getPreferences() async =>
      Ok(local.readPreferences());

  @override
  Future<Result<Preferences>> savePreferences(Preferences prefs) async {
    await local.writePreferences(prefs);
    return Ok(prefs);
  }
}
