import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:mentorx/state/auth_provider.dart';
import 'package:mentorx/state/schedule_provider.dart';
import 'package:mentorx/widgets/custom_bottom_nav.dart';
import 'package:mentorx/utils/helpers.dart';
import 'package:mentorx/models/attendance_model.dart';
import 'package:mentorx/models/progress_model.dart';
import 'package:mentorx/models/user_model.dart';
import 'package:mentorx/models/schedule_model.dart';

// Provider yang sudah disederhanakan
final dashboardProvider =
    FutureProvider.autoDispose<Map<String, dynamic>>((ref) async {
  try {
    final authState = ref.watch(authStateProvider);
    if (authState.isLoading || !authState.isAuthenticated) {
      return {
        'todayAttendance': null,
        'progress': null,
        'todaySchedules': [],
        'pendingReports': 0,
      };
    }

    // Data schedules akan ter-load secara reactive dari provider di UI
    // loadSchedules dipanggil di initState screen

    // Ambil data langsung dari provider
    final scheduleState = ref.watch(scheduleProvider);
    final todaySchedules = scheduleState.todaySchedules;

    final apiService = await ref.read(apiServiceProvider.future);
    final attendances = await apiService.getMyAttendances();
    final progress = await apiService.getMyProgress();
    final reports = await apiService.getMyDailyReports();

    final today = DateTime.now();
    final todayAttendance = _getTodayAttendance(attendances, today);
    final verifiedReports = reports
        .where((r) => r.status == 'graded' || r.reviewedBy != null)
        .length;

    return {
      'todayAttendance': todayAttendance,
      'progress': progress,
      'todaySchedules': todaySchedules,
      'pendingReports': verifiedReports,
    };
  } catch (e) {
    return {
      'todayAttendance': null,
      'progress': null,
      'todaySchedules': [],
      'pendingReports': 0,
    };
  }
});

Attendance? _getTodayAttendance(List<Attendance> attendances, DateTime today) {
  try {
    final todayDate = DateTime(today.year, today.month, today.day);
    for (var attendance in attendances) {
      final attendanceDate = DateTime(
          attendance.date.year, attendance.date.month, attendance.date.day);
      if (attendanceDate.isAtSameMomentAs(todayDate)) return attendance;
    }
    return null;
  } catch (e) {
    return null;
  }
}

class DashboardScreen extends ConsumerStatefulWidget {
  const DashboardScreen({super.key});

  @override
  ConsumerState<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends ConsumerState<DashboardScreen> {
  final ScrollController _scrollController = ScrollController();

  @override
  void initState() {
    super.initState();
    // Load schedules saat screen pertama kali dibuka
    WidgetsBinding.instance.addPostFrameCallback((_) {
      ref.read(scheduleProvider.notifier).loadSchedules();
    });
  }

  @override
  void dispose() {
    _scrollController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final authState = ref.watch(authStateProvider);

    if (authState.isLoading) {
      return _buildSplashScreen();
    }

    if (!authState.isAuthenticated) {
      WidgetsBinding.instance.addPostFrameCallback((_) {
        context.go('/login');
      });
      return _buildSplashScreen();
    }

    final user = authState.user;
    final dashboard = ref.watch(dashboardProvider);

    final theme = Theme.of(context);
    final isDarkMode = theme.brightness == Brightness.dark;
    final primaryBlue = const Color(0xFF2563EB);
    final lightBlue = const Color(0xFF3B82F6);
    final darkBlue = const Color(0xFF1D4ED8);

    return Scaffold(
      backgroundColor:
          isDarkMode ? const Color(0xFF0F172A) : const Color(0xFFF8FAFC),
      body: SafeArea(
        child: Column(
          children: [
            // App Bar dengan Tema Biru
            _buildAppBar(
                context, user, theme, primaryBlue, lightBlue, darkBlue),

            // Content
            Expanded(
              child: RefreshIndicator(
                color: lightBlue,
                onRefresh: () async {
                  ref.invalidate(dashboardProvider);
                  ref.invalidate(scheduleProvider);
                  return ref.read(scheduleProvider.notifier).loadSchedules();
                },
                child: SingleChildScrollView(
                  controller: _scrollController,
                  physics: const BouncingScrollPhysics(),
                  child: Padding(
                    padding: const EdgeInsets.symmetric(
                        horizontal: 20, vertical: 16),
                    child: dashboard.when(
                      data: (data) {
                        // Handle type casting dengan aman
                        List<Schedule> todaySchedules = [];
                        try {
                          final schedulesData = data['todaySchedules'];
                          if (schedulesData is List<Schedule>) {
                            todaySchedules = schedulesData;
                          } else if (schedulesData is List) {
                            todaySchedules =
                                schedulesData.whereType<Schedule>().toList();
                          }
                        } catch (_) {
                          todaySchedules = [];
                        }

                        return _buildContent(
                            context,
                            ref,
                            {
                              'todayAttendance': data['todayAttendance'],
                              'progress': data['progress'],
                              'todaySchedules': todaySchedules,
                              'pendingReports': data['pendingReports'] ?? 0,
                            },
                            theme,
                            isDarkMode,
                            primaryBlue,
                            lightBlue);
                      },
                      error: (error, stackTrace) => _buildErrorState(
                          context, ref, theme, lightBlue, error.toString()),
                      loading: () => _buildLoadingState(theme, isDarkMode),
                    ),
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
      bottomNavigationBar: _buildBottomNav(context, isDarkMode),
    );
  }

  Widget _buildSplashScreen() {
    return Scaffold(
        backgroundColor: const Color(0xFF2563EB),
        body: Center(
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              CircularProgressIndicator(
                color: Colors.white,
                strokeWidth: 3,
              ),
              const SizedBox(height: 20),
              const Text(
                'Menyiapkan Dashboard...',
                style: TextStyle(
                  color: Colors.white,
                  fontSize: 16,
                  fontWeight: FontWeight.w500,
                ),
              ),
            ],
          ),
        ));
  }

  Widget _buildAppBar(BuildContext context, User? user, ThemeData theme,
      Color primaryBlue, Color lightBlue, Color darkBlue) {
    return Container(
        padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 20),
        decoration: BoxDecoration(
          gradient: LinearGradient(
            colors: [darkBlue, lightBlue],
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
          ),
          borderRadius: const BorderRadius.only(
            bottomLeft: Radius.circular(30),
            bottomRight: Radius.circular(30),
          ),
          boxShadow: [
            BoxShadow(
              color: darkBlue.withOpacity(0.4),
              blurRadius: 20,
              offset: const Offset(0, 10),
            ),
          ],
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Hai, ${user?.fullName?.split(' ')[0] ?? 'Siswa'} 👋',
                      style: const TextStyle(
                        fontSize: 24,
                        color: Colors.white,
                        fontWeight: FontWeight.w800,
                        letterSpacing: -0.5,
                      ),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      _getGreeting(),
                      style: TextStyle(
                        fontSize: 14,
                        color: Colors.white.withOpacity(0.9),
                        fontWeight: FontWeight.w500,
                      ),
                    ),
                  ],
                ),
                Container(
                  width: 50,
                  height: 50,
                  decoration: BoxDecoration(
                    gradient: LinearGradient(
                      colors: [
                        Colors.white.withOpacity(0.2),
                        Colors.white.withOpacity(0.1),
                      ],
                    ),
                    borderRadius: BorderRadius.circular(15),
                    border: Border.all(
                      color: Colors.white.withOpacity(0.3),
                      width: 2,
                    ),
                  ),
                  child: const Center(
                    child: Icon(
                      Icons.school,
                      color: Colors.white,
                      size: 26,
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 20),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 14),
              decoration: BoxDecoration(
                color: Colors.white.withOpacity(0.15),
                borderRadius: BorderRadius.circular(18),
                border: Border.all(
                  color: Colors.white.withOpacity(0.25),
                  width: 1.5,
                ),
              ),
              child: Row(
                children: [
                  Icon(
                    Icons.calendar_month_rounded,
                    color: Colors.white.withOpacity(0.9),
                    size: 20,
                  ),
                  const SizedBox(width: 12),
                  Text(
                    _formatDate(),
                    style: TextStyle(
                      fontSize: 15,
                      fontWeight: FontWeight.w600,
                      color: Colors.white.withOpacity(0.95),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ));
  }

  Widget _buildContent(
      BuildContext context,
      WidgetRef ref,
      Map<String, dynamic> data,
      ThemeData theme,
      bool isDarkMode,
      Color primaryBlue,
      Color lightBlue) {
    final todaySchedules = (data['todaySchedules'] as List<Schedule>);

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        // Progress Section
        _buildProgressSection(data['progress'] as ProgressTracking?, theme,
            isDarkMode, primaryBlue, lightBlue),
        const SizedBox(height: 20),

        // Attendance Section
        _buildAttendanceSection(context, data['todayAttendance'] as Attendance?,
            ref, theme, isDarkMode),
        const SizedBox(height: 20),

        // Schedule Section
        _buildScheduleSection(todaySchedules, theme, isDarkMode, primaryBlue),
        const SizedBox(height: 20),

        // Quick Actions
        _buildQuickActions(context, (data['pendingReports'] as int?) ?? 0,
            theme, isDarkMode, primaryBlue, lightBlue),
        const SizedBox(height: 40),
      ],
    );
  }

  Widget _buildProgressSection(ProgressTracking? progress, ThemeData theme,
      bool isDarkMode, Color primaryBlue, Color lightBlue) {
    final percentage = progress?.progressPercentage ?? 0;

    // Achievement level labels based on percentage
    String levelText = 'Mulai Perjalanan';
    IconData levelIcon = Icons.auto_awesome_outlined;
    if (percentage > 20) {
      levelText = 'Mulai Mantap';
      levelIcon = Icons.bolt_rounded;
    }
    if (percentage > 50) {
      levelText = 'Progres Hebat';
      levelIcon = Icons.trending_up_rounded;
    }
    if (percentage > 80) {
      levelText = 'Hampir Selesai';
      levelIcon = Icons.workspace_premium_rounded;
    }
    if (percentage >= 100) {
      levelText = 'Misi Selesai!';
      levelIcon = Icons.verified_rounded;
    }

    return Container(
      decoration: BoxDecoration(
        color: isDarkMode ? const Color(0xFF1E293B) : Colors.white,
        borderRadius: BorderRadius.circular(24),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(isDarkMode ? 0.3 : 0.06),
            blurRadius: 20,
            offset: const Offset(0, 10),
          ),
        ],
      ),
      child: Column(
        children: [
          // Header Row
          Padding(
            padding: const EdgeInsets.fromLTRB(20, 20, 20, 0),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Row(
                  children: [
                    Container(
                      padding: const EdgeInsets.all(8),
                      decoration: BoxDecoration(
                        color: primaryBlue.withOpacity(0.1),
                        shape: BoxShape.circle,
                      ),
                      child: Icon(levelIcon, color: primaryBlue, size: 20),
                    ),
                    const SizedBox(width: 12),
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'Ringkasan Progres',
                          style: TextStyle(
                            fontSize: 16,
                            fontWeight: FontWeight.w800,
                            color: isDarkMode
                                ? Colors.white
                                : const Color(0xFF1E293B),
                          ),
                        ),
                        Text(
                          levelText,
                          style: TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.w600,
                            color: primaryBlue,
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
                Text(
                  '${percentage.toStringAsFixed(0)}%',
                  style: TextStyle(
                    fontSize: 24,
                    fontWeight: FontWeight.w900,
                    color: primaryBlue,
                    letterSpacing: -1,
                  ),
                ),
              ],
            ),
          ),

          const SizedBox(height: 20),

          // Main Stats Grid
          Padding(
            padding: const EdgeInsets.fromLTRB(20, 0, 20, 20),
            child: IntrinsicHeight(
              child: Row(
                children: [
                  // Left: Circular Progress Center
                  Expanded(
                    flex: 4,
                    child: Container(
                      padding: const EdgeInsets.symmetric(vertical: 20),
                      decoration: BoxDecoration(
                        color: primaryBlue.withOpacity(0.05),
                        borderRadius: BorderRadius.circular(20),
                      ),
                      child: Center(
                        child: Stack(
                          alignment: Alignment.center,
                          children: [
                            SizedBox(
                              width: 80,
                              height: 80,
                              child: CircularProgressIndicator(
                                value: percentage / 100,
                                strokeWidth: 10,
                                backgroundColor: isDarkMode
                                    ? const Color(0xFF334155)
                                    : const Color(0xFFE2E8F0),
                                color: primaryBlue,
                                strokeCap: StrokeCap.round,
                              ),
                            ),
                            Icon(
                              Icons.rocket_launch_rounded,
                              color: primaryBlue,
                              size: 30,
                            ),
                          ],
                        ),
                      ),
                    ),
                  ),
                  const SizedBox(width: 12),
                  // Right: Vertical Stats
                  Expanded(
                    flex: 6,
                    child: Column(
                      children: [
                        _buildStatTile(
                          icon: Icons.calendar_today_rounded,
                          label: 'Kehadiran',
                          value: '${progress?.attendanceCount ?? 0} Hari',
                          color: const Color(0xFF3B82F6),
                          isDarkMode: isDarkMode,
                        ),
                        const SizedBox(height: 8),
                        _buildStatTile(
                          icon: Icons.edit_note_rounded,
                          label: 'Laporan',
                          value: '${progress?.dailyReportCount ?? 0}',
                          color: const Color(0xFF10B981),
                          isDarkMode: isDarkMode,
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildStatTile({
    required IconData icon,
    required String label,
    required String value,
    required Color color,
    required bool isDarkMode,
  }) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
      decoration: BoxDecoration(
        color: isDarkMode
            ? const Color(0xFF334155).withOpacity(0.3)
            : const Color(0xFFF8FAFC),
        borderRadius: BorderRadius.circular(14),
        border: Border.all(
          color: isDarkMode ? Colors.white10 : Colors.black.withOpacity(0.03),
        ),
      ),
      child: Row(
        children: [
          Icon(icon, color: color, size: 16),
          const SizedBox(width: 10),
          Expanded(
            child: Text(
              label,
              style: TextStyle(
                fontSize: 12,
                fontWeight: FontWeight.w500,
                color: isDarkMode
                    ? const Color(0xFF94A3B8)
                    : const Color(0xFF64748B),
              ),
            ),
          ),
          Text(
            value,
            style: TextStyle(
              fontSize: 13,
              fontWeight: FontWeight.w700,
              color: isDarkMode ? Colors.white : const Color(0xFF1E293B),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildAttendanceSection(BuildContext context, Attendance? attendance,
      WidgetRef ref, ThemeData theme, bool isDarkMode) {
    return Column(
      children: [
        _buildAttendanceSlotCard(
          context,
          'Pagi',
          '07:00 - 09:00',
          attendance?.morningCheckIn,
          attendance?.morningStatus,
          isDarkMode,
          'morning',
          updatedAt: attendance?.updatedAt,
        ),
        const SizedBox(height: 16),
        _buildAttendanceSlotCard(
          context,
          'Sore',
          '13:00 - 15:00',
          attendance?.afternoonCheckIn,
          attendance?.afternoonStatus,
          isDarkMode,
          'afternoon',
          updatedAt: attendance?.updatedAt,
        ),
      ],
    );
  }

  Widget _buildAttendanceSlotCard(
    BuildContext context,
    String title,
    String timeRange,
    String? checkInTime,
    String? status,
    bool isDarkMode,
    String type, {
    DateTime? updatedAt,
  }) {
    final bool isCheckedIn = checkInTime != null;
    final now = DateTime.now();
    final hour = now.hour;

    // Status Logic
    bool isOpen = true;
    if (type == 'afternoon' && hour < 13) isOpen = false;

    Color statusColor;
    String statusText;
    IconData statusIcon;

    if (isCheckedIn) {
      statusColor = const Color(0xFF10B981);
      statusText = status ?? 'Hadir';
      statusIcon = Icons.check_circle_rounded;
      if (status == 'Telat') {
        statusColor = const Color(0xFFF59E0B);
        statusIcon = Icons.warning_rounded;
      }
    } else {
      if (!isOpen) {
        statusColor = const Color(0xFF94A3B8); // Gray
        statusText = 'Belum Dibuka';
        statusIcon = Icons.lock_clock_rounded;
      } else {
        // Open
        statusColor = const Color(0xFF3B82F6); // Blue
        statusText = 'Belum Absen';
        statusIcon = Icons.access_time_filled_rounded;

        // Late check
        if (type == 'morning' && hour >= 9) {
          statusColor = const Color(0xFFEF4444); // Red
          statusText = 'Terlambat';
        } else if (type == 'afternoon' && hour >= 15) {
          statusColor = const Color(0xFFEF4444); // Red
          statusText = 'Terlambat';
        }
      }
    }

    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: isDarkMode ? const Color(0xFF1E293B) : Colors.white,
        borderRadius: BorderRadius.circular(22),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(isDarkMode ? 0.25 : 0.08),
            blurRadius: 25,
            offset: const Offset(0, 6),
          ),
        ],
      ),
      child: Column(
        children: [
          Row(
            children: [
              Container(
                width: 48,
                height: 48,
                decoration: BoxDecoration(
                  color: statusColor.withOpacity(0.15),
                  borderRadius: BorderRadius.circular(14),
                ),
                child: Icon(statusIcon, color: statusColor, size: 24),
              ),
              const SizedBox(width: 16),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(
                          'Absen $title',
                          style: TextStyle(
                            fontSize: 16,
                            fontWeight: FontWeight.w700,
                            color: isDarkMode
                                ? Colors.white
                                : const Color(0xFF1E293B),
                          ),
                        ),
                        Container(
                          padding: const EdgeInsets.symmetric(
                              horizontal: 8, vertical: 4),
                          decoration: BoxDecoration(
                            color: isDarkMode
                                ? Colors.white.withOpacity(0.1)
                                : Colors.grey.shade100,
                            borderRadius: BorderRadius.circular(8),
                          ),
                          child: Text(
                            timeRange,
                            style: TextStyle(
                              fontSize: 11,
                              fontWeight: FontWeight.w600,
                              color: isDarkMode
                                  ? Colors.white70
                                  : Colors.grey.shade600,
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 4),
                    Text(
                      isCheckedIn ? 'Check-in: $checkInTime' : statusText,
                      style: TextStyle(
                        fontSize: 14,
                        fontWeight: FontWeight.w600,
                        color: statusColor,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
          if (!isCheckedIn && isOpen) ...[
            const SizedBox(height: 16),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                onPressed: () => context.push('/attendance/take'),
                style: ElevatedButton.styleFrom(
                  backgroundColor: statusColor,
                  foregroundColor: Colors.white,
                  padding: const EdgeInsets.symmetric(vertical: 12),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(12),
                  ),
                  elevation: 0,
                ),
                child: const Text(
                  'Ambil Absensi',
                  style: TextStyle(fontWeight: FontWeight.w600),
                ),
              ),
            ),
          ]
        ],
      ),
    );
  }

  Widget _buildScheduleSection(List<Schedule> schedules, ThemeData theme,
      bool isDarkMode, Color primaryBlue) {
    return Container(
      padding: const EdgeInsets.all(22),
      decoration: BoxDecoration(
        color: isDarkMode ? const Color(0xFF1E293B) : Colors.white,
        borderRadius: BorderRadius.circular(22),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(isDarkMode ? 0.25 : 0.08),
            blurRadius: 25,
            offset: const Offset(0, 6),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Container(
                width: 54,
                height: 54,
                decoration: BoxDecoration(
                  gradient: LinearGradient(
                    colors: [primaryBlue, const Color(0xFF60A5FA)],
                  ),
                  borderRadius: BorderRadius.circular(14),
                ),
                child: const Center(
                  child: Icon(
                    Icons.event_note_rounded,
                    color: Colors.white,
                    size: 28,
                  ),
                ),
              ),
              const SizedBox(width: 16),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      schedules.isNotEmpty
                          ? schedules[0].title
                          : 'Jadwal & Jam Kerja',
                      style: TextStyle(
                        fontSize: 18,
                        fontWeight: FontWeight.w700,
                        color:
                            isDarkMode ? Colors.white : const Color(0xFF1E293B),
                      ),
                    ),
                    const SizedBox(height: 6),
                    Text(
                      schedules.isNotEmpty
                          ? '${Helpers.formatDateShort(schedules[0].startDate)} - ${Helpers.formatDateShort(schedules[0].endDate)}'
                          : 'Praktik Kerja Lapangan (PKL)',
                      style: TextStyle(
                        fontSize: 14,
                        color: isDarkMode
                            ? const Color(0xFFCBD5E1)
                            : const Color(0xFF64748B),
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 24),

          // Header Tabel (Scrollable Horizontal untuk layar kecil)
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            child: Container(
              width:
                  450, // Memberikan lebar minimum agar tabel tidak berhimpitan
              padding: const EdgeInsets.symmetric(vertical: 12, horizontal: 16),
              decoration: BoxDecoration(
                color: primaryBlue.withOpacity(0.1),
                borderRadius:
                    const BorderRadius.vertical(top: Radius.circular(12)),
              ),
              child: Row(
                children: [
                  Expanded(
                    flex: 22,
                    child: Text(
                      'HARI / TANGGAL',
                      style: TextStyle(
                        fontSize: 10,
                        fontWeight: FontWeight.w800,
                        color: primaryBlue,
                        letterSpacing: 0.5,
                      ),
                    ),
                  ),
                  Expanded(
                    flex: 30,
                    child: Text(
                      'JAM KERJA',
                      style: TextStyle(
                        fontSize: 10,
                        fontWeight: FontWeight.w800,
                        color: primaryBlue,
                        letterSpacing: 0.5,
                      ),
                    ),
                  ),
                  Expanded(
                    flex: 18,
                    child: Text(
                      'ISTIRAHAT',
                      style: TextStyle(
                        fontSize: 10,
                        fontWeight: FontWeight.w800,
                        color: primaryBlue,
                        letterSpacing: 0.5,
                      ),
                    ),
                  ),
                  Expanded(
                    flex: 30,
                    child: Text(
                      'KEGIATAN',
                      style: TextStyle(
                        fontSize: 10,
                        fontWeight: FontWeight.w800,
                        color: primaryBlue,
                        letterSpacing: 0.5,
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),

          // Isi Tabel (Scrollable Horizontal)
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            child: Container(
              width: 450, // Sama dengan lebar header
              child: Column(
                children: [
                  ...(() {
                    if (schedules.isEmpty) {
                      final now = DateTime.now();
                      final monday =
                          now.subtract(Duration(days: now.weekday - 1));

                      return List.generate(5, (index) {
                        final date = monday.add(Duration(days: index));
                        return _buildScheduleRow(
                          dayName: Helpers.getDayName(date),
                          dateStr: Helpers.formatDateShort(date),
                          workTime: '07:00 - 15:00',
                          breakTime: '12:00 - 12:45',
                          activity: 'Jadwal Standar',
                          isLast: index == 4,
                          isToday: Helpers.isToday(date),
                          isDarkMode: isDarkMode,
                        );
                      });
                    }

                    final currentWeek = schedules[0];
                    final dayNames = [
                      'Senin',
                      'Selasa',
                      'Rabu',
                      'Kamis',
                      'Jumat'
                    ];
                    final scheduleStart = currentWeek.startDate;

                    return List.generate(5, (index) {
                      final targetDayName = dayNames[index];
                      ScheduleDay? dayData;
                      try {
                        dayData = currentWeek.days.firstWhere(
                          (d) =>
                              d.dayName.toLowerCase() ==
                              targetDayName.toLowerCase(),
                        );
                      } catch (_) {
                        dayData = null;
                      }

                      final isLast = index == 4;

                      if (dayData != null) {
                        return _buildScheduleRow(
                          dayName: dayData.dayName,
                          dateStr: Helpers.formatDateShort(dayData.date),
                          workTime:
                              '${dayData.workStartTime} - ${dayData.workEndTime}',
                          breakTime:
                              '${dayData.breakStartTime} - ${dayData.breakEndTime}',
                          activity:
                              dayData.activity.isEmpty ? '-' : dayData.activity,
                          isToday: Helpers.isToday(dayData.date),
                          isLast: isLast,
                          isDarkMode: isDarkMode,
                        );
                      } else {
                        final estimatedDate =
                            scheduleStart.add(Duration(days: index));

                        return _buildScheduleRow(
                          dayName: targetDayName,
                          dateStr: Helpers.formatDateShort(estimatedDate),
                          workTime: '-',
                          breakTime: '-',
                          activity: '-',
                          isToday: Helpers.isToday(estimatedDate),
                          isLast: isLast,
                          isDarkMode: isDarkMode,
                        );
                      }
                    });
                  })(),
                ],
              ),
            ),
          ),

          if (schedules.isEmpty)
            Padding(
              padding: const EdgeInsets.only(top: 16),
              child: Row(
                children: [
                  Icon(Icons.info_outline_rounded,
                      size: 14,
                      color: isDarkMode
                          ? const Color(0xFF64748B)
                          : const Color(0xFF94A3B8)),
                  const SizedBox(width: 8),
                  Text(
                    'Menampilkan jadwal standar PKL hari ini.',
                    style: TextStyle(
                      fontSize: 12,
                      fontStyle: FontStyle.italic,
                      color: isDarkMode
                          ? const Color(0xFF64748B)
                          : const Color(0xFF94A3B8),
                    ),
                  ),
                ],
              ),
            ),
        ],
      ),
    );
  }

  Widget _buildScheduleRow({
    required String dayName,
    required String dateStr,
    required String workTime,
    required String breakTime,
    required String activity,
    required bool isLast,
    required bool isToday,
    required bool isDarkMode,
  }) {
    return Container(
      padding: const EdgeInsets.symmetric(vertical: 14, horizontal: 16),
      decoration: BoxDecoration(
        color: null,
        border: Border(
          bottom: BorderSide(
            color:
                isDarkMode ? const Color(0xFF334155) : const Color(0xFFE2E8F0),
            width: isLast ? 0 : 1.0,
          ),
        ),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.center,
        children: [
          Expanded(
            flex: 20,
            child: Text(
              dayName,
              style: TextStyle(
                fontSize: 13,
                fontWeight: FontWeight.w600,
                color: isDarkMode ? Colors.white : const Color(0xFF1E293B),
              ),
            ),
          ),
          Expanded(
            flex: 30,
            child: Row(
              children: [
                Icon(Icons.timer_outlined,
                    size: 11, color: const Color(0xFF3B82F6)),
                const SizedBox(width: 4),
                Text(
                  workTime,
                  style: const TextStyle(
                    fontSize: 11,
                    fontWeight: FontWeight.w600,
                    color: Color(0xFF3B82F6),
                  ),
                ),
              ],
            ),
          ),
          Expanded(
            flex: 18,
            child: Text(
              breakTime.replaceAll(' ', ''),
              style: const TextStyle(
                fontSize: 10,
                fontWeight: FontWeight.w500,
                color: Color(0xFFF59E0B),
              ),
            ),
          ),
          Expanded(
            flex: 30,
            child: Text(
              activity,
              maxLines: 2,
              overflow: TextOverflow.ellipsis,
              style: TextStyle(
                fontSize: 10,
                fontWeight: FontWeight.w400,
                color: isDarkMode
                    ? const Color(0xFFCBD5E1)
                    : const Color(0xFF64748B),
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildQuickActions(BuildContext context, int pendingReports,
      ThemeData theme, bool isDarkMode, Color primaryBlue, Color lightBlue) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          children: [
            Container(
              width: 36,
              height: 36,
              decoration: BoxDecoration(
                gradient: LinearGradient(
                  colors: [lightBlue, primaryBlue],
                ),
                borderRadius: BorderRadius.circular(10),
              ),
              child: const Center(
                child: Icon(
                  Icons.bolt_rounded,
                  color: Colors.white,
                  size: 22,
                ),
              ),
            ),
            const SizedBox(width: 12),
            Text(
              'Aksi Cepat',
              style: TextStyle(
                fontSize: 22,
                fontWeight: FontWeight.w700,
                color: isDarkMode ? Colors.white : const Color(0xFF1E293B),
              ),
            ),
          ],
        ),
        const SizedBox(height: 20),
        GridView.count(
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          crossAxisCount: 2,
          crossAxisSpacing: 16,
          mainAxisSpacing: 16,
          childAspectRatio:
              1.0, // Dijadikan lebih proporsional agar teks tidak overflow
          children: [
            _buildQuickActionCard(
              context,
              Icons.camera_alt_rounded,
              'Ambil Absensi',
              lightBlue,
              '/attendance/take',
              isDarkMode,
            ),
            _buildQuickActionCard(
              context,
              Icons.description_rounded,
              'Buat Laporan',
              const Color(0xFF10B981),
              '/reports/create',
              isDarkMode,
            ),
            _buildQuickActionCard(
              context,
              Icons.history_rounded,
              'Riwayat Absensi',
              primaryBlue,
              '/attendance',
              isDarkMode,
            ),
            _buildQuickActionCard(
              context,
              Icons.assignment_rounded,
              'Laporan Saya',
              const Color(0xFFF59E0B),
              '/reports',
              isDarkMode,
            ),
          ],
        ),
      ],
    );
  }

  Widget _buildQuickActionCard(BuildContext context, IconData icon,
      String title, Color color, String route, bool isDarkMode,
      {int badge = 0}) {
    return GestureDetector(
      onTap: () {
        if (route == '/attendance/take' || route == '/reports/create') {
          context.push(route);
        } else {
          context.go(route);
        }
      },
      child: Container(
        decoration: BoxDecoration(
          color: isDarkMode ? const Color(0xFF1E293B) : Colors.white,
          borderRadius: BorderRadius.circular(18),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withOpacity(isDarkMode ? 0.2 : 0.06),
              blurRadius: 15,
              offset: const Offset(0, 5),
            ),
          ],
        ),
        child: Stack(
          children: [
            Padding(
              padding: const EdgeInsets.all(20),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Container(
                    width: 54,
                    height: 54,
                    decoration: BoxDecoration(
                      gradient: LinearGradient(
                        colors: [
                          color.withOpacity(0.15),
                          color.withOpacity(0.08),
                        ],
                      ),
                      borderRadius: BorderRadius.circular(14),
                      border: Border.all(
                        color: color.withOpacity(0.2),
                        width: 1.5,
                      ),
                    ),
                    child: Center(
                      child: Icon(
                        icon,
                        color: color,
                        size: 28,
                      ),
                    ),
                  ),
                  const SizedBox(height: 14),
                  FittedBox(
                    fit: BoxFit.scaleDown,
                    child: Text(
                      title,
                      style: TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.w600,
                        color:
                            isDarkMode ? Colors.white : const Color(0xFF1E293B),
                      ),
                    ),
                  ),
                ],
              ),
            ),
            if (badge > 0)
              Positioned(
                top: 14,
                right: 14,
                child: Container(
                  width: 26,
                  height: 26,
                  decoration: const BoxDecoration(
                    gradient: LinearGradient(
                      colors: [
                        Color(0xFFEF4444),
                        Color(0xFFDC2626),
                      ],
                    ),
                    shape: BoxShape.circle,
                    boxShadow: [
                      BoxShadow(
                        color: Color(0xFFEF4444),
                        blurRadius: 6,
                        offset: Offset(0, 2),
                      ),
                    ],
                  ),
                  child: Center(
                    child: Text(
                      badge > 9 ? '9+' : badge.toString(),
                      style: const TextStyle(
                        color: Colors.white,
                        fontSize: 12,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ),
                ),
              ),
          ],
        ),
      ),
    );
  }

  Widget _buildErrorState(BuildContext context, WidgetRef ref, ThemeData theme,
      Color lightBlue, String error) {
    return Container(
      padding: const EdgeInsets.symmetric(vertical: 60),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(
            Icons.error_outline_rounded,
            size: 80,
            color: lightBlue,
          ),
          const SizedBox(height: 24),
          Text(
            'Terjadi Kesalahan',
            style: TextStyle(
              fontSize: 22,
              fontWeight: FontWeight.w700,
              color: theme.colorScheme.onSurface,
            ),
          ),
          const SizedBox(height: 12),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 20),
            child: Text(
              error.isNotEmpty
                  ? error
                  : 'Gagal memuat data dashboard. Periksa koneksi internet Anda dan coba lagi.',
              textAlign: TextAlign.center,
              style: TextStyle(
                fontSize: 15,
                color: theme.colorScheme.onSurface.withOpacity(0.6),
              ),
            ),
          ),
          const SizedBox(height: 30),
          ElevatedButton(
            onPressed: () {
              ref.invalidate(dashboardProvider);
              ref.invalidate(scheduleProvider);
              ref.read(scheduleProvider.notifier).loadSchedules();
            },
            style: ElevatedButton.styleFrom(
              backgroundColor: lightBlue,
              foregroundColor: Colors.white,
              padding: const EdgeInsets.symmetric(horizontal: 36, vertical: 16),
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(14),
              ),
            ),
            child: const Text(
              'Coba Lagi',
              style: TextStyle(
                fontSize: 16,
                fontWeight: FontWeight.w600,
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildLoadingState(ThemeData theme, bool isDarkMode) {
    return Column(
      children: [
        _buildShimmerCard(theme, isDarkMode),
        const SizedBox(height: 20),
        _buildShimmerCard(theme, isDarkMode),
        const SizedBox(height: 20),
        _buildShimmerCard(theme, isDarkMode),
      ],
    );
  }

  Widget _buildShimmerCard(ThemeData theme, bool isDarkMode) {
    return Container(
      padding: const EdgeInsets.all(22),
      decoration: BoxDecoration(
        color: isDarkMode ? const Color(0xFF1E293B) : Colors.white,
        borderRadius: BorderRadius.circular(22),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Container(
                width: 54,
                height: 54,
                decoration: BoxDecoration(
                  color:
                      isDarkMode ? const Color(0xFF334155) : Colors.grey[200],
                  borderRadius: BorderRadius.circular(14),
                ),
              ),
              const SizedBox(width: 16),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Container(
                      width: 120,
                      height: 20,
                      decoration: BoxDecoration(
                        color: isDarkMode
                            ? const Color(0xFF334155)
                            : Colors.grey[200],
                        borderRadius: BorderRadius.circular(4),
                      ),
                    ),
                    const SizedBox(height: 8),
                    Container(
                      width: 80,
                      height: 16,
                      decoration: BoxDecoration(
                        color: isDarkMode
                            ? const Color(0xFF334155)
                            : Colors.grey[200],
                        borderRadius: BorderRadius.circular(4),
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 20),
          Container(
            width: double.infinity,
            height: 12,
            decoration: BoxDecoration(
              color: isDarkMode ? const Color(0xFF334155) : Colors.grey[200],
              borderRadius: BorderRadius.circular(4),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildBottomNav(BuildContext context, bool isDarkMode) {
    return CustomBottomNav(
      currentIndex: 0,
      isDarkMode: isDarkMode,
    );
  }

  // Helper Methods

  String _getGreeting() {
    final hour = DateTime.now().hour;
    if (hour < 11) return 'Selamat Pagi 🌅';
    if (hour < 15) return 'Selamat Siang ☀️';
    if (hour < 19) return 'Selamat Sore 🌇';
    return 'Selamat Malam 🌙';
  }

  String _formatDate() {
    final now = DateTime.now();
    final months = [
      'Januari',
      'Februari',
      'Maret',
      'April',
      'Mei',
      'Juni',
      'Juli',
      'Agustus',
      'September',
      'Oktober',
      'November',
      'Desember'
    ];

    return '${now.day} ${months[now.month - 1]} ${now.year}';
  }
}
