import 'package:get_it/get_it.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../../features/daily_activities/data/datasources/local_data_source.dart';
import '../../features/daily_activities/data/datasources/remote_data_source.dart';
import '../../features/daily_activities/data/repositories/daily_activities_repository_impl.dart';
import '../../features/daily_activities/domain/repositories/daily_activities_repository.dart';
import '../../features/daily_activities/domain/usecases/get_daily_plan.dart';
import '../../features/daily_activities/domain/usecases/manage_preferences.dart';
import '../../features/daily_activities/domain/usecases/set_progress.dart';
import '../../features/daily_activities/presentation/providers/daily_activities_provider.dart';
import '../network/api_client.dart';

/// GetIt service locator (archit convention). Call [configureDependencies]
/// once at startup before `runApp`.
final GetIt sl = GetIt.instance;

Future<void> configureDependencies() async {
  // External
  final prefs = await SharedPreferences.getInstance();
  sl.registerSingleton<SharedPreferences>(prefs);
  sl.registerLazySingleton<ApiClient>(ApiClient.new);

  // Data sources
  sl.registerLazySingleton<RemoteDataSource>(() => RemoteDataSource(sl()));
  sl.registerLazySingleton<LocalDataSource>(() => LocalDataSource(sl()));

  // Repository
  sl.registerLazySingleton<DailyActivitiesRepository>(
    () => DailyActivitiesRepositoryImpl(remote: sl(), local: sl()),
  );

  // Use cases
  sl.registerFactory(() => GetDailyPlan(sl()));
  sl.registerFactory(() => SetProgress(sl()));
  sl.registerFactory(() => GetPreferences(sl()));
  sl.registerFactory(() => SavePreferences(sl()));

  // Presentation
  sl.registerFactory(
    () => DailyActivitiesProvider(
      getDailyPlan: sl(),
      setProgress: sl(),
      getPreferences: sl(),
      savePreferences: sl(),
    ),
  );
}
