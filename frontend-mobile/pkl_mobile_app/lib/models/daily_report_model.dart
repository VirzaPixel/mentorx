import 'package:image_picker/image_picker.dart';

class DailyReport {
  final int id;
  final int userId;
  final DateTime date;
  final String activities;
  final String? activity;
  final String status;
  final int? reviewedBy;
  final DateTime? reviewedAt;
  final int? majorId;
  final String? majorName;
  final DateTime? createdAt;
  final DateTime? updatedAt;
  final String? photoUrl;

  DailyReport({
    required this.id,
    required this.userId,
    required this.date,
    required this.activities,
    this.activity,
    required this.status,
    this.reviewedBy,
    this.reviewedAt,
    this.majorId,
    this.majorName,
    this.createdAt,
    this.updatedAt,
    this.photoUrl,
  });

  factory DailyReport.fromJson(Map<String, dynamic> json) {
    return DailyReport(
      id: json['id'] as int? ?? 0,
      userId: json['user_id'] as int? ?? json['userId'] as int? ?? 0,
      date: DateTime.parse(json['date'] as String),
      activities: json['activities'] as String? ?? '',
      activity: json['activity'] as String?,
      status: json['status'] as String? ?? 'pending',
      reviewedBy: json['reviewed_by'] as int? ?? json['reviewedBy'] as int?,
      reviewedAt: json['reviewed_at'] != null
          ? DateTime.parse(json['reviewed_at'] as String)
          : null,
      majorId: json['major_id'] as int? ?? json['majorId'] as int?,
      majorName: json['major_name'] as String? ?? json['majorName'] as String?,
      createdAt: json['created_at'] != null
          ? DateTime.parse(json['created_at'] as String)
          : null,
      updatedAt: json['updated_at'] != null
          ? DateTime.parse(json['updated_at'] as String)
          : null,
      photoUrl: json['photo_url'] as String?,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'user_id': userId,
      'date': date.toIso8601String(),
      'activities': activities,
      'activity': activity,
      'status': status,
      'reviewed_by': reviewedBy,
      'reviewed_at': reviewedAt?.toIso8601String(),
      'major_id': majorId,
      'major_name': majorName,
      'created_at': createdAt?.toIso8601String(),
      'updated_at': updatedAt?.toIso8601String(),
      'photo_url': photoUrl,
    };
  }

  String get statusText {
    switch (status.toLowerCase()) {
      case 'graded':
        return 'Sudah Dinilai';
      case 'pending':
      default:
        return 'Menunggu Review';
    }
  }

  DailyReport copyWith({
    int? id,
    int? userId,
    DateTime? date,
    String? activities,
    String? activity,
    String? status,
    int? reviewedBy,
    DateTime? reviewedAt,
    int? majorId,
    String? majorName,
    DateTime? createdAt,
    DateTime? updatedAt,
    String? photoUrl,
  }) {
    return DailyReport(
      id: id ?? this.id,
      userId: userId ?? this.userId,
      date: date ?? this.date,
      activities: activities ?? this.activities,
      activity: activity ?? this.activity,
      status: status ?? this.status,
      reviewedBy: reviewedBy ?? this.reviewedBy,
      reviewedAt: reviewedAt ?? this.reviewedAt,
      majorId: majorId ?? this.majorId,
      majorName: majorName ?? this.majorName,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
      photoUrl: photoUrl ?? this.photoUrl,
    );
  }
}

class DailyReportCreateRequest {
  final DateTime date;
  final String activities;
  final String? activity;
  final int? majorId;
  final String? photoPath;
  final XFile? photo;

  DailyReportCreateRequest({
    required this.date,
    required this.activities,
    this.activity,
    this.majorId,
    this.photoPath,
    this.photo,
  });

  Map<String, dynamic> toJson() {
    return {
      'date': date.toIso8601String(),
      'activities': activities,
      'activity': activity,
      'major_id': majorId,
    };
  }
}

class DailyReportGrade {
  final int id;
  final int dailyReportId;
  final String grade;
  final String? notes;
  final int gradedBy;
  final String? signatureUrl;
  final DateTime? createdAt;
  final DateTime? updatedAt;

  DailyReportGrade({
    required this.id,
    required this.dailyReportId,
    required this.grade,
    this.notes,
    required this.gradedBy,
    this.signatureUrl,
    this.createdAt,
    this.updatedAt,
  });

  factory DailyReportGrade.fromJson(Map<String, dynamic> json) {
    return DailyReportGrade(
      id: json['id'] as int? ?? 0,
      dailyReportId:
          json['daily_report_id'] as int? ?? json['dailyReportId'] as int? ?? 0,
      grade: json['grade'] as String? ?? '',
      notes: json['notes'] as String?,
      gradedBy: json['graded_by'] as int? ?? json['gradedBy'] as int? ?? 0,
      signatureUrl:
          json['signature_url'] as String? ?? json['signatureUrl'] as String?,
      createdAt: json['created_at'] != null
          ? DateTime.parse(json['created_at'] as String)
          : null,
      updatedAt: json['updated_at'] != null
          ? DateTime.parse(json['updated_at'] as String)
          : null,
    );
  }

  double get numericGrade {
    switch (grade.toUpperCase()) {
      case 'A':
        return 4.0;
      case 'B':
        return 3.0;
      case 'C':
        return 2.0;
      case 'D':
        return 1.0;
      case 'E':
        return 0.0;
      default:
        return double.tryParse(grade) ?? 0.0;
    }
  }
}
