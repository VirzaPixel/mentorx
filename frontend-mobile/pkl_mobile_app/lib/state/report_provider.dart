import 'package:flutter/foundation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mentorx/models/daily_report_model.dart';
import 'auth_provider.dart';

final reportProvider = NotifierProvider<ReportNotifier, ReportState>(
  ReportNotifier.new,
);

class ReportState {
  final List<DailyReport> reports;
  final bool isLoading;
  final String? error;
  final DailyReport? selectedReport;
  final Map<int, DailyReportGrade?> reportGrades;

  ReportState({
    this.reports = const [],
    this.isLoading = false,
    this.error,
    this.selectedReport,
    this.reportGrades = const {},
  });

  ReportState copyWith({
    List<DailyReport>? reports,
    bool? isLoading,
    String? error,
    DailyReport? selectedReport,
    Map<int, DailyReportGrade?>? reportGrades,
  }) {
    return ReportState(
      reports: reports ?? this.reports,
      isLoading: isLoading ?? this.isLoading,
      error: error ?? this.error,
      selectedReport: selectedReport ?? this.selectedReport,
      reportGrades: reportGrades ?? this.reportGrades,
    );
  }

  List<DailyReport> get pendingReports =>
      reports.where((report) => report.status == 'pending').toList();

  List<DailyReport> get reviewedReports =>
      reports.where((report) => report.status == 'reviewed').toList();

  List<DailyReport> get gradedReports =>
      reports.where((report) => report.status == 'graded').toList();
}

class ReportNotifier extends Notifier<ReportState> {
  @override
  ReportState build() {
    debugPrint('📦 ReportProvider: Building initial state');
    return ReportState();
  }

  Future<void> loadReports({bool loadGrades = false}) async {
    if (state.isLoading) return;

    debugPrint('🔄 ReportProvider: Loading reports...');
    state = state.copyWith(isLoading: true, error: null);

    try {
      debugPrint('📡 ReportProvider: Getting apiService...');
      final apiService = await ref.read(apiServiceProvider.future);
      debugPrint('✅ ReportProvider: ApiService ready');

      debugPrint('🚀 ReportProvider: Calling getMyDailyReports()...');
      final reports = await apiService.getMyDailyReports();

      debugPrint('📊 ReportProvider: Reports loaded: ${reports.length} items');

      reports.sort((a, b) => b.date.compareTo(a.date));

      for (var report in reports) {
        debugPrint(
            '📄 Report ${report.id}: ${report.activities} | Status: ${report.status} | Date: ${report.date}');
      }

      Map<int, DailyReportGrade?> grades = {};

      if (loadGrades) {
        debugPrint('📈 ReportProvider: Loading grades...');
        final reportsWithoutGrade = reports
            .where((r) => r.status == 'graded' || r.status == 'reviewed');

        final gradeFutures = reportsWithoutGrade.map((report) async {
          try {
            final grade = await apiService.getDailyReportGrade(report.id);
            return MapEntry(report.id, grade);
          } catch (e) {
            debugPrint('❌ Error loading grade for report ${report.id}: $e');
            return MapEntry(report.id, null);
          }
        }).toList();

        final gradeResults = await Future.wait(gradeFutures);
        grades = Map.fromEntries(gradeResults);
      }

      debugPrint(
          '✅ ReportProvider: Updating state with ${reports.length} reports');
      state = state.copyWith(
        reports: reports,
        reportGrades: grades,
        isLoading: false,
      );

      debugPrint('🎉 ReportProvider: State updated successfully');
    } catch (e) {
      debugPrint('❌ ReportProvider Error: $e');
      debugPrint('📞 Stack trace: ${e.toString()}');

      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
    }
  }

  Future<DailyReport> createReport(DailyReportCreateRequest request) async {
    debugPrint('➕ ReportProvider: Creating report...');
    debugPrint('📅 Request date: ${request.date}');
    debugPrint('📊 Request JSON: ${request.toJson()}');

    final previousState = state;
    state = state.copyWith(isLoading: true, error: null);

    try {
      final apiService = await ref.read(apiServiceProvider.future);
      final newReport = await apiService.createDailyReport(request);

      debugPrint('✅ ReportProvider: Report created: ${newReport.id}');
      debugPrint(
          '📄 New report data: ${newReport.activities} | Status: ${newReport.status} | Date: ${newReport.date}');

      final updatedReports = [newReport, ...previousState.reports];
      updatedReports.sort((a, b) => b.date.compareTo(a.date));

      debugPrint(
          '🔄 ReportProvider: Added new report to list, total: ${updatedReports.length}');

      state = state.copyWith(
        reports: updatedReports,
        reportGrades: previousState.reportGrades,
        isLoading: false,
      );

      Future.delayed(Duration.zero, () async {
        try {
          await loadReports(loadGrades: true);
        } catch (e) {
          debugPrint('⚠️ Background refresh failed: $e');
        }
      });

      return newReport;
    } catch (e) {
      debugPrint('❌ ReportProvider: Error creating report: $e');
      state = previousState.copyWith(error: e.toString());
      rethrow;
    }
  }

  Future<void> updateReport(int id, Map<String, dynamic> data) async {
    debugPrint('✏️ ReportProvider: Updating report $id...');
    final previousState = state;
    state = state.copyWith(isLoading: true, error: null);

    try {
      final apiService = await ref.read(apiServiceProvider.future);
      final updatedReport = await apiService.updateDailyReport(id, data);

      final updatedReports = state.reports.map((report) {
        return report.id == id ? updatedReport : report;
      }).toList();

      debugPrint('✅ ReportProvider: Report $id updated');

      state = state.copyWith(
        reports: updatedReports,
        isLoading: false,
      );

      Future.delayed(Duration.zero, () async {
        try {
          await loadReports(loadGrades: true);
        } catch (e) {
          debugPrint('⚠️ Background refresh after update failed: $e');
        }
      });
    } catch (e) {
      debugPrint('❌ ReportProvider: Error updating report: $e');
      state = previousState.copyWith(error: e.toString());
      rethrow;
    }
  }

  Future<void> deleteReport(int id) async {
    debugPrint('🗑️ ReportProvider: Deleting report $id...');
    final previousState = state;
    state = state.copyWith(isLoading: true, error: null);

    try {
      final apiService = await ref.read(apiServiceProvider.future);
      await apiService.deleteDailyReport(id);

      final updatedReports =
          state.reports.where((report) => report.id != id).toList();

      final updatedGrades = Map<int, DailyReportGrade?>.from(state.reportGrades)
        ..remove(id);

      debugPrint('✅ ReportProvider: Report $id deleted');

      state = state.copyWith(
        reports: updatedReports,
        reportGrades: updatedGrades,
        isLoading: false,
      );
    } catch (e) {
      debugPrint('❌ ReportProvider: Error deleting report: $e');
      state = previousState.copyWith(error: e.toString());
      rethrow;
    }
  }

  Future<void> loadReportGrade(int reportId) async {
    try {
      debugPrint('📊 ReportProvider: Loading grade for report $reportId...');
      final apiService = await ref.read(apiServiceProvider.future);
      final grade = await apiService.getDailyReportGrade(reportId);

      final updatedGrades = Map<int, DailyReportGrade?>.from(state.reportGrades)
        ..[reportId] = grade;

      final updatedReports = state.reports.map((report) {
        if (report.id == reportId) {
          return report.copyWith();
        }
        return report;
      }).toList();

      debugPrint('✅ ReportProvider: Grade loaded for report $reportId');

      state = state.copyWith(
        reports: updatedReports,
        reportGrades: updatedGrades,
      );
    } catch (e) {
      debugPrint(
          '❌ ReportProvider: Failed to load grade for report $reportId: $e');
    }
  }

  void selectReport(DailyReport report) {
    debugPrint('🎯 ReportProvider: Selecting report ${report.id}');
    state = state.copyWith(selectedReport: report);
  }

  void clearSelection() {
    debugPrint('🧹 ReportProvider: Clearing selection');
    state = state.copyWith(selectedReport: null);
  }

  void clearError() {
    debugPrint('🧹 ReportProvider: Clearing error');
    state = state.copyWith(error: null);
  }
}

final reportsListProvider = Provider<List<DailyReport>>((ref) {
  final reports = ref.watch(reportProvider).reports;
  debugPrint('👁️ Selector: Reports count: ${reports.length}');
  return reports;
});

final selectedReportProvider = Provider<DailyReport?>((ref) {
  return ref.watch(reportProvider).selectedReport;
});
