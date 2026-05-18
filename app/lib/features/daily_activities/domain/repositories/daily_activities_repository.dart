import '../../../../core/utils/result.dart';
import '../entities/activity.dart';
import '../entities/completion.dart';
import '../entities/preferences.dart';

/// The contract the presentation layer depends on. The data layer provides the
/// implementation (remote API + local cache). Returns [Result] — never throws.
abstract class DailyActivitiesRepository {
  /// All activity definitions: preset catalogue (from backend, cached) merged
  /// with the user's custom activities and any preset enable/disable overrides.
  Future<Result<List<ActivityDefinition>>> getDefinitions();

  /// Completions for a single day.
  Future<Result<List<Completion>>> getCompletions(String dateKey);

  /// Create or update one completion (also synced to the backend).
  Future<Result<Completion>> saveCompletion(Completion completion);

  /// Add a user-defined activity.
  Future<Result<ActivityDefinition>> addCustomActivity(ActivityDefinition def);

  Future<Result<Preferences>> getPreferences();
  Future<Result<Preferences>> savePreferences(Preferences prefs);
}
