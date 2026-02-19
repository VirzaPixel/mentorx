import 'package:intl/intl.dart';

class TimeUtils {
  static bool isMorningSession() {
    final now = DateTime.now();
    return now.hour >= 7 && now.hour < 10;
  }

  static bool isAfternoonSession() {
    final now = DateTime.now();
    return now.hour >= 13 && now.hour < 15;
  }

  static bool canTakeAttendance() {
    return isMorningSession() || isAfternoonSession();
  }

  static String getCurrentSession() {
    final now = DateTime.now();

    if (now.hour >= 7 && now.hour < 12) {
      return 'Pagi';
    } else if (now.hour >= 12 && now.hour < 15) {
      return 'Siang';
    } else {
      return 'Tidak ada sesi';
    }
  }

  static String getSessionTimeRange(String session) {
    switch (session) {
      case 'Pagi':
        return '07:00 - 10:00';
      case 'Siang':
        return '13:00 - 15:00';
      default:
        return '';
    }
  }

  static DateTime getWeekStart(DateTime date) {
    return date.subtract(Duration(days: date.weekday - 1));
  }

  static DateTime getWeekEnd(DateTime date) {
    return getWeekStart(date).add(const Duration(days: 6));
  }

  static List<DateTime> getWeekDates(DateTime date) {
    final start = getWeekStart(date);
    return List.generate(7, (index) => start.add(Duration(days: index)));
  }

  static String formatWeekRange(DateTime date) {
    final start = getWeekStart(date);
    final end = getWeekEnd(date);
    return '${DateFormat('d MMM').format(start)} - ${DateFormat('d MMM yyyy').format(end)}';
  }

  static bool isSameDay(DateTime date1, DateTime date2) {
    return date1.year == date2.year &&
        date1.month == date2.month &&
        date1.day == date2.day;
  }

  static String formatDuration(Duration duration) {
    final hours = duration.inHours;
    final minutes = duration.inMinutes.remainder(60);

    if (hours > 0 && minutes > 0) {
      return '${hours}j ${minutes}m';
    } else if (hours > 0) {
      return '$hours jam';
    } else {
      return '$minutes menit';
    }
  }
}
