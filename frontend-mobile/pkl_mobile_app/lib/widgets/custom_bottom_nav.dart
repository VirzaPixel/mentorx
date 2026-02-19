import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

class CustomBottomNav extends StatelessWidget {
  final int currentIndex;
  final bool isDarkMode;

  const CustomBottomNav({
    super.key,
    required this.currentIndex,
    required this.isDarkMode,
  });

  @override
  Widget build(BuildContext context) {
    final lightBlue = const Color(0xFF3B82F6);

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
          currentIndex: currentIndex,
          onTap: (index) {
            if (index == currentIndex) return;

            switch (index) {
              case 0:
                context.go('/');
                break;
              case 1:
                context.go('/attendance');
                break;
              case 2:
                context.go('/reports');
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
          items: [
            _buildNavItem(
                0, Icons.home_filled, Icons.home_outlined, 'Home', lightBlue),
            _buildNavItem(1, Icons.camera_alt_rounded,
                Icons.camera_alt_outlined, 'Absensi', lightBlue),
            _buildNavItem(2, Icons.description_rounded,
                Icons.description_outlined, 'Laporan', lightBlue),
            _buildNavItem(3, Icons.person_rounded, Icons.person_outline,
                'Profil', lightBlue),
          ],
        ),
      ),
    );
  }

  BottomNavigationBarItem _buildNavItem(
    int index,
    IconData activeIcon,
    IconData inactiveIcon,
    String label,
    Color lightBlue,
  ) {
    final isSelected = currentIndex == index;
    return BottomNavigationBarItem(
      icon: Container(
        padding: const EdgeInsets.all(10),
        decoration: isSelected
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
          isSelected ? activeIcon : inactiveIcon,
          size: 24,
        ),
      ),
      label: label,
    );
  }
}
