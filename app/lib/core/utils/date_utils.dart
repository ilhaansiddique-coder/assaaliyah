/// Date helpers shared across the app. All activity scheduling keys on the
/// **location-local** calendar date as `YYYY-MM-DD`, matching the backend.
class AppDate {
  const AppDate._();

  static String todayKey() => keyOf(DateTime.now());

  static String keyOf(DateTime d) {
    final m = d.month.toString().padLeft(2, '0');
    final day = d.day.toString().padLeft(2, '0');
    return '${d.year}-$m-$day';
  }

  /// Weekday using the JS/`Date.getUTCDay` convention (0 = Sunday … 6 = Sat),
  /// so it matches the weekday numbers the backend stores in recurrence rules.
  static int weekdayOf(String dateKey) {
    final parts = dateKey.split('-').map(int.parse).toList();
    final dt = DateTime.utc(parts[0], parts[1], parts[2]);
    return dt.weekday % 7; // Dart: Mon=1..Sun=7  ->  Sun=0..Sat=6
  }

  static int dayOfMonth(String dateKey) => int.parse(dateKey.split('-')[2]);
}
