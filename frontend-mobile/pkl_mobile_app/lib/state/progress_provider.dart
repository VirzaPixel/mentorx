import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mentorx/models/progress_model.dart';
import 'auth_provider.dart'; // Import untuk dapatkan apiServiceProvider

// ============ PROGRESS PROVIDER ============

final progressProvider = NotifierProvider<ProgressNotifier, ProgressState>(
  ProgressNotifier.new,
);

class ProgressState {
  final ProgressTracking? progress;
  final bool isLoading;
  final String? error;

  ProgressState({
    this.progress,
    this.isLoading = false,
    this.error,
  });

  ProgressState copyWith({
    ProgressTracking? progress,
    bool? isLoading,
    String? error,
  }) {
    return ProgressState(
      progress: progress ?? this.progress,
      isLoading: isLoading ?? this.isLoading,
      error: error ?? this.error,
    );
  }
}

class ProgressNotifier extends Notifier<ProgressState> {
  @override
  ProgressState build() {
    return ProgressState();
  }

  Future<void> loadProgress({bool forceRefresh = false}) async {
    if (state.isLoading) return;
    
    if (!forceRefresh && state.progress != null) return;
    
    state = state.copyWith(isLoading: true, error: null);
    
    try {
      final apiService = await ref.read(apiServiceProvider.future);
      final progress = await apiService.getMyProgress();
      
      state = state.copyWith(
        progress: progress,
        isLoading: false,
      );
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
    }
  }

  void clearError() {
    state = state.copyWith(error: null);
  }
}

// ============ SELECTORS ============

final progressTrackingProvider = Provider<ProgressTracking?>((ref) {
  return ref.watch(progressProvider).progress;
});
