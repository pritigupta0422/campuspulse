import 'dart:convert';
import 'package:http/http.dart' as http;
import '../models/models.dart';

class ApiException implements Exception {
  final String message;
  final int? statusCode;

  ApiException(this.message, [this.statusCode]);

  @override
  String toString() => message;
}

class ApiService {
  String baseUrl;
  String? authToken;

  ApiService({required this.baseUrl, this.authToken});

  Map<String, String> get _headers => {
        'Content-Type': 'application/json',
        if (authToken != null && authToken!.isNotEmpty)
          'Authorization': 'Bearer $authToken',
      };

  Uri _uri(String path) => Uri.parse('${baseUrl.replaceAll(RegExp(r'/+$'), '')}$path');

  Future<Map<String, dynamic>> _decodeResponse(http.Response res) async {
    final bodyText = res.body.trim();
    Map<String, dynamic> jsonMap = {};
    if (bodyText.isNotEmpty) {
      try {
        final decoded = jsonDecode(bodyText);
        if (decoded is Map<String, dynamic>) {
          jsonMap = decoded;
        }
      } catch (_) {
        throw ApiException('Server returned non-JSON response (${res.statusCode})', res.statusCode);
      }
    }

    if (res.statusCode < 200 || res.statusCode >= 300) {
      final err = jsonMap['error']?.toString() ?? 'Request failed (${res.statusCode})';
      throw ApiException(err, res.statusCode);
    }
    return jsonMap;
  }

  Future<({String token, UserProfile user})> login({
    String? email,
    String? password,
    String? passcode,
  }) async {
    final res = await http
        .post(
          _uri('/api/auth/login'),
          headers: _headers,
          body: jsonEncode({
            if (email != null) 'email': email,
            if (password != null) 'password': password,
            if (passcode != null) 'passcode': passcode,
          }),
        )
        .timeout(const Duration(seconds: 12));

    final data = await _decodeResponse(res);
    return (
      token: data['token'].toString(),
      user: UserProfile.fromJson(data['user'] as Map<String, dynamic>),
    );
  }

  Future<({String token, UserProfile user})> register({
    required String name,
    required String email,
    required String password,
    required String studentId,
    required String department,
    required String year,
  }) async {
    final res = await http
        .post(
          _uri('/api/auth/register'),
          headers: _headers,
          body: jsonEncode({
            'name': name,
            'email': email,
            'password': password,
            'studentId': studentId,
            'department': department,
            'year': year,
          }),
        )
        .timeout(const Duration(seconds: 12));

    final data = await _decodeResponse(res);
    return (
      token: data['token'].toString(),
      user: UserProfile.fromJson(data['user'] as Map<String, dynamic>),
    );
  }

  Future<void> logout() async {
    try {
      await http.post(_uri('/api/auth/logout'), headers: _headers).timeout(const Duration(seconds: 6));
    } catch (_) {}
  }

  Future<BootstrapData> fetchBootstrap() async {
    final res = await http
        .get(_uri('/api/bootstrap'), headers: _headers)
        .timeout(const Duration(seconds: 12));
    final data = await _decodeResponse(res);
    return BootstrapData.fromJson(data);
  }

  Future<void> registerForEvent(String eventId) async {
    final res = await http
        .post(_uri('/api/events/$eventId/register'), headers: _headers, body: jsonEncode({}))
        .timeout(const Duration(seconds: 10));
    await _decodeResponse(res);
  }

  Future<void> unregisterFromEvent(String eventId) async {
    final res = await http
        .delete(_uri('/api/events/$eventId/register'), headers: _headers)
        .timeout(const Duration(seconds: 10));
    await _decodeResponse(res);
  }

  Future<void> toggleSaveEvent(String eventId) async {
    final res = await http
        .post(_uri('/api/events/$eventId/save'), headers: _headers, body: jsonEncode({}))
        .timeout(const Duration(seconds: 10));
    await _decodeResponse(res);
  }

  Future<List<AppNotification>> markNotificationRead(String id) async {
    final res = await http
        .post(_uri('/api/notifications/$id/read'), headers: _headers)
        .timeout(const Duration(seconds: 10));
    final data = await _decodeResponse(res);
    return (data['notifications'] as List<dynamic>? ?? const [])
        .map((e) => AppNotification.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  Future<List<AppNotification>> markAllNotificationsRead() async {
    final res = await http
        .post(_uri('/api/notifications/read-all'), headers: _headers)
        .timeout(const Duration(seconds: 10));
    final data = await _decodeResponse(res);
    return (data['notifications'] as List<dynamic>? ?? const [])
        .map((e) => AppNotification.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  Future<void> updateProfile({
    bool? emailNotifications,
    bool? pushDeadlines,
    String? department,
    String? year,
  }) async {
    final res = await http
        .put(
          _uri('/api/profile'),
          headers: _headers,
          body: jsonEncode({
            if (emailNotifications != null) 'emailNotifications': emailNotifications,
            if (pushDeadlines != null) 'pushDeadlines': pushDeadlines,
            if (department != null) 'department': department,
            if (year != null) 'year': year,
          }),
        )
        .timeout(const Duration(seconds: 10));
    await _decodeResponse(res);
  }

  Future<List<AppNotification>> runSmartReminders() async {
    final res = await http
        .post(_uri('/api/ai/reminders/run'), headers: _headers)
        .timeout(const Duration(seconds: 20));
    final data = await _decodeResponse(res);
    return (data['notifications'] as List<dynamic>? ?? const [])
        .map((e) => AppNotification.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  Future<String> askAssistant(String message) async {
    final res = await http
        .post(
          _uri('/api/ai/assistant'),
          headers: _headers,
          body: jsonEncode({'message': message}),
        )
        .timeout(const Duration(seconds: 25));
    final data = await _decodeResponse(res);
    return (data['reply'] ?? data['answer'] ?? 'No response received.').toString();
  }
}
