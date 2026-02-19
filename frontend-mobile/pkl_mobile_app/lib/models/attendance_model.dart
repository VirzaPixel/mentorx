import 'package:image_picker/image_picker.dart';

class Attendance {
  final int id;
  final int userId;
  final DateTime date;
  final String? notes;
  final int? majorId;
  final String? majorName;
  final DateTime? createdAt;
  final DateTime? updatedAt;

  // Morning
  final String? morningCheckIn;
  final String? morningStatus;
  final String? morningPhotoUrl;

  // Afternoon
  final String? afternoonCheckIn;
  final String? afternoonStatus;
  final String? afternoonPhotoUrl;

  Attendance({
    required this.id,
    required this.userId,
    required this.date,
    this.notes,
    this.majorId,
    this.majorName,
    this.createdAt,
    this.updatedAt,
    this.morningCheckIn,
    this.morningStatus,
    this.morningPhotoUrl,
    this.afternoonCheckIn,
    this.afternoonStatus,
    this.afternoonPhotoUrl,
  });

  factory Attendance.fromJson(Map<String, dynamic> json) {
    // Helper to convert empty string to null
    String? parseStringOrNull(dynamic value) {
      if (value == null) return null;
      final str = value as String;
      return str.isEmpty ? null : str;
    }

    return Attendance(
      id: json['id'] as int? ?? 0,
      userId: json['user_id'] as int? ?? json['userId'] as int? ?? 0,
      date: DateTime.parse(json['date'] as String),
      notes: parseStringOrNull(json['notes']),
      majorId: json['major_id'] as int? ?? json['majorId'] as int?,
      majorName: parseStringOrNull(json['major_name']) ??
          parseStringOrNull(json['majorName']),
      createdAt: json['created_at'] != null
          ? DateTime.parse(json['created_at'] as String)
          : null,
      updatedAt: json['updated_at'] != null
          ? DateTime.parse(json['updated_at'] as String)
          : null,
      morningCheckIn: parseStringOrNull(json['morning_check_in']),
      morningStatus: parseStringOrNull(json['morning_status']),
      morningPhotoUrl: parseStringOrNull(json['morning_photo_url']),
      afternoonCheckIn: parseStringOrNull(json['afternoon_check_in']),
      afternoonStatus: parseStringOrNull(json['afternoon_status']),
      afternoonPhotoUrl: parseStringOrNull(json['afternoon_photo_url']),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'user_id': userId,
      'date': date.toIso8601String(),
      'notes': notes,
      'major_id': majorId,
      'major_name': majorName,
      'created_at': createdAt?.toIso8601String(),
      'updated_at': updatedAt?.toIso8601String(),
      'morning_check_in': morningCheckIn,
      'morning_status': morningStatus,
      'morning_photo_url': morningPhotoUrl,
      'afternoon_check_in': afternoonCheckIn,
      'afternoon_status': afternoonStatus,
      'afternoon_photo_url': afternoonPhotoUrl,
    };
  }

  // Compatibility getter
  String get timeString {
    if (morningCheckIn != null) return morningCheckIn!;
    if (afternoonCheckIn != null) return afternoonCheckIn!;

    final hour = date.hour.toString().padLeft(2, '0');
    final minute = date.minute.toString().padLeft(2, '0');
    return '$hour:$minute';
  }

  // Compatibility getter for photo
  String? get photoUrl => morningPhotoUrl ?? afternoonPhotoUrl;

  String get dateString {
    final days = [
      'Minggu',
      'Senin',
      'Selasa',
      'Rabu',
      'Kamis',
      'Jumat',
      'Sabtu'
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

    // Note: date.weekday is 1 (Mon) to 7 (Sun)
    // List is 0-indexed.
    // Logic: days[date.weekday % 7]
    // DateTime.weekday: Mon=1, Sun=7.
    // 7 % 7 = 0 (Minggu). Correct.
    final dayName = days[date.weekday % 7];
    final monthName = months[date.month - 1];

    return '$dayName, ${date.day} $monthName ${date.year}';
  }
}

class AttendanceCreateRequest {
  final DateTime date;
  final String? time;
  final int? majorId;
  final String? notes;
  final String? photoPath;
  final XFile? photo;
  final String type; // 'morning' or 'afternoon'

  AttendanceCreateRequest({
    required this.date,
    this.time,
    this.majorId,
    this.notes,
    this.photoPath,
    this.photo,
    required this.type,
  });

  Map<String, dynamic> toJson() {
    return {
      'date': date.toIso8601String(),
      'time': time,
      'major_id': majorId,
      'notes': notes,
      'type': type,
    };
  }
}
