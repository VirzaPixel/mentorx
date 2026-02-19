import 'package:flutter/foundation.dart';
import 'package:mentorx/services/api_service.dart';
import 'package:mentorx/services/storage_service.dart';
import 'package:mentorx/models/user_model.dart';

class AuthService {
  final StorageService _storageService;
  User? _currentUser;

  AuthService({required StorageService storageService}) 
    : _storageService = storageService;

  User? get currentUser => _currentUser;
  bool get isLoggedIn => _currentUser != null;

  Future<void> initialize() async {
    await _loadUserFromStorage();
  }

  Future<void> _loadUserFromStorage() async {
    try {
      final userData = await _storageService.getUserData();
      if (userData != null) {
        _currentUser = User.fromString(userData);
      }
    } catch (e) {
      debugPrint('Error loading user from storage: $e');
      await logout();
    }
  }

  Future<ApiResponse<Map<String, dynamic>>> login({
    required String email,
    required String password,
  }) async {
    // Login dilakukan langsung melalui ApiService
    // AuthService hanya untuk manage state user lokal
    return ApiResponse<Map<String, dynamic>>(
      success: false,
      message: 'Use ApiService.login() instead',
      data: null,
    );
  }

  Future<void> logout() async {
    _currentUser = null;
    await _storageService.clearAll();
  }

  Future<User?> getStoredUser() async {
    try {
      final userData = await _storageService.getUserData();
      if (userData != null) {
        return User.fromString(userData);
      }
    } catch (e) {
      debugPrint('Error getting stored user: $e');
    }
    return null;
  }

  void setUser(User user) {
    _currentUser = user;
  }

  void clearUser() {
    _currentUser = null;
  }

  Future<void> saveUser(User user) async {
    _currentUser = user;
    await _storageService.saveUserData(user.toRawJson());
  }
}

