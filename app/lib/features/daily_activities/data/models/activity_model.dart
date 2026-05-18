import '../../domain/entities/activity.dart';
import '../../domain/entities/localized_text.dart';

/// JSON ⇄ [ActivityDefinition]. The backend emits the website domain shape;
/// this is the single place that shape is parsed/serialised on the app side.
class ActivityModel {
  const ActivityModel._();

  static ActivityDefinition fromJson(Map<String, dynamic> j) {
    return ActivityDefinition(
      id: j['id'] as String,
      slug: j['slug'] as String,
      source: j['source'] as String,
      category: j['category'] as String,
      title: LocalizedText.fromJson(j['title'] as Map<String, dynamic>),
      description: j['description'] == null
          ? null
          : LocalizedText.fromJson(j['description'] as Map<String, dynamic>),
      recurrence: Recurrence.fromJson(j['recurrence'] as Map<String, dynamic>),
      anchor: ActivityAnchor.fromJson(j['anchor'] as Map<String, dynamic>),
      target: ActivityTarget.fromJson(j['target'] as Map<String, dynamic>),
      reminderOffsetMinutes: (j['reminderOffsetMinutes'] as num?)?.toInt(),
      enabled: j['enabled'] as bool? ?? true,
      sortHint: (j['sortHint'] as num?)?.toInt() ?? 10000,
      createdAt: (j['createdAt'] ?? '') as String,
      updatedAt: (j['updatedAt'] ?? '') as String,
    );
  }

  static Map<String, dynamic> toJson(ActivityDefinition a) => {
        'id': a.id,
        'slug': a.slug,
        'source': a.source,
        'category': a.category,
        'title': a.title.toJson(),
        if (a.description != null) 'description': a.description!.toJson(),
        'recurrence': a.recurrence.toJson(),
        'anchor': a.anchor.toJson(),
        'target': a.target.toJson(),
        if (a.reminderOffsetMinutes != null)
          'reminderOffsetMinutes': a.reminderOffsetMinutes,
        'enabled': a.enabled,
        'sortHint': a.sortHint,
      };
}
