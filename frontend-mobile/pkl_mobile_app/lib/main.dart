// lib/main.dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:mentorx/config/theme.dart';
import 'package:mentorx/screens/auth/login_screen.dart';
import 'package:mentorx/screens/dashboard/dashboard_screen.dart';
import 'package:mentorx/screens/attendance/attendance_screen.dart';
import 'package:mentorx/screens/attendance/attendance_history_screen.dart';
import 'package:mentorx/screens/reports/daily_reports_screen.dart';
import 'package:mentorx/screens/profile/profile_screen.dart';
import 'package:mentorx/services/service_locator.dart';
import 'package:mentorx/screens/reports/create_reports_screen.dart';
import 'package:mentorx/screens/reports/report_detail_screen.dart';
import 'package:mentorx/models/daily_report_model.dart';
import 'package:mentorx/screens/attendance/take_attendance_screen.dart';
import 'package:mentorx/screens/splash/splash_screen.dart';
import 'package:flutter_dotenv/flutter_dotenv.dart';
import 'package:intl/date_symbol_data_local.dart';
import 'package:intl/intl.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();

  // Initialize date formatting for Indonesian locale
  // Initialize date formatting for Indonesian and English locales
  await initializeDateFormatting('id_ID', null);
  await initializeDateFormatting('en_US', null);
  Intl.defaultLocale = 'id_ID';

  // Load .env file
  try {
    await dotenv.load(fileName: "assets/.env");
    print('App: Environment variables loaded');
  } catch (e) {
    print('App: Error loading .env file: $e');
  }

  print('App: Starting initialization...');

  try {
    // Initialize services sequentially
    final serviceLocator = ServiceLocator();
    await serviceLocator.initializeAllServices();
    print('App: Services initialized successfully');

    runApp(const ProviderScope(child: MyApp()));
  } catch (e, stack) {
    print('App: Critical initialization error: $e');
    print('Stack trace: $stack');

    // Fallback: run app anyway with error screen
    runApp(
      MaterialApp(
        home: Scaffold(
          body: Center(
            child: Padding(
              padding: const EdgeInsets.all(20.0),
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  const Icon(
                    Icons.error_outline,
                    size: 60,
                    color: Colors.red,
                  ),
                  const SizedBox(height: 20),
                  const Text(
                    'Terjadi Kesalahan',
                    style: TextStyle(
                      fontSize: 20,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  const SizedBox(height: 10),
                  Text(
                    'Error: $e',
                    textAlign: TextAlign.center,
                    style: const TextStyle(color: Colors.grey),
                  ),
                  const SizedBox(height: 20),
                  ElevatedButton(
                    onPressed: () {
                      // Try restarting the app
                      main();
                    },
                    child: const Text('Coba Lagi'),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class MyApp extends ConsumerWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return MaterialApp.router(
      title: 'MentorX',
      debugShowCheckedModeBanner: false,
      theme: AppTheme.lightTheme,
      routerConfig: _router,
    );
  }
}

final _router = GoRouter(
  initialLocation: '/splash',
  routes: [
    GoRoute(
      path: '/splash',
      name: 'splash',
      builder: (context, state) => const SplashScreen(),
    ),
    GoRoute(
      path: '/login',
      name: 'login',
      builder: (context, state) => const LoginScreen(),
    ),

    // Dashboard (sudah ada bottom nav di dalam screen)
    GoRoute(
      path: '/',
      name: 'dashboard',
      builder: (context, state) => const DashboardScreen(),
    ),

    GoRoute(
      path: '/attendance',
      name: 'attendance',
      builder: (context, state) => const AttendanceScreen(),
    ),

    GoRoute(
      path: '/attendance/history',
      name: 'attendance_history',
      builder: (context, state) => const AttendanceHistoryScreen(),
    ),

    // Reports dengan wrapper untuk bottom nav
    GoRoute(
      path: '/reports',
      name: 'reports',
      builder: (context, state) => const DailyReportsScreen(),
    ),

    // Profile langsung tanpa wrapper (sudah ada bottom nav di dalam screen)
    GoRoute(
      path: '/profile',
      name: 'profile',
      builder: (context, state) => const ProfileScreen(),
    ),

    // Sub-routes (tidak ada bottom nav)
    GoRoute(
      path: '/attendance/take',
      name: 'take_attendance',
      builder: (context, state) {
        final type = state.uri.queryParameters['type'];
        return TakeAttendanceScreen(type: type);
      },
    ),

    GoRoute(
      path: '/reports/create',
      name: 'create_report',
      builder: (context, state) {
        final report = state.extra as DailyReport?;
        return CreateReportScreen(report: report);
      },
    ),

    GoRoute(
      path: '/reports/detail',
      name: 'report_detail',
      builder: (context, state) {
        final report = state.extra as DailyReport;
        return ReportDetailScreen(report: report);
      },
    ),
  ],
  errorBuilder: (context, state) => const ErrorScreen(),
);

// Error Screen
class ErrorScreen extends StatelessWidget {
  const ErrorScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(
              Icons.error_outline,
              size: 80,
              color: Colors.red,
            ),
            const SizedBox(height: 20),
            const Text(
              'Halaman Tidak Ditemukan',
              style: TextStyle(
                fontSize: 20,
                fontWeight: FontWeight.bold,
                color: Colors.red,
              ),
            ),
            const SizedBox(height: 10),
            const Text(
              'Halaman yang Anda cari tidak tersedia.',
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 30),
            ElevatedButton(
              onPressed: () => context.go('/'),
              style: ElevatedButton.styleFrom(
                backgroundColor: Colors.blue,
                foregroundColor: Colors.white,
                padding: const EdgeInsets.symmetric(
                  horizontal: 30,
                  vertical: 12,
                ),
              ),
              child: const Text('Kembali ke Dashboard'),
            ),
          ],
        ),
      ),
    );
  }
}
