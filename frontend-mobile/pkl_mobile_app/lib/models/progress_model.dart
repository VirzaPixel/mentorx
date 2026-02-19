class ProgressTracking {
  final int id;
  final int userId;
  final int totalDays;
  final int completedDays;
  final int attendanceCount;
  final int dailyReportCount;
  final int dailyReportGradedCount;
  final double progressPercentage;
  final DateTime lastUpdated;
  final DateTime? createdAt;
  final DateTime? updatedAt;

  ProgressTracking({
    required this.id,
    required this.userId,
    required this.totalDays,
    required this.completedDays,
    required this.attendanceCount,
    required this.dailyReportCount,
    required this.dailyReportGradedCount,
    required this.progressPercentage,
    required this.lastUpdated,
    this.createdAt,
    this.updatedAt,
  });

  factory ProgressTracking.fromJson(Map<String, dynamic> json) {
    return ProgressTracking(
      id: json['id'] as int? ?? 0,
      userId: json['user_id'] as int? ?? json['userId'] as int? ?? 0,
      totalDays: json['total_days'] as int? ?? json['totalDays'] as int? ?? 120,
      completedDays: json['completed_days'] as int? ?? json['completedDays'] as int? ?? 0,
      attendanceCount: json['attendance_count'] as int? ?? json['attendanceCount'] as int? ?? 0,
      dailyReportCount: json['daily_report_count'] as int? ?? json['dailyReportCount'] as int? ?? 0,
      dailyReportGradedCount: json['daily_report_graded_count'] as int? ?? json['dailyReportGradedCount'] as int? ?? 0,
      progressPercentage: (json['progress_percentage'] as num?)?.toDouble() ?? 0.0,
      lastUpdated: DateTime.parse(json['last_updated'] as String),
      createdAt: json['created_at'] != null
          ? DateTime.parse(json['created_at'] as String)
          : null,
      updatedAt: json['updated_at'] != null
          ? DateTime.parse(json['updated_at'] as String)
          : null,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'user_id': userId,
      'total_days': totalDays,
      'completed_days': completedDays,
      'attendance_count': attendanceCount,
      'daily_report_count': dailyReportCount,
      'daily_report_graded_count': dailyReportGradedCount,
      'progress_percentage': progressPercentage,
      'last_updated': lastUpdated.toIso8601String(),
      'created_at': createdAt?.toIso8601String(),
      'updated_at': updatedAt?.toIso8601String(),
    };
  }
}
