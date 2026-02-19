// lib/screens/splash/splash_screen.dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:mentorx/services/service_locator.dart';

class SplashScreen extends ConsumerStatefulWidget {
  const SplashScreen({super.key});

  @override
  ConsumerState<SplashScreen> createState() => _SplashScreenState();
}

class _SplashScreenState extends ConsumerState<SplashScreen> {
  bool _initialized = false;
  String? _errorMessage;

  @override
  void initState() {
    super.initState();
    _initializeApp();
  }

  Future<void> _initializeApp() async {
    try {
      print('SplashScreen: Starting app initialization...');

      // Tambahkan delay untuk memastikan semua widget sudah siap
      await Future.delayed(const Duration(milliseconds: 500));

      print('SplashScreen: Services already initialized in main()');

      // Navigasi berdasarkan kondisi
      await Future.delayed(const Duration(milliseconds: 1000));

      // Cek apakah user sudah login sebelumnya
      final serviceLocator = ServiceLocator();
      final isLoggedIn = await serviceLocator.storageService.isLoggedIn();

      print('SplashScreen: User logged in: $isLoggedIn');

      if (mounted) {
        if (isLoggedIn) {
          context.go('/');
        } else {
          context.go('/login');
        }
      }
    } catch (e) {
      print('SplashScreen: Error: $e');
      setState(() {
        _errorMessage = 'Gagal memuat aplikasi: $e';
      });

      // Tetap lanjut ke login screen setelah delay
      await Future.delayed(const Duration(seconds: 2));

      if (mounted) {
        context.go('/login');
      }
    } finally {
      setState(() {
        _initialized = true;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.white,
      body: SafeArea(
        child: Center(
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              ClipRRect(
                borderRadius: BorderRadius.circular(25),
                child: Image.asset(
                  'assets/images/logo.png',
                  width: 120,
                  height: 120,
                  fit: BoxFit.cover,
                  errorBuilder: (context, error, stackTrace) => Container(
                    width: 120,
                    height: 120,
                    decoration: BoxDecoration(
                      color: Colors.blue.withOpacity(0.1),
                      shape: BoxShape.circle,
                    ),
                    child: const Icon(Icons.school_rounded,
                        size: 70, color: Colors.blue),
                  ),
                ),
              ),
              const SizedBox(height: 30),
              const Text(
                'MentorX',
                style: TextStyle(
                  fontSize: 32,
                  fontWeight: FontWeight.w900,
                  color: Color(0xFF1D4ED8),
                  letterSpacing: 1.5,
                ),
              ),
              const SizedBox(height: 10),
              Text(
                'Sistem Absensi & Laporan PKL',
                style: TextStyle(
                  fontSize: 14,
                  color: Colors.grey[600],
                  fontWeight: FontWeight.w500,
                ),
              ),
              const SizedBox(height: 40),
              if (!_initialized)
                const CircularProgressIndicator(
                  color: Colors.blue,
                ),
              if (_initialized && _errorMessage != null) ...[
                const SizedBox(height: 20),
                const Icon(
                  Icons.error_outline,
                  color: Colors.red,
                  size: 30,
                ),
                const SizedBox(height: 10),
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 40),
                  child: Text(
                    _errorMessage!,
                    textAlign: TextAlign.center,
                    style: const TextStyle(color: Colors.red),
                  ),
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }
}
