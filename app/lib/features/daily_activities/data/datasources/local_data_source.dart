import 'dart:convert';
import 'dart:math';

import 'package:shared_preferences/shared_preferences.dart';

import '../../../../core/constants/app_config.dart';
import '../../domain/entities/activity.dart';
import '../../domain/entities/app_locale.dart';
import '../../domain/entities/completion.dart';
import '../../domain/entities/preferences.dart';
import '../models/activity_model.dart';

/// Offline cache + device-local preferences (shared_preferences).
/// Keeps the Daily Activities module fully usable with no network.
class LocalDataSource {
  LocalDataSource(this._prefs);
  final SharedPreferences _prefs;

  static const _kPresets = 'assaaliyah.cache.presets';
  static const _kCustom = 'assaaliyah.cache.custom';
  static const _kCompletions = 'assaaliyah.cache.completions'; // map key->json
  static const _kLocale = 'assaaliyah.pref.locale';
  static const _kRamadan = 'assaaliyah.pref.ramadan';

  // ── identity ───────────────────────────────────────────────────────────────
  String userId() {
    final existing = _prefs.getString(AppConfig.userIdKey);
    if (existing != null) return existing;
    final id = 'u_${DateTime.now().microsecondsSinceEpoch}_'
        '${Random().nextInt(1 << 32)}';
    _prefs.setString(AppConfig.userIdKey, id);
    return id;
  }

  // ── definitions cache ──────────────────────────────────────────────────────
  Future<void> cachePresets(List<ActivityDefinition> list) => _prefs.setString(
        _kPresets,
        jsonEncode(list.map(ActivityModel.toJson).toList()),
      );

  List<ActivityDefinition> readPresets() => _decodeList(_prefs.getString(_kPresets));

  Future<void> cacheCustom(List<ActivityDefinition> list) => _prefs.setString(
        _kCustom,
        jsonEncode(list.map(ActivityModel.toJson).toList()),
      );

  List<ActivityDefinition> readCustom() => _decodeList(_prefs.getString(_kCustom));

  List<ActivityDefinition> _decodeList(String? raw) {
    if (raw == null) return const [];
    final data = jsonDecode(raw) as List<dynamic>;
    return data
        .map((e) => ActivityModel.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  // ── completions cache ──────────────────────────────────────────────────────
  Map<String, Completion> _allCompletions() {
    final raw = _prefs.getString(_kCompletions);
    if (raw == null) return {};
    final map = jsonDecode(raw) as Map<String, dynamic>;
    return map.map(
      (k, v) =>
          MapEntry(k, Completion.fromJson(v as Map<String, dynamic>)),
    );
  }

  List<Completion> readCompletions(String dateKey) =>
      _allCompletions().values.where((c) => c.date == dateKey).toList();

  Future<void> upsertCompletion(Completion c) async {
    final all = _allCompletions();
    all['${c.activityId}__${c.date}'] = c;
    await _prefs.setString(
      _kCompletions,
      jsonEncode(all.map((k, v) => MapEntry(k, v.toJson()))),
    );
  }

  Future<void> cacheCompletions(List<Completion> list) async {
    final all = _allCompletions();
    for (final c in list) {
      all['${c.activityId}__${c.date}'] = c;
    }
    await _prefs.setString(
      _kCompletions,
      jsonEncode(all.map((k, v) => MapEntry(k, v.toJson()))),
    );
  }

  // ── preferences ────────────────────────────────────────────────────────────
  Preferences readPreferences() => Preferences(
        locale: AppLocale.fromCode(_prefs.getString(_kLocale)),
        isRamadan: _prefs.getBool(_kRamadan) ?? false,
      );

  Future<void> writePreferences(Preferences p) async {
    await _prefs.setString(_kLocale, p.locale.code);
    await _prefs.setBool(_kRamadan, p.isRamadan);
  }
}
