import 'package:flutter_local_notifications/flutter_local_notifications.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:timezone/data/latest_all.dart' as tz;
import 'package:timezone/timezone.dart' as tz;
import '../models/models.dart';

class NotificationService {
  NotificationService._();
  static final NotificationService instance = NotificationService._();

  final FlutterLocalNotificationsPlugin _plugin = FlutterLocalNotificationsPlugin();
  bool _initialized = false;

  static const String _deadlineChannelId = 'campuspulse_deadlines';
  static const String _noticeChannelId = 'campuspulse_notices';
  static const String _seenAlertsKey = 'campuspulse_seen_alert_ids';

  Future<void> init() async {
    if (_initialized) return;
    tz.initializeTimeZones();

    const androidInit = AndroidInitializationSettings('@mipmap/ic_launcher');
    const iosInit = DarwinInitializationSettings(
      requestAlertPermission: true,
      requestBadgePermission: true,
      requestSoundPermission: true,
    );

    await _plugin.initialize(
      const InitializationSettings(android: androidInit, iOS: iosInit),
    );

    // Request Android 13+ notification permissions
    final androidImpl = _plugin
        .resolvePlatformSpecificImplementation<AndroidFlutterLocalNotificationsPlugin>();
    await androidImpl?.requestNotificationsPermission();
    await androidImpl?.requestExactAlarmsPermission();

    _initialized = true;
  }

  NotificationDetails _details({required bool isDeadline}) {
    final android = AndroidNotificationDetails(
      isDeadline ? _deadlineChannelId : _noticeChannelId,
      isDeadline ? 'Deadline Alerts' : 'Campus Notices & Updates',
      channelDescription: isDeadline
          ? 'High-priority reminders before registration and academic deadlines'
          : 'New campus notices, events, and announcements',
      importance: isDeadline ? Importance.max : Importance.high,
      priority: isDeadline ? Priority.max : Priority.high,
      playSound: true,
      enableVibration: true,
    );

    const ios = DarwinNotificationDetails(
      presentAlert: true,
      presentBadge: true,
      presentSound: true,
    );

    return NotificationDetails(android: android, iOS: ios);
  }

  Future<void> showImmediateAlert({
    required String title,
    required String body,
    bool isDeadline = false,
  }) async {
    await init();
    final id = DateTime.now().millisecondsSinceEpoch.remainder(100000);
    await _plugin.show(id, title, body, _details(isDeadline: isDeadline));
  }

  /// Notifies the user about new unread notifications from the server without duplicating.
  Future<void> notifyNewServerAlerts(List<AppNotification> notifications) async {
    await init();
    final prefs = await SharedPreferences.getInstance();
    final seen = (prefs.getStringList(_seenAlertsKey) ?? <String>[]).toSet();
    bool changed = false;

    for (final n in notifications) {
      if (n.unread && !seen.contains(n.id)) {
        await _plugin.show(
          n.id.hashCode.abs() % 1000000,
          n.title,
          n.message,
          _details(isDeadline: n.type == 'reminder' || n.type == 'deadline'),
        );
        seen.add(n.id);
        changed = true;
      }
    }

    if (changed) {
      await prefs.setStringList(_seenAlertsKey, seen.toList());
    }
  }

  /// Schedules local push alerts ahead of each upcoming deadline.
  Future<int> scheduleDeadlineAlerts(
    List<DeadlineItem> deadlines, {
    required bool enabled,
    required bool alert24h,
    required bool alert1h,
    required bool alert15m,
  }) async {
    await init();
    await _plugin.cancelAll();
    if (!enabled) return 0;

    int scheduledCount = 0;
    final now = DateTime.now();

    final offsets = <({Duration delta, String label})>[
      if (alert24h) (delta: const Duration(hours: 24), label: '24 hours left'),
      if (alert1h) (delta: const Duration(hours: 1), label: '1 hour left'),
      if (alert15m) (delta: const Duration(minutes: 15), label: '15 minutes left'),
    ];

    for (final dl in deadlines) {
      final due = dl.parseDueDateTime();
      if (due == null) continue;

      for (var i = 0; i < offsets.length; i++) {
        final fireAt = due.subtract(offsets[i].delta);
        if (fireAt.isAfter(now)) {
          final id = ('${dl.id}-${offsets[i].label}').hashCode.abs() % 2000000;
          await _plugin.zonedSchedule(
            id,
            'Deadline Alert: ${dl.title}',
            '${offsets[i].label} · ${dl.courseOrOrg} (Due ${dl.dueDate})',
            tz.TZDateTime.from(fireAt, tz.local),
            _details(isDeadline: true),
            androidScheduleMode: AndroidScheduleMode.exactAllowWhileIdle,
            uiLocalNotificationDateInterpretation:
                UILocalNotificationDateInterpretation.absoluteTime,
          );
          scheduledCount++;
        }
      }
    }

    return scheduledCount;
  }
}
