import 'package:flutter/material.dart';
import 'package:intl/intl.dart';

// ============ DAILY REPORT MODEL ============

class DailyReport {
  final int id;
  final int userId;
  final DateTime date;
  final String activities;
  final String? activity;
  final int? majorId;
  final String status;
  final DateTime createdAt;
  final DateTime updatedAt;

  DailyReport({
    required this.id,
    required this.userId,
    required this.date,
    required this.activities,
    this.activity,
    this.majorId,
    required this.status,
    required this.createdAt,
    required this.updatedAt,
  });

  factory DailyReport.fromJson(Map<String, dynamic> json) {
    // Parse tanggal dari format YYYY-MM-DD
    DateTime parseDate(String dateString) {
      try {
        return DateFormat('yyyy-MM-dd').parse(dateString);
      } catch (e) {
        return DateTime.tryParse(dateString) ?? DateTime.now();
      }
    }

    return DailyReport(
      id: json['id'] as int? ?? 0,
      userId: json['user_id'] as int? ?? 0,
      date: parseDate(json['date'].toString()),
      activities: json['activities']?.toString() ?? '',
      activity: json['activity']?.toString(),
      majorId: json['major_id'] as int?,
      status: json['status']?.toString() ?? 'pending',
      createdAt: DateTime.tryParse(json['created_at'].toString()) ?? DateTime.now(),
      updatedAt: DateTime.tryParse(json['updated_at'].toString()) ?? DateTime.now(),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'user_id': userId,
      'date': DateFormat('yyyy-MM-dd').format(date),
      'activities': activities,
      'activity': activity,
      'major_id': majorId,
      'status': status,
      'created_at': createdAt.toIso8601String(),
      'updated_at': updatedAt.toIso8601String(),
    };
  }

  Map<String, dynamic> toCreateJson() {
    return {
      'date': DateFormat('yyyy-MM-dd').format(date),
      'activities': activities,
      if (activity != null) 'activity': activity,
      if (majorId != null) 'major_id': majorId,
    };
  }

  bool get isReviewed => status == 'reviewed';
  
  String get dateString {
    return DateFormat('dd/MM/yyyy').format(date);
  }
  
  String get statusText {
    switch (status.toLowerCase()) {
      case 'pending':
        return 'Menunggu Review';
      case 'reviewed':
        return 'Sudah Direview';
      case 'graded':
        return 'Sudah Dinilai';
      default:
        return status;
    }
  }

  DailyReport copyWith({
    int? id,
    int? userId,
    DateTime? date,
    String? activities,
    String? activity,
    int? majorId,
    String? status,
    DateTime? createdAt,
    DateTime? updatedAt,
  }) {
    return DailyReport(
      id: id ?? this.id,
      userId: userId ?? this.userId,
      date: date ?? this.date,
      activities: activities ?? this.activities,
      activity: activity ?? this.activity,
      majorId: majorId ?? this.majorId,
      status: status ?? this.status,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
    );
  }

  @override
  String toString() {
    return 'DailyReport(id: $id, date: $date, status: $status)';
  }
}

// ============ DAILY REPORT GRADE MODEL ============

class DailyReportGrade {
  final int id;
  final int dailyReportId;
  final String grade;
  final String? notes;
  final int gradedBy;
  final String? signatureUrl;
  final DateTime createdAt;
  final DateTime updatedAt;

  DailyReportGrade({
    required this.id,
    required this.dailyReportId,
    required this.grade,
    this.notes,
    required this.gradedBy,
    this.signatureUrl,
    required this.createdAt,
    required this.updatedAt,
  });

  factory DailyReportGrade.fromJson(Map<String, dynamic> json) {
    return DailyReportGrade(
      id: json['id'] as int,
      dailyReportId: json['daily_report_id'] as int,
      grade: json['grade'] as String,
      notes: json['notes'] as String?,
      gradedBy: json['graded_by'] as int,
      signatureUrl: json['signature_url'] as String?,
      createdAt: DateTime.parse(json['created_at'] as String),
      updatedAt: DateTime.parse(json['updated_at'] as String),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'daily_report_id': dailyReportId,
      'grade': grade,
      'notes': notes,
      'graded_by': gradedBy,
      'signature_url': signatureUrl,
      'created_at': createdAt.toIso8601String(),
      'updated_at': updatedAt.toIso8601String(),
    };
  }

  double get numericGrade {
    switch (grade) {
      case 'A': return 4.0;
      case 'A-': return 3.7;
      case 'B+': return 3.3;
      case 'B': return 3.0;
      case 'B-': return 2.7;
      case 'C+': return 2.3;
      case 'C': return 2.0;
      case 'D': return 1.0;
      case 'E': return 0.0;
      default: return 0.0;
    }
  }

  Color get gradeColor {
    switch (grade) {
      case 'A':
      case 'A-':
        return const Color(0xFF4CAF50); // Green
      case 'B+':
      case 'B':
      case 'B-':
        return const Color(0xFF2196F3); // Blue
      case 'C+':
      case 'C':
        return const Color(0xFFFF9800); // Orange
      case 'D':
      case 'E':
        return const Color(0xFFF44336); // Red
      default:
        return const Color(0xFF9E9E9E); // Grey
    }
  }
}

// ============ DAILY REPORT CREATE REQUEST ============

class DailyReportCreateRequest {
  final DateTime date;
  final String activities;
  final String? activity;
  final int? majorId;

  DailyReportCreateRequest({
    required this.date,
    required this.activities,
    this.activity,
    this.majorId,
  });

  Map<String, dynamic> toJson() {
    // Format: YYYY-MM-DD (sesuai permintaan API)
    final formattedDate = '${date.year}-${date.month.toString().padLeft(2, '0')}-${date.day.toString().padLeft(2, '0')}';
    
    return {
      'date': formattedDate,
      'activities': activities,
      if (activity != null) 'activity': activity,
      if (majorId != null) 'major_id': majorId,
    };
  }
}
