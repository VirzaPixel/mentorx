import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:mentorx/models/daily_report_model.dart';
import 'package:mentorx/state/report_provider.dart';
import 'package:mentorx/config/constants.dart';
import 'package:cached_network_image/cached_network_image.dart';

class DailyReportsScreen extends ConsumerStatefulWidget {
  const DailyReportsScreen({super.key});

  @override
  ConsumerState<DailyReportsScreen> createState() => _DailyReportsScreenState();
}

class _DailyReportsScreenState extends ConsumerState<DailyReportsScreen> {
  bool _initialLoad = false;
  final ScrollController _scrollController = ScrollController();
  int _selectedIndex = 2;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _loadReports();
    });
  }

  Future<void> _loadReports() async {
    if (_initialLoad) return;

    try {
      // Load dengan grades
      await ref.read(reportProvider.notifier).loadReports(loadGrades: true);
    } catch (e) {
      print('Error loading reports: $e');
    } finally {
      if (mounted) {
        setState(() => _initialLoad = true);
      }
    }
  }

  Future<void> _refreshReports() async {
    await ref.read(reportProvider.notifier).loadReports(loadGrades: true);
  }

  @override
  void dispose() {
    _scrollController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final reportState = ref.watch(reportProvider);
    final reports = reportState.reports;
    final reportGrades = reportState.reportGrades; // Ambil grades dari state
    final isLoading = reportState.isLoading && !_initialLoad;
    final error = reportState.error;

    final theme = Theme.of(context);
    final isDarkMode = theme.brightness == Brightness.dark;
    final lightBlue = const Color(0xFF2563EB);
    final darkBlue = const Color(0xFF1D4ED8);

    // Listen untuk perubahan state (auto-refresh)
    ref.listen<ReportState>(reportProvider, (previous, next) {
      if (previous?.isLoading == true && next.isLoading == false && mounted) {
        setState(() {});
      }
    });

    return Scaffold(
      backgroundColor:
          isDarkMode ? const Color(0xFF0F172A) : const Color(0xFFF8FAFC),
      body: SafeArea(
        child: Column(
          children: [
            _buildHeader(context, theme, isDarkMode, lightBlue, reports),
            Expanded(
              child: RefreshIndicator(
                color: darkBlue,
                onRefresh: _refreshReports,
                child: SingleChildScrollView(
                  controller: _scrollController,
                  physics: const BouncingScrollPhysics(),
                  child: Padding(
                    padding: const EdgeInsets.symmetric(
                        horizontal: 20, vertical: 16),
                    child: _buildBody(
                        context,
                        ref,
                        reports,
                        reportGrades,
                        isLoading,
                        error,
                        theme,
                        isDarkMode,
                        darkBlue,
                        lightBlue),
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
      bottomNavigationBar:
          _buildBottomNav(context, theme, isDarkMode, lightBlue),
    );
  }

  Widget _buildHeader(BuildContext context, ThemeData theme, bool isDarkMode,
      Color lightBlue, List<DailyReport> reports) {
    return Container(
        padding: const EdgeInsets.fromLTRB(20, 24, 20, 30),
        decoration: BoxDecoration(
          gradient: LinearGradient(
            colors: [const Color(0xFF1D4ED8), lightBlue],
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
          ),
          borderRadius: const BorderRadius.only(
            bottomLeft: Radius.circular(30),
            bottomRight: Radius.circular(30),
          ),
          boxShadow: [
            BoxShadow(
              color: const Color(0xFF1D4ED8).withOpacity(0.4),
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
                      'Selamat Datang',
                      style: TextStyle(
                        fontSize: 14,
                        color: Colors.white.withOpacity(0.9),
                        fontWeight: FontWeight.w500,
                      ),
                    ),
                    const SizedBox(height: 6),
                    const Text(
                      'MentorX',
                      style: TextStyle(
                        fontSize: 28,
                        color: Colors.white,
                        fontWeight: FontWeight.w800,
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
                      Icons.description,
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
                    Icons.description_rounded,
                    color: Colors.white.withOpacity(0.9),
                    size: 20,
                  ),
                  const SizedBox(width: 12),
                  Text(
                    '${reports.length} laporan tercatat',
                    style: const TextStyle(
                      fontSize: 15,
                      fontWeight: FontWeight.w600,
                      color: Colors.white,
                    ),
                  ),
                ],
              ),
            ),
          ],
        ));
  }

  Widget _buildBody(
    BuildContext context,
    WidgetRef ref,
    List<DailyReport> reports,
    Map<int, DailyReportGrade?> reportGrades,
    bool isLoading,
    String? error,
    ThemeData theme,
    bool isDarkMode,
    Color primaryBlue,
    Color lightBlue,
  ) {
    if (isLoading) {
      return _buildLoadingState();
    }

    if (error != null) {
      return _buildErrorState(context, ref);
    }

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        _buildStatsCard(reports, reportGrades, isDarkMode),
        const SizedBox(height: 24),
        _buildCreateActionCard(context, lightBlue, isDarkMode),
        const SizedBox(height: 32),
        if (reports.isEmpty)
          _buildEmptyState(context)
        else
          _buildReportsList(reports, reportGrades, context, isDarkMode),
      ],
    );
  }

  Widget _buildCreateActionCard(
      BuildContext context, Color lightBlue, bool isDarkMode) {
    return Container(
      width: double.infinity,
      decoration: BoxDecoration(
        gradient: LinearGradient(
          colors: [
            lightBlue.withOpacity(0.05),
            lightBlue.withOpacity(0.12),
          ],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
        borderRadius: BorderRadius.circular(24),
        border: Border.all(
          color: lightBlue.withOpacity(0.2),
          width: 2,
        ),
      ),
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          onTap: () => context.push('/reports/create'),
          borderRadius: BorderRadius.circular(24),
          child: Padding(
            padding: const EdgeInsets.all(24),
            child: Row(
              children: [
                Container(
                  width: 56,
                  height: 56,
                  decoration: BoxDecoration(
                    gradient: LinearGradient(
                      colors: [lightBlue, const Color(0xFF1D4ED8)],
                    ),
                    borderRadius: BorderRadius.circular(18),
                    boxShadow: [
                      BoxShadow(
                        color: lightBlue.withOpacity(0.3),
                        blurRadius: 12,
                        offset: const Offset(0, 6),
                      ),
                    ],
                  ),
                  child: const Icon(Icons.add_rounded,
                      color: Colors.white, size: 32),
                ),
                const SizedBox(width: 20),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Buat Laporan Baru',
                        style: TextStyle(
                          fontSize: 18,
                          fontWeight: FontWeight.w800,
                          color: isDarkMode
                              ? Colors.white
                              : const Color(0xFF1E293B),
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        'Catat aktivitas PKL hari ini',
                        style: TextStyle(
                          fontSize: 14,
                          color: isDarkMode
                              ? const Color(0xFF94A3B8)
                              : const Color(0xFF64748B),
                        ),
                      ),
                    ],
                  ),
                ),
                Icon(
                  Icons.arrow_forward_ios_rounded,
                  size: 16,
                  color: isDarkMode
                      ? const Color(0xFF475569)
                      : const Color(0xFF94A3B8),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildStatsCard(List<DailyReport> reports,
      Map<int, DailyReportGrade?> reportGrades, bool isDarkMode) {
    final pending = reports.where((r) => r.status != 'graded').length;
    final graded = reports.where((r) => r.status == 'graded').length;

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
        child: Row(
          mainAxisAlignment: MainAxisAlignment.spaceAround,
          children: [
            _buildStatItem(
              icon: Icons.schedule_rounded,
              value: pending.toString(),
              label: 'Menunggu',
              color: const Color(0xFFF59E0B),
              isDarkMode: isDarkMode,
            ),
            _buildStatItem(
              icon: Icons.check_circle_rounded,
              value: graded.toString(),
              label: 'Dinilai',
              color: const Color(0xFF10B981),
              isDarkMode: isDarkMode,
            ),
          ],
        ));
  }

  Widget _buildStatItem({
    required IconData icon,
    required String value,
    required String label,
    required Color color,
    required bool isDarkMode,
  }) {
    return Column(
      children: [
        Container(
          width: 60,
          height: 60,
          decoration: BoxDecoration(
            color: color.withOpacity(0.1),
            borderRadius: BorderRadius.circular(16),
            border: Border.all(
              color: color.withOpacity(0.2),
              width: 2,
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
        const SizedBox(height: 12),
        Text(
          value,
          style: TextStyle(
            fontSize: 24,
            fontWeight: FontWeight.w800,
            color: isDarkMode ? Colors.white : const Color(0xFF1E293B),
          ),
        ),
        const SizedBox(height: 4),
        Text(
          label,
          style: TextStyle(
            fontSize: 13,
            color:
                isDarkMode ? const Color(0xFF94A3B8) : const Color(0xFF64748B),
            fontWeight: FontWeight.w500,
          ),
        ),
      ],
    );
  }

  Widget _buildReportsList(
    List<DailyReport> reports,
    Map<int, DailyReportGrade?> reportGrades,
    BuildContext context,
    bool isDarkMode,
  ) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: const EdgeInsets.only(bottom: 16),
          child: Text(
            'Semua Laporan',
            style: TextStyle(
              fontSize: 20,
              fontWeight: FontWeight.w700,
              color: isDarkMode ? Colors.white : const Color(0xFF1E293B),
            ),
          ),
        ),
        ...reports.asMap().entries.map((entry) {
          final index = entry.key;
          final report = entry.value;
          final grade =
              reportGrades[report.id]; // Ambil grade dari reportGrades

          return _ReportCard(
            report: report,
            grade: grade, // Pass grade ke card
            onTap: () => context.push('/reports/detail', extra: report),
            isDarkMode: isDarkMode,
            index: index,
          );
        }).toList(),
      ],
    );
  }

  Widget _buildErrorState(BuildContext context, WidgetRef ref) {
    return Container(
      padding: const EdgeInsets.symmetric(vertical: 60),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          const Icon(
            Icons.error_outline_rounded,
            size: 80,
            color: Colors.blue,
          ),
          const SizedBox(height: 24),
          const Text(
            'Terjadi Kesalahan',
            style: TextStyle(
              fontSize: 22,
              fontWeight: FontWeight.w700,
            ),
          ),
          const SizedBox(height: 12),
          const Padding(
            padding: EdgeInsets.symmetric(horizontal: 20),
            child: Text(
              'Gagal memuat data laporan.',
              textAlign: TextAlign.center,
              style: TextStyle(
                fontSize: 15,
              ),
            ),
          ),
          const SizedBox(height: 30),
          ElevatedButton(
            onPressed: () => ref.read(reportProvider.notifier).loadReports(),
            style: ElevatedButton.styleFrom(
              backgroundColor: Colors.blue,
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

  Widget _buildEmptyState(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(vertical: 40),
      width: double.infinity,
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(
            Icons.description_outlined,
            size: 64,
            color: Colors.grey.withOpacity(0.5),
          ),
          const SizedBox(height: 16),
          Text(
            'Belum Ada Laporan',
            style: TextStyle(
              fontSize: 18,
              fontWeight: FontWeight.w700,
              color: Colors.grey.withOpacity(0.7),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildLoadingState() {
    return Column(
      children: [
        _buildShimmerCard(),
        const SizedBox(height: 20),
        _buildShimmerCard(),
        const SizedBox(height: 20),
        _buildShimmerCard(),
      ],
    );
  }

  Widget _buildShimmerCard() {
    return Container(
      padding: const EdgeInsets.all(22),
      decoration: BoxDecoration(
        color: Colors.grey[200],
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
                  color: Colors.grey[300],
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
                        color: Colors.grey[300],
                        borderRadius: BorderRadius.circular(4),
                      ),
                    ),
                    const SizedBox(height: 8),
                    Container(
                      width: 80,
                      height: 16,
                      decoration: BoxDecoration(
                        color: Colors.grey[300],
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
              color: Colors.grey[300],
              borderRadius: BorderRadius.circular(4),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildBottomNav(
      BuildContext context, ThemeData theme, bool isDarkMode, Color lightBlue) {
    final navItems = [
      BottomNavigationBarItem(
        icon: Container(
          padding: const EdgeInsets.all(10),
          decoration: _selectedIndex == 0
              ? BoxDecoration(
                  gradient: LinearGradient(
                    colors: [
                      lightBlue.withOpacity(0.15),
                      lightBlue.withOpacity(0.08),
                    ],
                  ),
                  borderRadius: BorderRadius.circular(14),
                  border: Border.all(
                    color: lightBlue.withOpacity(0.3),
                    width: 1.5,
                  ),
                )
              : null,
          child: Icon(
            _selectedIndex == 0 ? Icons.home_filled : Icons.home_outlined,
            size: 26,
          ),
        ),
        label: 'Home',
      ),
      BottomNavigationBarItem(
        icon: Container(
          padding: const EdgeInsets.all(10),
          decoration: _selectedIndex == 1
              ? BoxDecoration(
                  gradient: LinearGradient(
                    colors: [
                      lightBlue.withOpacity(0.15),
                      lightBlue.withOpacity(0.08),
                    ],
                  ),
                  borderRadius: BorderRadius.circular(14),
                  border: Border.all(
                    color: lightBlue.withOpacity(0.3),
                    width: 1.5,
                  ),
                )
              : null,
          child: Icon(
            _selectedIndex == 1
                ? Icons.camera_alt_rounded
                : Icons.camera_alt_outlined,
            size: 26,
          ),
        ),
        label: 'Absensi',
      ),
      BottomNavigationBarItem(
        icon: Container(
          padding: const EdgeInsets.all(10),
          decoration: _selectedIndex == 2
              ? BoxDecoration(
                  gradient: LinearGradient(
                    colors: [
                      lightBlue.withOpacity(0.15),
                      lightBlue.withOpacity(0.08),
                    ],
                  ),
                  borderRadius: BorderRadius.circular(14),
                  border: Border.all(
                    color: lightBlue.withOpacity(0.3),
                    width: 1.5,
                  ),
                )
              : null,
          child: Icon(
            _selectedIndex == 2
                ? Icons.description_rounded
                : Icons.description_outlined,
            size: 26,
          ),
        ),
        label: 'Laporan',
      ),
      BottomNavigationBarItem(
        icon: Container(
          padding: const EdgeInsets.all(10),
          decoration: _selectedIndex == 3
              ? BoxDecoration(
                  gradient: LinearGradient(
                    colors: [
                      lightBlue.withOpacity(0.15),
                      lightBlue.withOpacity(0.08),
                    ],
                  ),
                  borderRadius: BorderRadius.circular(14),
                  border: Border.all(
                    color: lightBlue.withOpacity(0.3),
                    width: 1.5,
                  ),
                )
              : null,
          child: Icon(
            _selectedIndex == 3 ? Icons.person_rounded : Icons.person_outline,
            size: 26,
          ),
        ),
        label: 'Profil',
      ),
    ];

    final safeCurrentIndex = _selectedIndex.clamp(0, navItems.length - 1);

    return Container(
      margin: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
      decoration: BoxDecoration(
        color: isDarkMode ? const Color(0xFF1E293B) : Colors.white,
        borderRadius: BorderRadius.circular(30),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(isDarkMode ? 0.3 : 0.1),
            blurRadius: 25,
            offset: const Offset(0, 8),
          ),
        ],
        border: Border.all(
          color: isDarkMode ? const Color(0xFF334155) : const Color(0xFFE2E8F0),
          width: 1.5,
        ),
      ),
      child: ClipRRect(
        borderRadius: BorderRadius.circular(30),
        child: BottomNavigationBar(
          currentIndex: safeCurrentIndex,
          onTap: (index) {
            final clampedIndex = index.clamp(0, navItems.length - 1);
            setState(() {
              _selectedIndex = clampedIndex;
            });

            switch (clampedIndex) {
              case 0:
                context.go('/');
                break;
              case 1:
                context.go('/attendance');
                break;
              case 2:
                break;
              case 3:
                context.go('/profile');
                break;
            }
          },
          backgroundColor: Colors.transparent,
          elevation: 0,
          type: BottomNavigationBarType.fixed,
          selectedItemColor: lightBlue,
          unselectedItemColor:
              isDarkMode ? const Color(0xFF94A3B8) : const Color(0xFF64748B),
          selectedLabelStyle: const TextStyle(
            fontSize: 12,
            fontWeight: FontWeight.w700,
          ),
          unselectedLabelStyle: const TextStyle(
            fontSize: 12,
            fontWeight: FontWeight.w500,
          ),
          selectedFontSize: 12,
          unselectedFontSize: 12,
          items: navItems,
        ),
      ),
    );
  }
}

class _ReportCard extends StatelessWidget {
  final DailyReport report;
  final DailyReportGrade? grade; // Grade dari reportGrades state
  final VoidCallback? onTap;
  final bool isDarkMode;
  final int index;

  const _ReportCard({
    required this.report,
    this.grade,
    this.onTap,
    required this.isDarkMode,
    required this.index,
  });

  @override
  Widget build(BuildContext context) {
    final String displayStatus = _getDisplayStatus();
    final Color statusColor = _getStatusColor(displayStatus);
    final IconData statusIcon = _getStatusIcon(displayStatus);

    // Helper function untuk format tanggal
    String _formatDate(DateTime date) {
      final days = [
        'Senin',
        'Selasa',
        'Rabu',
        'Kamis',
        'Jumat',
        'Sabtu',
        'Minggu'
      ];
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

      final dayName = days[date.weekday - 1];
      final day = date.day;
      final month = months[date.month - 1];
      final year = date.year;

      return '$dayName, $day $month $year';
    }

    return Container(
      margin: EdgeInsets.only(bottom: index == 0 ? 0 : 16),
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          onTap: onTap,
          borderRadius: BorderRadius.circular(18),
          child: Container(
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(
              color: isDarkMode ? const Color(0xFF1E293B) : Colors.white,
              borderRadius: BorderRadius.circular(18),
              border: Border.all(
                color: isDarkMode
                    ? const Color(0xFF334155)
                    : const Color(0xFFE2E8F0),
                width: 1.5,
              ),
              boxShadow: [
                BoxShadow(
                  color: Colors.black.withOpacity(isDarkMode ? 0.2 : 0.05),
                  blurRadius: 15,
                  offset: const Offset(0, 5),
                ),
              ],
            ),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Container(
                  width: 70,
                  padding: const EdgeInsets.symmetric(vertical: 10),
                  decoration: BoxDecoration(
                    color: statusColor.withOpacity(0.1),
                    borderRadius: BorderRadius.circular(14),
                    border: Border.all(
                      color: statusColor.withOpacity(0.2),
                      width: 1.5,
                    ),
                  ),
                  child: Column(
                    children: [
                      Icon(
                        statusIcon,
                        size: 22,
                        color: statusColor,
                      ),
                      const SizedBox(height: 6),
                      Text(
                        _getDayName(report.date.weekday),
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w600,
                          color: statusColor,
                        ),
                      ),
                      Text(
                        report.date.day.toString().padLeft(2, '0'),
                        style: TextStyle(
                          fontSize: 20,
                          fontWeight: FontWeight.w800,
                          color: statusColor,
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(width: 16),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Wrap(
                        crossAxisAlignment: WrapCrossAlignment.center,
                        alignment: WrapAlignment.spaceBetween,
                        spacing: 8,
                        runSpacing: 8,
                        children: [
                          Text(
                            _formatDate(report.date),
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
                              horizontal: 10,
                              vertical: 4,
                            ),
                            decoration: BoxDecoration(
                              color: statusColor.withOpacity(0.1),
                              borderRadius: BorderRadius.circular(20),
                              border: Border.all(
                                color: statusColor.withOpacity(0.2),
                                width: 1,
                              ),
                            ),
                            child: Row(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                Icon(statusIcon, size: 12, color: statusColor),
                                const SizedBox(width: 4),
                                Text(
                                  displayStatus,
                                  style: TextStyle(
                                    color: statusColor,
                                    fontWeight: FontWeight.w600,
                                    fontSize: 11,
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 12),
                      Text(
                        report.activities,
                        style: TextStyle(
                          fontSize: 14,
                          color: isDarkMode
                              ? const Color(0xFF94A3B8)
                              : const Color(0xFF64748B),
                          height: 1.5,
                        ),
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                      ),
                      // TAMPILKAN GRADE JIKA ADA
                      if (grade != null) ...[
                        const SizedBox(height: 12),
                        Container(
                          padding: const EdgeInsets.symmetric(
                              horizontal: 12, vertical: 8),
                          decoration: BoxDecoration(
                            gradient: LinearGradient(
                              colors: [
                                const Color(0xFFF59E0B).withOpacity(0.1),
                                const Color(0xFFF59E0B).withOpacity(0.05),
                              ],
                            ),
                            borderRadius: BorderRadius.circular(12),
                            border: Border.all(
                              color: const Color(0xFFF59E0B).withOpacity(0.2),
                              width: 1.5,
                            ),
                          ),
                          child: Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              const Icon(Icons.grade_rounded,
                                  size: 16, color: Color(0xFFF59E0B)),
                              const SizedBox(width: 6),
                              Text(
                                'Nilai: ${grade!.grade}', // Akses dari parameter grade
                                style: const TextStyle(
                                  color: Color(0xFFF59E0B),
                                  fontWeight: FontWeight.w700,
                                  fontSize: 14,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ],
                    ],
                  ),
                ),
                if (report.photoUrl != null && report.photoUrl!.isNotEmpty) ...[
                  const SizedBox(width: 12),
                  Container(
                    width: 60,
                    height: 60,
                    decoration: BoxDecoration(
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(
                        color: isDarkMode
                            ? const Color(0xFF334155)
                            : const Color(0xFFE2E8F0),
                      ),
                    ),
                    child: ClipRRect(
                      borderRadius: BorderRadius.circular(12),
                      child: CachedNetworkImage(
                        imageUrl: '${AppConstants.baseUrl}${report.photoUrl}',
                        fit: BoxFit.cover,
                        placeholder: (context, url) => Container(
                          color: Colors.grey[200],
                          child: const Center(
                              child: CircularProgressIndicator(strokeWidth: 2)),
                        ),
                        errorWidget: (context, url, error) =>
                            const Icon(Icons.error),
                      ),
                    ),
                  ),
                ],
              ],
            ),
          ),
        ),
      ),
    );
  }

  String _getDisplayStatus() {
    switch (report.status) {
      case 'graded':
        return 'Dinilai';
      case 'pending':
        return 'Menunggu';
      default:
        return 'Menunggu';
    }
  }

  Color _getStatusColor(String status) {
    switch (status) {
      case 'Dinilai':
        return const Color(0xFF10B981);
      case 'Menunggu':
        return const Color(0xFFF59E0B);
      default:
        return Colors.grey;
    }
  }

  IconData _getStatusIcon(String status) {
    switch (status) {
      case 'Dinilai':
        return Icons.check_circle_rounded;
      case 'Menunggu':
        return Icons.schedule_rounded;
      default:
        return Icons.help_outline_rounded;
    }
  }

  String _getDayName(int day) {
    const days = ['SEN', 'SEL', 'RAB', 'KAM', 'JUM', 'SAB', 'MIN'];
    return days[day - 1];
  }
}
