import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../../../../core/constants/app_strings.dart';
import '../../../../core/theme/app_colors.dart';
import '../providers/daily_activities_provider.dart';
import '../widgets/activity_tile.dart';
import '../widgets/language_switcher.dart';

class DailyActivitiesScreen extends StatefulWidget {
  const DailyActivitiesScreen({super.key});

  @override
  State<DailyActivitiesScreen> createState() => _DailyActivitiesScreenState();
}

class _DailyActivitiesScreenState extends State<DailyActivitiesScreen> {
  @override
  void initState() {
    super.initState();
    // Kick off the first load after the first frame.
    WidgetsBinding.instance.addPostFrameCallback(
      (_) => context.read<DailyActivitiesProvider>().init(),
    );
  }

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<DailyActivitiesProvider>();
    final locale = provider.prefs.locale;

    return Directionality(
      textDirection: locale.direction,
      child: Scaffold(
        appBar: AppBar(title: Text(AppStrings.appName.resolve(locale))),
        body: SafeArea(
          child: RefreshIndicator(
            onRefresh: provider.refresh,
            child: ListView(
              padding: const EdgeInsets.all(16),
              children: [
                Text(
                  AppStrings.tagline.resolve(locale),
                  style: const TextStyle(color: AppColors.muted),
                ),
                const SizedBox(height: 12),
                LanguageSwitcher(
                  current: locale,
                  onChanged: provider.setLocale,
                ),
                const SizedBox(height: 12),
                Card(
                  child: Padding(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 16,
                      vertical: 8,
                    ),
                    child: Column(
                      children: [
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Text(
                              '${AppStrings.today.resolve(locale)} · ${provider.dateKey}',
                              style: const TextStyle(
                                fontWeight: FontWeight.w600,
                              ),
                            ),
                            Text(
                              '${provider.completed} / ${provider.total} '
                              '${AppStrings.completed.resolve(locale)}',
                              style: const TextStyle(
                                color: AppColors.primary,
                                fontWeight: FontWeight.w700,
                              ),
                            ),
                          ],
                        ),
                        SwitchListTile(
                          contentPadding: EdgeInsets.zero,
                          dense: true,
                          title: Text(AppStrings.ramadanMode.resolve(locale)),
                          value: provider.prefs.isRamadan,
                          onChanged: provider.toggleRamadan,
                        ),
                      ],
                    ),
                  ),
                ),
                const SizedBox(height: 8),
                if (provider.loading && provider.plan == null)
                  const Padding(
                    padding: EdgeInsets.symmetric(vertical: 48),
                    child: Center(child: CircularProgressIndicator()),
                  )
                else if (provider.plan == null)
                  Padding(
                    padding: const EdgeInsets.symmetric(vertical: 48),
                    child: Center(
                      child: Text(
                        provider.errorMessage ?? '—',
                        style: const TextStyle(color: AppColors.muted),
                      ),
                    ),
                  )
                else if (provider.plan!.entries.isEmpty)
                  Padding(
                    padding: const EdgeInsets.symmetric(vertical: 48),
                    child: Center(
                      child: Text(
                        AppStrings.noActivities.resolve(locale),
                        style: const TextStyle(color: AppColors.muted),
                      ),
                    ),
                  )
                else
                  ...provider.plan!.entries.map(
                    (entry) => Padding(
                      padding: const EdgeInsets.only(bottom: 10),
                      child: ActivityTile(
                        planned: entry,
                        locale: locale,
                        onProgress: provider.setProgress,
                      ),
                    ),
                  ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
