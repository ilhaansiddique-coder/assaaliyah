/// Static app configuration.
///
/// The base URL points at the As-Saaliyah **website** backend (Next.js API).
/// Override per environment with:
///   flutter run --dart-define=API_BASE_URL=https://assaaliyah.app
///
/// Defaults assume local dev. Note `10.0.2.2` is how the Android emulator
/// reaches the host machine's `localhost`.
class AppConfig {
  const AppConfig._();

  static const String apiBaseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'http://10.0.2.2:3000',
  );

  static const Duration apiTimeout = Duration(seconds: 15);

  /// Storage key for the anonymous device/user id used until real auth exists.
  static const String userIdKey = 'assaaliyah.user_id';
}
