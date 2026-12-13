import 'dart:io' show Platform;
import 'package:flutter/foundation.dart' show kIsWeb;

class AppConfig {
  /// Default CampusPulse Express API base URL.
  /// Android Emulator routes host localhost to 10.0.2.2; iOS/Desktop use 127.0.0.1.
  static String get defaultBaseUrl {
    if (kIsWeb) return 'http://127.0.0.1:3001';
    if (Platform.isAndroid) return 'http://10.0.2.2:3001';
    return 'http://127.0.0.1:3001';
  }
}
