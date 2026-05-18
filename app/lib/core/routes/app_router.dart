import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import '../../features/daily_activities/presentation/providers/daily_activities_provider.dart';
import '../../features/daily_activities/presentation/screens/daily_activities_screen.dart';
import '../di/injection.dart';

/// GoRouter configuration (archit convention; auto-extended per feature).
/// The Daily Activities module is the MVP landing route.
final GoRouter appRouter = GoRouter(
  initialLocation: '/',
  routes: [
    GoRoute(
      path: '/',
      name: 'daily-activities',
      builder: (context, state) => ChangeNotifierProvider(
        create: (_) => sl<DailyActivitiesProvider>(),
        child: const DailyActivitiesScreen(),
      ),
    ),
  ],
);
