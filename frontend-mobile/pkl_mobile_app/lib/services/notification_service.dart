import 'dart:async';
import 'package:flutter_local_notifications/flutter_local_notifications.dart';
import 'package:timezone/timezone.dart' as tz;
import 'package:timezone/data/latest.dart' as tz;
import 'package:flutter/material.dart';

class NotificationService {
  static final NotificationService _instance = NotificationService._internal();
  factory NotificationService() => _instance;
  NotificationService._internal();

  late FlutterLocalNotificationsPlugin _flutterLocalNotificationsPlugin;

  Future<void> initialize() async {
    _flutterLocalNotificationsPlugin = FlutterLocalNotificationsPlugin();
    
    // Initialize timezone
    tz.initializeTimeZones();
    
    // Android settings
    const androidSettings = AndroidInitializationSettings('@mipmap/ic_launcher');
    
    // iOS settings
    const iosSettings = DarwinInitializationSettings(
      requestAlertPermission: true,
      requestBadgePermission: true,
      requestSoundPermission: true,
    );
    
    final initSettings = InitializationSettings(
      android: androidSettings,
      iOS: iosSettings,
    );
    
    await _flutterLocalNotificationsPlugin.initialize(
      initSettings,
      onDidReceiveNotificationResponse: (details) {
        // Handle notification tap
      },
    );
  }

  // Show immediate notification
  Future<void> showNotification({
    required String title,
    required String body,
    int id = 0,
    String? payload,
  }) async {
    const androidDetails = AndroidNotificationDetails(
      'attendance_channel',
      'Attendance Notifications',
      channelDescription: 'Notifications for attendance reminders',
      importance: Importance.high,
      priority: Priority.high,
      ticker: 'ticker',
    );
    
    const iosDetails = DarwinNotificationDetails();
    
    final notificationDetails = NotificationDetails(
      android: androidDetails,
      iOS: iosDetails,
    );
    
    await _flutterLocalNotificationsPlugin.show(
      id,
      title,
      body,
      notificationDetails,
      payload: payload,
    );
  }

  // Schedule daily notification
  Future<void> scheduleDailyAttendanceReminder({
    required TimeOfDay time,
    required String title,
    required String body,
  }) async {
    final now = tz.TZDateTime.now(tz.local);
    final scheduledDate = tz.TZDateTime(
      tz.local,
      now.year,
      now.month,
      now.day,
      time.hour,
      time.minute,
    );
    
    // If the time has already passed today, schedule for tomorrow
    if (scheduledDate.isBefore(now)) {
      scheduledDate.add(const Duration(days: 1));
    }
    
    const androidDetails = AndroidNotificationDetails(
      'reminder_channel',
      'Daily Reminders',
      channelDescription: 'Daily attendance reminders',
      importance: Importance.high,
      priority: Priority.high,
    );
    
    const iosDetails = DarwinNotificationDetails();
    
    final notificationDetails = NotificationDetails(
      android: androidDetails,
      iOS: iosDetails,
    );
    
    await _flutterLocalNotificationsPlugin.zonedSchedule(
      1, // ID for attendance reminder
      title,
      body,
      scheduledDate,
      notificationDetails,
      androidScheduleMode: AndroidScheduleMode.exactAllowWhileIdle,
      uiLocalNotificationDateInterpretation:
          UILocalNotificationDateInterpretation.absoluteTime,
      matchDateTimeComponents: DateTimeComponents.time,
    );
  }

  // Schedule morning attendance reminder
  Future<void> scheduleMorningReminder() async {
    await scheduleDailyAttendanceReminder(
      time: const TimeOfDay(hour: 6, minute: 30),
      title: 'Waktunya Absen Pagi!',
      body: 'Jangan lupa absen pagi hari ini (07:00 - 10:00)',
    );
  }

  // Schedule afternoon attendance reminder
  Future<void> scheduleAfternoonReminder() async {
    await scheduleDailyAttendanceReminder(
      time: const TimeOfDay(hour: 12, minute: 30),
      title: 'Waktunya Absen Siang!',
      body: 'Jangan lupa absen siang hari ini (13:00 - 15:00)',
    );
  }

  // Schedule report reminder
  Future<void> scheduleReportReminder() async {
    await scheduleDailyAttendanceReminder(
      time: const TimeOfDay(hour: 16, minute: 0),
      title: 'Laporan Harian',
      body: 'Jangan lupa mengisi laporan harian PKL',
    );
  }

  // Cancel all notifications
  Future<void> cancelAllNotifications() async {
    await _flutterLocalNotificationsPlugin.cancelAll();
  }

  // Cancel specific notification
  Future<void> cancelNotification(int id) async {
    await _flutterLocalNotificationsPlugin.cancel(id);
  }

  // Check notification permissions
  Future<bool> checkNotificationPermissions() async {
    final result = await _flutterLocalNotificationsPlugin
        .resolvePlatformSpecificImplementation<
            IOSFlutterLocalNotificationsPlugin>()
        ?.requestPermissions(
          alert: true,
          badge: true,
          sound: true,
        );
    
    return result ?? false;
  }

  // Show success notification
  Future<void> showSuccessNotification(String message) async {
    await showNotification(
      title: 'Berhasil!',
      body: message,
      id: 100,
    );
  }

  // Show error notification
  Future<void> showErrorNotification(String message) async {
    await showNotification(
      title: 'Perhatian',
      body: message,
      id: 101,
    );
  }

  // Show attendance confirmation
  Future<void> showAttendanceConfirmation(String session) async {
    await showNotification(
      title: 'Absensi $session Berhasil',
      body: 'Absensi $session Anda telah tercatat',
      id: 102,
    );
  }

  // Show report submission confirmation
  Future<void> showReportConfirmation() async {
    await showNotification(
      title: 'Laporan Terkirim',
      body: 'Laporan harian Anda telah berhasil dikirim',
      id: 103,
    );
  }
}

