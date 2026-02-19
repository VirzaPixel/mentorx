import 'package:flutter/foundation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mentorx/models/attendance_model.dart';
import 'auth_provider.dart'; // Import untuk dapatkan apiServiceProvider

// ============ ATTENDANCE PROVIDER ============

final attendanceProvider =
    NotifierProvider<AttendanceNotifier, AttendanceState>(
  AttendanceNotifier.new,
);

class AttendanceState {
  final List<Attendance> attendances;
  final bool isLoading;
  final String? error;
  final DateTime? selectedDate;

  AttendanceState({
    this.attendances = const [],
    this.isLoading = false,
    this.error,
    this.selectedDate,
  });

  AttendanceState copyWith({
    List<Attendance>? attendances,
    bool? isLoading,
    String? error,
    DateTime? selectedDate,
  }) {
    return AttendanceState(
      attendances: attendances ?? this.attendances,
      isLoading: isLoading ?? this.isLoading,
      error: error ?? this.error,
      selectedDate: selectedDate ?? this.selectedDate,
    );
  }

  // Ambil semua absensi hari ini (bisa lebih dari satu)
  List<Attendance> get todayAttendances {
    final now = DateTime.now();
    final today = DateTime(now.year, now.month, now.day);

    return attendances.where((attendance) {
      final attendanceDate = DateTime(
        attendance.date.year,
        attendance.date.month,
        attendance.date.day,
      );
      return attendanceDate.isAtSameMomentAs(today);
    }).toList();
  }

  // Ambil absensi terakhir hari ini
  Attendance? get latestTodayAttendance {
    final todayAttendances = this.todayAttendances;
    if (todayAttendances.isEmpty) return null;

    // Urutkan berdasarkan waktu (terbaru di atas)
    todayAttendances.sort((a, b) => b.date.compareTo(a.date));
    return todayAttendances.first;
  }

  bool get hasAttendedToday => todayAttendances.isNotEmpty;

  // Hitung statistik
  int get todayAttendancesCount => todayAttendances.length;

  int get morningAttendancesCount {
    return attendances.where((a) => a.morningCheckIn != null).length;
  }

  int get afternoonAttendancesCount {
    return attendances.where((a) => a.afternoonCheckIn != null).length;
  }
}

class AttendanceNotifier extends Notifier<AttendanceState> {
  @override
  AttendanceState build() {
    return AttendanceState();
  }

  Future<void> loadAttendances() async {
    if (state.isLoading) return;

    debugPrint('🔄 [PROVIDER] AttendanceNotifier.loadAttendances() called');

    state = state.copyWith(isLoading: true, error: null);

    try {
      debugPrint('🔄 [PROVIDER] Getting apiService...');
      final apiService = await ref.read(apiServiceProvider.future);
      debugPrint('✅ [PROVIDER] Got apiService');

      debugPrint('🔄 [PROVIDER] Calling apiService.getMyAttendances()...');
      final attendances = await apiService.getMyAttendances();

      debugPrint('✅ [PROVIDER] Received ${attendances.length} attendances');

      state = state.copyWith(
        attendances: attendances,
        isLoading: false,
      );

      debugPrint(
          '✅ [PROVIDER] Attendance state updated with ${attendances.length} items');
    } catch (e, stackTrace) {
      debugPrint('❌ [PROVIDER] Error in loadAttendances: $e');
      debugPrint('❌ [PROVIDER] Stack trace: $stackTrace');

      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
    }
  }

  Future<Attendance> createAttendance(AttendanceCreateRequest request) async {
    debugPrint('🔄 Creating attendance...');
    state = state.copyWith(isLoading: true, error: null);

    try {
      final apiService = await ref.read(apiServiceProvider.future);

      // Pastikan request memiliki waktu yang benar
      final requestWithTime = AttendanceCreateRequest(
        date: request.date,
        majorId: request.majorId,
        notes: request.notes,
        photoPath: request.photoPath,
        photo: request.photo,
        time: request.time,
        type: request.type,
      );

      debugPrint('🔄 Sending attendance creation request...');
      final newAttendance = await apiService.createAttendance(requestWithTime);
      debugPrint('✅ Attendance created: ${newAttendance.id}');

      // If we already have attendance for this day (duplicate check handled by backend usually,
      // but here we might get updated object if backend merges updates),
      // we should probably replace the existing one in list instead of adding new one if ID matches.
      // But for simplicity, let's reload list or replace if ID exists.

      final updatedList = [
        for (final a in state.attendances)
          if (a.id == newAttendance.id) newAttendance else a
      ];

      if (!updatedList.contains(newAttendance)) {
        updatedList.insert(0, newAttendance); // Add if not replaced
      }

      state = state.copyWith(
        attendances: updatedList,
        isLoading: false,
      );

      return newAttendance;
    } catch (e) {
      debugPrint('❌ Error creating attendance: $e');
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
      rethrow;
    }
  }

  Future<void> updateAttendance(int id, Map<String, dynamic> data) async {
    state = state.copyWith(isLoading: true, error: null);

    try {
      final apiService = await ref.read(apiServiceProvider.future);
      final updatedAttendance = await apiService.updateAttendance(id, data);

      final updatedAttendances = state.attendances.map((attendance) {
        return attendance.id == id ? updatedAttendance : attendance;
      }).toList();

      state = state.copyWith(
        attendances: updatedAttendances,
        isLoading: false,
      );
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
      rethrow;
    }
  }

  Future<void> deleteAttendance(int id) async {
    state = state.copyWith(isLoading: true, error: null);

    try {
      final apiService = await ref.read(apiServiceProvider.future);
      await apiService.deleteAttendance(id);

      final updatedAttendances =
          state.attendances.where((attendance) => attendance.id != id).toList();

      state = state.copyWith(
        attendances: updatedAttendances,
        isLoading: false,
      );
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
      rethrow;
    }
  }

  void selectDate(DateTime date) {
    state = state.copyWith(selectedDate: date);
  }

  void clearError() {
    state = state.copyWith(error: null);
  }
}

// ============ SELECTORS ============

final todayAttendancesProvider = Provider<List<Attendance>>((ref) {
  return ref.watch(attendanceProvider).todayAttendances;
});

final latestTodayAttendanceProvider = Provider<Attendance?>((ref) {
  return ref.watch(attendanceProvider).latestTodayAttendance;
});

final hasAttendedTodayProvider = Provider<bool>((ref) {
  return ref.watch(attendanceProvider).hasAttendedToday;
});

final attendancesListProvider = Provider<List<Attendance>>((ref) {
  return ref.watch(attendanceProvider).attendances;
});

final todayAttendancesCountProvider = Provider<int>((ref) {
  return ref.watch(attendanceProvider).todayAttendancesCount;
});

final morningAttendancesCountProvider = Provider<int>((ref) {
  return ref.watch(attendanceProvider).morningAttendancesCount;
});

final afternoonAttendancesCountProvider = Provider<int>((ref) {
  return ref.watch(attendanceProvider).afternoonAttendancesCount;
});
