import 'dart:async';
import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../core/config.dart';
import '../models/models.dart';
import '../services/api_service.dart';
import '../services/notification_service.dart';

class CampusProvider extends ChangeNotifier {
  static const _tokenKey = 'campuspulse_auth_token';
  static const _baseUrlKey = 'campuspulse_api_base_url';
  static const _alert24hKey = 'campuspulse_alert_24h';
  static const _alert1hKey = 'campuspulse_alert_1h';
  static const _alert15mKey = 'campuspulse_alert_15m';

  late ApiService _api;
  Timer? _pollTimer;

  bool isInitializing = true;
  bool isLoading = false;
  String? errorMessage;

  String baseUrl = AppConfig.defaultBaseUrl;
  String? token;
  UserProfile? user;
  bool isAdmin = false;
  bool geminiConfigured = false;

  List<CampusEvent> events = [];
  List<String> categories = [];
  List<CampusNotice> notices = [];
  List<DeadlineItem> deadlines = [];
  List<TimelineItem> timeline = [];
  List<AppNotification> notifications = [];

  bool alert24h = true;
  bool alert1h = true;
  bool alert15m = true;
  int scheduledAlertCount = 0;

  CampusProvider() {
    _api = ApiService(baseUrl: baseUrl);
    _init();
  }

  int get unreadNotificationCount => notifications.where((n) => n.unread).length;

  Future<void> _init() async {
    final prefs = await SharedPreferences.getInstance();
    baseUrl = prefs.getString(_baseUrlKey) ?? AppConfig.defaultBaseUrl;
    token = prefs.getString(_tokenKey);
    alert24h = prefs.getBool(_alert24hKey) ?? true;
    alert1h = prefs.getBool(_alert1hKey) ?? true;
    alert15m = prefs.getBool(_alert15mKey) ?? true;

    _api = ApiService(baseUrl: baseUrl, authToken: token);

    if (token != null && token!.isNotEmpty) {
      await refreshData(quiet: true);
      _startPolling();
    }

    isInitializing = false;
    notifyListeners();
  }

  void _startPolling() {
    _pollTimer?.cancel();
    _pollTimer = Timer.periodic(const Duration(seconds: 60), (_) {
      refreshData(quiet: true);
    });
  }

  Future<void> setBaseUrl(String newUrl) async {
    final cleaned = newUrl.trim();
    if (cleaned.isEmpty) return;
    baseUrl = cleaned;
    _api.baseUrl = cleaned;
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_baseUrlKey, cleaned);
    notifyListeners();
  }

  Future<void> login({
    String? email,
    String? password,
    String? passcode,
  }) async {
    isLoading = true;
    errorMessage = null;
    notifyListeners();

    try {
      final result = await _api.login(email: email, password: password, passcode: passcode);
      token = result.token;
      user = result.user;
      _api.authToken = token;

      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(_tokenKey, token!);

      await refreshData(quiet: true);
      _startPolling();
    } catch (e) {
      errorMessage = e.toString();
      rethrow;
    } finally {
      isLoading = false;
      notifyListeners();
    }
  }

  Future<void> register({
    required String name,
    required String email,
    required String password,
    required String studentId,
    required String department,
    required String year,
  }) async {
    isLoading = true;
    errorMessage = null;
    notifyListeners();

    try {
      final result = await _api.register(
        name: name,
        email: email,
        password: password,
        studentId: studentId,
        department: department,
        year: year,
      );
      token = result.token;
      user = result.user;
      _api.authToken = token;

      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(_tokenKey, token!);

      await refreshData(quiet: true);
      _startPolling();
    } catch (e) {
      errorMessage = e.toString();
      rethrow;
    } finally {
      isLoading = false;
      notifyListeners();
    }
  }

  Future<void> logout() async {
    _pollTimer?.cancel();
    await _api.logout();
    token = null;
    user = null;
    _api.authToken = null;
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_tokenKey);
    notifyListeners();
  }

  Future<void> refreshData({bool quiet = false}) async {
    if (!quiet) {
      isLoading = true;
      errorMessage = null;
      notifyListeners();
    }

    try {
      final data = await _api.fetchBootstrap();
      events = data.events;
      categories = data.categories;
      notices = data.notices;
      deadlines = data.deadlines;
      timeline = data.timeline;
      notifications = data.notifications;
      user = data.user ?? user;
      isAdmin = data.isAdmin;
      geminiConfigured = data.geminiConfigured;

      if (user?.pushDeadlines ?? true) {
        await NotificationService.instance.notifyNewServerAlerts(notifications);
        scheduledAlertCount = await NotificationService.instance.scheduleDeadlineAlerts(
          deadlines,
          enabled: user?.pushDeadlines ?? true,
          alert24h: alert24h,
          alert1h: alert1h,
          alert15m: alert15m,
        );
      }
    } catch (e) {
      if (!quiet) errorMessage = e.toString();
    } finally {
      if (!quiet) isLoading = false;
      notifyListeners();
    }
  }

  Future<void> toggleEventRegistration(CampusEvent event) async {
    if (event.registered) {
      await _api.unregisterFromEvent(event.id);
    } else {
      await _api.registerForEvent(event.id);
    }
    await refreshData(quiet: true);
  }

  Future<void> toggleEventSave(CampusEvent event) async {
    await _api.toggleSaveEvent(event.id);
    await refreshData(quiet: true);
  }

  Future<void> markNotificationRead(String id) async {
    notifications = await _api.markNotificationRead(id);
    notifyListeners();
  }

  Future<void> markAllNotificationsRead() async {
    notifications = await _api.markAllNotificationsRead();
    notifyListeners();
  }

  Future<void> runSmartReminders() async {
    notifications = await _api.runSmartReminders();
    await NotificationService.instance.notifyNewServerAlerts(notifications);
    notifyListeners();
  }

  Future<void> updateAlertPreferences({
    bool? pushDeadlines,
    bool? emailNotifications,
    bool? a24h,
    bool? a1h,
    bool? a15m,
  }) async {
    final prefs = await SharedPreferences.getInstance();
    if (a24h != null) {
      alert24h = a24h;
      await prefs.setBool(_alert24hKey, a24h);
    }
    if (a1h != null) {
      alert1h = a1h;
      await prefs.setBool(_alert1hKey, a1h);
    }
    if (a15m != null) {
      alert15m = a15m;
      await prefs.setBool(_alert15mKey, a15m);
    }

    if (pushDeadlines != null || emailNotifications != null) {
      await _api.updateProfile(
        pushDeadlines: pushDeadlines,
        emailNotifications: emailNotifications,
      );
      await refreshData(quiet: true);
    } else {
      scheduledAlertCount = await NotificationService.instance.scheduleDeadlineAlerts(
        deadlines,
        enabled: user?.pushDeadlines ?? true,
        alert24h: alert24h,
        alert1h: alert1h,
        alert15m: alert15m,
      );
      notifyListeners();
    }
  }

  Future<String> askAssistant(String message) => _api.askAssistant(message);

  @override
  void dispose() {
    _pollTimer?.cancel();
    super.dispose();
  }
}
