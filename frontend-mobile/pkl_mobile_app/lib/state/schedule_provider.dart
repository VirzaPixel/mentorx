import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mentorx/models/schedule_model.dart';
import 'auth_provider.dart'; // Import untuk dapatkan apiServiceProvider

// ============ SCHEDULE PROVIDER ============

final scheduleProvider = NotifierProvider<ScheduleNotifier, ScheduleState>(
  ScheduleNotifier.new,
);

class ScheduleState {
  final List<Schedule> schedules;
  final bool isLoading;
  final String? error;
  final DateTime selectedWeek;

  ScheduleState({
    this.schedules = const [],
    this.isLoading = false,
    this.error,
    DateTime? selectedWeek,
  }) : selectedWeek = selectedWeek ?? DateTime.now();

  ScheduleState copyWith({
    List<Schedule>? schedules,
    bool? isLoading,
    String? error,
    DateTime? selectedWeek,
  }) {
    return ScheduleState(
      schedules: schedules ?? this.schedules,
      isLoading: isLoading ?? this.isLoading,
      error: error ?? this.error,
      selectedWeek: selectedWeek ?? this.selectedWeek,
    );
  }

  WeeklySchedule get weeklySchedule {
    final startOfWeek = selectedWeek.subtract(
      Duration(days: selectedWeek.weekday - 1),
    );
    final endOfWeek = startOfWeek.add(const Duration(days: 6));

    final weekSchedules = schedules.where((schedule) {
      return schedule.startDate
              .isAfter(startOfWeek.subtract(const Duration(days: 1))) &&
          schedule.startDate.isBefore(endOfWeek.add(const Duration(days: 1)));
    }).toList();

    return WeeklySchedule(
      schedules: weekSchedules,
      weekStart: startOfWeek,
      weekEnd: endOfWeek,
    );
  }

  Schedule? get currentSchedule {
    final today = DateTime.now();
    final todayDate = DateTime(today.year, today.month, today.day);

    try {
      // Cari jadwal yang mencakup hari ini
      return schedules.firstWhere((schedule) {
        final start = DateTime(schedule.startDate.year,
            schedule.startDate.month, schedule.startDate.day);
        final end = DateTime(schedule.endDate.year, schedule.endDate.month,
            schedule.endDate.day);
        return (todayDate.isAtSameMomentAs(start) ||
                todayDate.isAfter(start)) &&
            (todayDate.isAtSameMomentAs(end) || todayDate.isBefore(end));
      });
    } catch (_) {
      // Jika tidak ada yang mencakup hari ini, ambil yang terbaru
      return schedules.isNotEmpty ? schedules[0] : null;
    }
  }

  List<Schedule> get todaySchedules {
    final current = currentSchedule;
    return current != null ? [current] : [];
  }
}

class ScheduleNotifier extends Notifier<ScheduleState> {
  @override
  ScheduleState build() {
    return ScheduleState();
  }

  Future<void> loadSchedules() async {
    if (state.isLoading) return;

    state = state.copyWith(isLoading: true, error: null);

    try {
      final apiService = await ref.read(apiServiceProvider.future);
      final schedules = await apiService.getSchedules();

      state = state.copyWith(
        schedules: schedules,
        isLoading: false,
      );
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
    }
  }

  void selectWeek(DateTime week) {
    state = state.copyWith(selectedWeek: week);
  }

  void nextWeek() {
    final nextWeek = state.selectedWeek.add(const Duration(days: 7));
    state = state.copyWith(selectedWeek: nextWeek);
  }

  void previousWeek() {
    final previousWeek = state.selectedWeek.subtract(const Duration(days: 7));
    state = state.copyWith(selectedWeek: previousWeek);
  }

  void clearError() {
    state = state.copyWith(error: null);
  }
}

// ============ SELECTORS ============

final schedulesListProvider = Provider<List<Schedule>>((ref) {
  return ref.watch(scheduleProvider).schedules;
});

final weeklyScheduleProvider = Provider<WeeklySchedule>((ref) {
  final schedules = ref.watch(scheduleProvider).schedules;
  final selectedWeek = ref.watch(scheduleProvider).selectedWeek;

  final startOfWeek = selectedWeek.subtract(
    Duration(days: selectedWeek.weekday - 1),
  );
  final endOfWeek = startOfWeek.add(const Duration(days: 6));

  final weekSchedules = schedules.where((schedule) {
    return schedule.startDate
            .isAfter(startOfWeek.subtract(const Duration(days: 1))) &&
        schedule.startDate.isBefore(endOfWeek.add(const Duration(days: 1)));
  }).toList();

  return WeeklySchedule(
    schedules: weekSchedules,
    weekStart: startOfWeek,
    weekEnd: endOfWeek,
  );
});

final todaySchedulesProvider = Provider<List<Schedule>>((ref) {
  final schedules = ref.watch(scheduleProvider).schedules;
  final today = DateTime.now();

  return schedules.where((schedule) {
    final scheduleDate = DateTime(
      schedule.startDate.year,
      schedule.startDate.month,
      schedule.startDate.day,
    );
    final todayDate = DateTime(today.year, today.month, today.day);
    return scheduleDate.isAtSameMomentAs(todayDate);
  }).toList();
});
