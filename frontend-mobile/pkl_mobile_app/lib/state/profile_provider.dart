// state/profile_provider.dart
import 'package:flutter/widgets.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mentorx/models/user_model.dart';
import 'package:mentorx/state/auth_provider.dart';

// State untuk profile
class ProfileState {
  final User? user;
  final bool isLoading;
  final String? error;
  final bool hasData;

  ProfileState({
    this.user,
    this.isLoading = false,
    this.error,
    this.hasData = false,
  });

  ProfileState copyWith({
    User? user,
    bool? isLoading,
    String? error,
    bool? hasData,
    bool clearError = false,
  }) {
    return ProfileState(
      user: user ?? this.user,
      isLoading: isLoading ?? this.isLoading,
      error: clearError ? null : (error ?? this.error),
      hasData: hasData ?? this.hasData,
    );
  }
}

// Provider untuk profile
final profileProvider = NotifierProvider<ProfileNotifier, ProfileState>(
  ProfileNotifier.new,
);

class ProfileNotifier extends Notifier<ProfileState> {
  @override
  ProfileState build() {
    return ProfileState();
  }

  Future<void> loadProfile({bool forceRefresh = false}) async {
    // Jika sudah ada data dan tidak force refresh, return
    if (state.hasData && !forceRefresh) return;

    debugPrint('🔄 Loading profile from API...');
    state = state.copyWith(isLoading: true, clearError: true);

    try {
      final apiService = await ref.read(apiServiceProvider.future);
      final user = await apiService.getProfile(); // Ini akan fetch data lengkap dari /api/profile
      
      debugPrint('✅ Profile loaded: ${user.email} | NIS: ${user.nis}');
      
      state = state.copyWith(
        user: user,
        isLoading: false,
        hasData: true,
      );

      // Update juga di auth provider jika diperlukan
      final authState = ref.read(authStateProvider);
      if (authState.user != null) {
        ref.read(authStateProvider.notifier).updateUser(user);
      }

    } catch (e) {
      debugPrint('❌ Failed to load profile: $e');
      state = state.copyWith(
        isLoading: false,
        error: 'Gagal memuat profil: ${e.toString()}',
      );
    }
  }

  Future<void> refreshProfile() async {
    return loadProfile(forceRefresh: true);
  }

  void updateLocalUser(User user) {
    state = state.copyWith(user: user);
  }

  void clearProfile() {
    state = ProfileState();
  }
}

// Selector untuk memudahkan akses
final currentProfileProvider = Provider<User?>((ref) {
  return ref.watch(profileProvider).user;
});

final profileNISProvider = Provider<String?>((ref) {
  final user = ref.watch(profileProvider).user;
  return user?.nis;
});

final profileIsLoadingProvider = Provider<bool>((ref) {
  return ref.watch(profileProvider).isLoading;
});
