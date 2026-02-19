import 'package:flutter_dotenv/flutter_dotenv.dart';

class AppConstants {
  // API Configuration
  static String get baseUrl {
    try {
      return dotenv.env['BASE_URL'] ?? '';
    } catch (_) {
      return '';
    }
  }

  static const String loginEndpoint = '/api/auth/login';
  static const int connectTimeout = 60000; // 1 menit
  static const int receiveTimeout = 300000; // 5 menit untuk upload foto besar

  // Storage Keys
  static const String tokenKey = 'auth_token';
  static const String userKey = 'user_data';
  static const String fcmTokenKey = 'fcm_token';

  // App Constants
  static const String appName = 'MentorX';
  static const String appVersion = '1.0.0';

  // Date Formats
  static const String dateFormat = 'dd MMMM yyyy';
  static const String timeFormat = 'HH:mm';
  static const String dateTimeFormat = 'dd/MM/yyyy HH:mm';

  // Validation
  static const int maxDescriptionLength = 1000;
  static const int maxActivityLength = 500;
}
