import 'package:flutter/foundation.dart';
import 'dart:convert';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:mentorx/config/constants.dart';

class StorageService {
  static final StorageService _instance = StorageService._internal();
  factory StorageService() => _instance;
  StorageService._internal();

  // PERBAIKAN: Tambahkan AndroidOptions
  final FlutterSecureStorage _secureStorage = const FlutterSecureStorage(
    aOptions: AndroidOptions(
      encryptedSharedPreferences: true,
    ),
  );

  late SharedPreferences _prefs;
  bool _isInitialized = false;

  Future<void> init() async {
    if (!_isInitialized) {
      _prefs = await SharedPreferences.getInstance();
      _isInitialized = true;
      debugPrint('📦 StorageService initialized');
    }
  }

  // Token Management - PERBAIKAN: Tambahkan error handling
  Future<void> saveToken(String token) async {
    if (!_isInitialized) await init();
    try {
      // Simpan ke secure storage
      await _secureStorage.write(key: AppConstants.tokenKey, value: token);

      // Juga simpan ke SharedPreferences sebagai fallback
      await _prefs.setString('${AppConstants.tokenKey}_fallback', token);
    } catch (e) {
      // Jika secure storage error, simpan ke SharedPreferences saja
      await _prefs.setString('${AppConstants.tokenKey}_fallback', token);
    }
  }

  Future<String?> getToken() async {
    if (!_isInitialized) await init();
    try {
      // Coba ambil dari secure storage
      String? token = await _secureStorage.read(key: AppConstants.tokenKey);

      // Jika tidak ada di secure storage, coba dari fallback
      if (token == null || token.isEmpty) {
        token = _prefs.getString('${AppConstants.tokenKey}_fallback');
      }

      return token;
    } catch (e) {
      // Jika error, ambil dari fallback
      return _prefs.getString('${AppConstants.tokenKey}_fallback');
    }
  }

  Future<void> deleteToken() async {
    if (!_isInitialized) await init();
    await _secureStorage.delete(key: AppConstants.tokenKey);
    await _prefs.remove('${AppConstants.tokenKey}_fallback');
  }

  // User Data Management
  Future<void> saveUserData(String userData) async {
    if (!_isInitialized) await init();
    await _prefs.setString(AppConstants.userKey, userData);
  }

  Future<String?> getUserData() async {
    if (!_isInitialized) await init();
    return _prefs.getString(AppConstants.userKey);
  }

  Future<void> deleteUserData() async {
    if (!_isInitialized) await init();
    await _prefs.remove(AppConstants.userKey);
  }

  // General Storage
  Future<void> saveString(String key, String value) async {
    await _prefs.setString(key, value);
  }

  Future<String?> getString(String key) async {
    return _prefs.getString(key);
  }

  Future<void> saveBool(String key, bool value) async {
    await _prefs.setBool(key, value);
  }

  Future<bool?> getBool(String key) async {
    return _prefs.getBool(key);
  }

  Future<void> saveInt(String key, int value) async {
    await _prefs.setInt(key, value);
  }

  Future<int?> getInt(String key) async {
    return _prefs.getInt(key);
  }

  Future<void> saveDouble(String key, double value) async {
    await _prefs.setDouble(key, value);
  }

  Future<double?> getDouble(String key) async {
    return _prefs.getDouble(key);
  }

  Future<void> saveStringList(String key, List<String> value) async {
    await _prefs.setStringList(key, value);
  }

  Future<List<String>?> getStringList(String key) async {
    return _prefs.getStringList(key);
  }

  Future<void> remove(String key) async {
    await _prefs.remove(key);
  }

  Future<void> clearAll() async {
    if (!_isInitialized) await init();
    try {
      await _secureStorage.deleteAll();
    } catch (e) {
      // Ignore error
    }
    await _prefs.clear();
  }

  // Check if user is logged in
  Future<bool> isLoggedIn() async {
    if (!_isInitialized) await init();
    final token = await getToken();
    final userData = await getUserData();
    return token != null &&
        token.isNotEmpty &&
        userData != null &&
        userData.isNotEmpty;
  }

  // Attendance specific storage
  Future<void> saveLastAttendanceDate(DateTime date) async {
    await saveString('last_attendance_date', date.toIso8601String());
  }

  Future<DateTime?> getLastAttendanceDate() async {
    final dateString = await getString('last_attendance_date');
    if (dateString != null) {
      return DateTime.parse(dateString);
    }
    return null;
  }

  Future<void> saveAttendanceSession(String session) async {
    await saveString('last_attendance_session', session);
  }

  Future<String?> getAttendanceSession() async {
    return await getString('last_attendance_session');
  }

  // Settings storage
  Future<void> saveNotificationEnabled(bool enabled) async {
    await saveBool('notifications_enabled', enabled);
  }

  Future<bool> getNotificationEnabled() async {
    return await getBool('notifications_enabled') ?? true;
  }

  Future<void> saveAutoLoginEnabled(bool enabled) async {
    await saveBool('auto_login_enabled', enabled);
  }

  Future<bool> getAutoLoginEnabled() async {
    return await getBool('auto_login_enabled') ?? true;
  }

  // Cache storage for offline data
  Future<void> saveCache(String key, Map<String, dynamic> data) async {
    await saveString('cache_$key', json.encode(data));
  }

  Future<Map<String, dynamic>?> getCache(String key) async {
    final data = await getString('cache_$key');
    if (data != null) {
      return json.decode(data) as Map<String, dynamic>;
    }
    return null;
  }

  Future<void> clearCache(String key) async {
    await remove('cache_$key');
  }

  // First launch check
  Future<bool> isFirstLaunch() async {
    final launched = await getBool('app_launched');
    if (launched == null) {
      await saveBool('app_launched', true);
      return true;
    }
    return false;
  }

  // Theme preference
  Future<void> saveThemeMode(String themeMode) async {
    await saveString('theme_mode', themeMode);
  }

  Future<String?> getThemeMode() async {
    return await getString('theme_mode');
  }

  // Language preference
  Future<void> saveLanguage(String languageCode) async {
    await saveString('language', languageCode);
  }

  Future<String?> getLanguage() async {
    return await getString('language');
  }
}

