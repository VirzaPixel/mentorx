import 'package:flutter/widgets.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mentorx/services/storage_service.dart';
import 'package:mentorx/services/api_service.dart';
import 'package:mentorx/models/user_model.dart';

// ============ PROVIDERS ============

final storageServiceProvider = Provider<StorageService>((ref) {
  return StorageService();
});

final apiServiceProvider = FutureProvider<ApiService>((ref) async {
  final storageService = ref.read(storageServiceProvider);
  await storageService.init();
  return await ApiService.create();
});

final tokenProvider = FutureProvider<String?>((ref) async {
  final storageService = ref.read(storageServiceProvider);
  await storageService.init();
  return await storageService.getToken();
});

// ============ AUTH PROVIDER ============

final authStateProvider = NotifierProvider<AuthNotifier, AuthState>(
  AuthNotifier.new,
);

class AuthState {
  final User? user;
  final bool isLoading;
  final String? error;
  final bool isAuthenticated;

  AuthState({
    this.user,
    this.isLoading = false,
    this.error,
    required this.isAuthenticated,
  });

  AuthState copyWith({
    User? user,
    bool? isLoading,
    String? error,
    bool? isAuthenticated,
    bool clearError = false,
  }) {
    return AuthState(
      user: user ?? this.user,
      isLoading: isLoading ?? this.isLoading,
      error: clearError ? null : (error ?? this.error),
      isAuthenticated: isAuthenticated ?? this.isAuthenticated,
    );
  }
}

class AuthNotifier extends Notifier<AuthState> {
  late StorageService _storageService;

  @override
  AuthState build() {
    _storageService = ref.read(storageServiceProvider);

    // Gunakan Future.microtask agar inisialisasi berjalan setelah build selesai
    // dan pastikan StorageService sudah diinit
    Future.microtask(() async {
      await _storageService.init();
      await _loadUser();
    });

    return AuthState(
      user: null,
      isLoading: true,
      error: null,
      isAuthenticated: false,
    );
  }

  Future<void> _loadUser() async {
    debugPrint('📱 Loading user from storage...');
    try {
      // Pastikan storage diisialisasi
      await _storageService.init();
      final userData = await _storageService.getUserData();
      final token = await _storageService.getToken();

      debugPrint('🔑 Token available: ${token != null && token.isNotEmpty}');

      User? user;
      if (userData != null && userData.isNotEmpty) {
        try {
          user = User.fromString(userData);
          debugPrint('✅ Basic user loaded: ${user.email}');

          if (token != null && token.isNotEmpty) {
            try {
              final apiService = await ref.read(apiServiceProvider.future);
              final fullProfile = await apiService.getProfile();

              debugPrint('🎯 Full profile loaded on app start:');
              debugPrint('📝 NIS: ${fullProfile.nis}');
              debugPrint('📝 Major: ${fullProfile.majorName}');

              state = state.copyWith(
                user: fullProfile,
                isLoading: false,
                isAuthenticated: true,
              );

              debugPrint('✅ Auth state loaded with full profile');
              return;
            } catch (profileError) {
              debugPrint(
                  '⚠️ Failed to load full profile, using basic: $profileError');
            }
          }
        } catch (e) {
          debugPrint('❌ User data corrupt: $e');
          await _storageService.deleteUserData();
          user = null;
        }
      }

      final hasValidToken = token != null && token.isNotEmpty;

      state = state.copyWith(
        user: user,
        isLoading: false,
        isAuthenticated: user != null && hasValidToken,
      );

      debugPrint(
          '✅ Auth state loaded - isAuthenticated: ${state.isAuthenticated}');
    } catch (e) {
      debugPrint('❌ Failed to load user: $e');
      state = state.copyWith(
        isLoading: false,
        error: 'Gagal memuat data pengguna',
        isAuthenticated: false,
      );
    }
  }

  Future<void> login(String email, String password) async {
    debugPrint('🔐 Starting login for: $email');
    state = state.copyWith(isLoading: true, clearError: true);

    try {
      final apiService = await ref.read(apiServiceProvider.future);
      final response = await apiService.login(
        email: email,
        password: password,
      );

      debugPrint('📡 Login response - success: ${response.success}');

      if (response.success && response.data != null) {
        await Future.delayed(const Duration(milliseconds: 500));

        try {
          final fullProfile = await apiService.getProfile();

          debugPrint('🎯 Full profile data:');
          debugPrint('📝 NIS: ${fullProfile.nis}');
          debugPrint('📝 Major: ${fullProfile.majorName}');
          debugPrint('📝 Full User JSON: ${fullProfile.toJson()}');

          state = state.copyWith(
            user: fullProfile,
            isLoading: false,
            isAuthenticated: true,
          );

          debugPrint('✅ Login successful with full profile data');
        } catch (profileError) {
          debugPrint(
              '⚠️ Failed to get full profile, using basic data: $profileError');

          final userData = await _storageService.getUserData();
          if (userData != null && userData.isNotEmpty) {
            final user = User.fromString(userData);

            state = state.copyWith(
              user: user,
              isLoading: false,
              isAuthenticated: true,
            );

            debugPrint('⚠️ Using basic user data: ${user.email}');
          } else {
            throw Exception('User data not found');
          }
        }
      } else {
        debugPrint('❌ Login failed: ${response.message}');
        state = state.copyWith(
          isLoading: false,
          error: response.message.isNotEmpty
              ? response.message
              : 'Login gagal. Silakan coba lagi.',
          isAuthenticated: false,
        );
      }
    } catch (e) {
      debugPrint('❌ Login error: $e');
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
        isAuthenticated: false,
      );
      rethrow;
    }
  }

  Future<void> logout() async {
    debugPrint('🚪 Logging out...');
    state = state.copyWith(isLoading: true);

    try {
      final apiService = await ref.read(apiServiceProvider.future);
      await apiService.logout();
    } catch (e) {
      debugPrint('⚠️ Server logout error (ignored): $e');
    } finally {
      await _storageService.clearAll();

      state = AuthState(
        user: null,
        isLoading: false,
        error: null,
        isAuthenticated: false,
      );

      debugPrint('✅ Logged out successfully');
    }
  }

  void clearError() {
    if (state.error != null) {
      state = state.copyWith(clearError: true);
      debugPrint('🧹 Error cleared');
    }
  }

  Future<void> refreshProfile() async {
    debugPrint('🔄 Refreshing profile...');
    try {
      final apiService = await ref.read(apiServiceProvider.future);
      final user = await apiService.getProfile();

      state = state.copyWith(
        user: user,
        isAuthenticated: true,
      );

      debugPrint('✅ Profile refreshed');
    } catch (e) {
      debugPrint('❌ Profile refresh error: $e');

      final token = await _storageService.getToken();
      if (token == null || token.isEmpty) {
        debugPrint('🚪 Token invalid, logging out');
        await logout();
      } else {
        state = state.copyWith(
          error: 'Gagal memperbarui profil: ${e.toString()}',
        );
      }
    }
  }

  void updateUser(User user) {
    state = state.copyWith(user: user);
    debugPrint('✅ User updated locally');
  }
}

// ============ SELECTORS ============

final currentUserProvider = Provider<User?>((ref) {
  return ref.watch(authStateProvider).user;
});

final isAuthenticatedProvider = Provider<bool>((ref) {
  return ref.watch(authStateProvider).isAuthenticated;
});

final authIsLoadingProvider = Provider<bool>((ref) {
  return ref.watch(authStateProvider).isLoading;
});

final authErrorProvider = Provider<String?>((ref) {
  return ref.watch(authStateProvider).error;
});
