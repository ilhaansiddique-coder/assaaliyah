import '../../../../core/network/api_client.dart';
import '../../domain/entities/activity.dart';
import '../../domain/entities/completion.dart';
import '../models/activity_model.dart';

/// Talks to the As-Saaliyah website backend (Next.js API). Throws the
/// exceptions defined in core/errors; the repository maps them to failures.
class RemoteDataSource {
  RemoteDataSource(this._api);
  final ApiClient _api;

  Future<List<ActivityDefinition>> fetchPresets() async {
    final data = await _api.getJson('/api/activities/presets');
    return (data as List)
        .map((e) => ActivityModel.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  Future<List<ActivityDefinition>> fetchCustom(String userId) async {
    final data = await _api.getJson(
      '/api/activities/custom',
      query: {'userId': userId},
    );
    return (data as List)
        .map((e) => ActivityModel.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  Future<ActivityDefinition> createCustom(
    String userId,
    ActivityDefinition def,
  ) async {
    final data = await _api.postJson('/api/activities/custom', {
      ...ActivityModel.toJson(def),
      'userId': userId,
    });
    return ActivityModel.fromJson(data as Map<String, dynamic>);
  }

  Future<List<Completion>> fetchCompletions(
    String userId,
    String dateKey,
  ) async {
    final data = await _api.getJson(
      '/api/completions',
      query: {'userId': userId, 'date': dateKey},
    );
    return (data as List)
        .map((e) => Completion.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  Future<Completion> upsertCompletion(
    String userId,
    Completion completion,
  ) async {
    final data = await _api.postJson('/api/completions', {
      'userId': userId,
      ...completion.toJson(),
    });
    return Completion.fromJson(data as Map<String, dynamic>);
  }
}
