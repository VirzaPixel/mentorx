class Schedule {
  final int id;
  final int? majorId;
  final String? majorName;
  final DateTime startDate;
  final DateTime endDate;
  final String description;
  final int createdBy;
  final DateTime? createdAt;
  final DateTime? updatedAt;
  final String title;
  final List<ScheduleDay> days;

  Schedule({
    required this.id,
    this.majorId,
    this.majorName,
    required this.startDate,
    required this.endDate,
    required this.description,
    required this.createdBy,
    this.createdAt,
    this.updatedAt,
    required this.title,
    required this.days,
  });

  factory Schedule.fromJson(Map<String, dynamic> json) {
    return Schedule(
      id: json['id'] as int? ?? 0,
      majorId: json['major_id'] as int? ?? json['majorId'] as int?,
      majorName: json['major_name'] as String? ?? json['majorName'] as String?,
      startDate: json['start_date'] != null
          ? DateTime.parse(json['start_date'] as String)
          : DateTime.now(),
      endDate: json['end_date'] != null
          ? DateTime.parse(json['end_date'] as String)
          : DateTime.now(),
      description: json['description'] as String? ?? '',
      createdBy: json['created_by'] as int? ?? json['createdBy'] as int? ?? 0,
      createdAt: json['created_at'] != null
          ? DateTime.parse(json['created_at'] as String)
          : null,
      updatedAt: json['updated_at'] != null
          ? DateTime.parse(json['updated_at'] as String)
          : null,
      title: json['title'] as String? ?? '',
      days: json['days'] != null
          ? (json['days'] as List<dynamic>)
              .map((e) => ScheduleDay.fromJson(e as Map<String, dynamic>))
              .toList()
          : [],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'major_id': majorId,
      'major_name': majorName,
      'start_date': startDate.toIso8601String(),
      'end_date': endDate.toIso8601String(),
      'description': description,
      'created_by': createdBy,
      'created_at': createdAt?.toIso8601String(),
      'updated_at': updatedAt?.toIso8601String(),
      'title': title,
      'days': days.map((e) => e.toJson()).toList(),
    };
  }
}

class ScheduleDay {
  final int id;
  final String dayName;
  final DateTime date;
  final String workStartTime;
  final String workEndTime;
  final String breakStartTime;
  final String breakEndTime;
  final String activity;

  ScheduleDay({
    required this.id,
    required this.dayName,
    required this.date,
    this.workStartTime = '07:00',
    this.workEndTime = '15:00',
    this.breakStartTime = '12:00',
    this.breakEndTime = '12:45',
    this.activity = '',
  });

  factory ScheduleDay.fromJson(Map<String, dynamic> json) {
    return ScheduleDay(
      id: json['id'] as int? ?? 0,
      dayName: json['day_name'] as String? ?? '',
      date: json['date'] != null
          ? DateTime.parse(json['date'] as String)
          : DateTime.now(),
      workStartTime: json['work_start_time'] as String? ?? '07:00',
      workEndTime: json['work_end_time'] as String? ?? '15:00',
      breakStartTime: json['break_start_time'] as String? ?? '12:00',
      breakEndTime: json['break_end_time'] as String? ?? '12:45',
      activity: json['activity'] as String? ?? '',
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'day_name': dayName,
      'date': date.toIso8601String(),
      'work_start_time': workStartTime,
      'work_end_time': workEndTime,
      'break_start_time': breakStartTime,
      'break_end_time': breakEndTime,
      'activity': activity,
    };
  }
}

class WeeklySchedule {
  final List<Schedule> schedules;
  final DateTime weekStart;
  final DateTime weekEnd;

  WeeklySchedule({
    required this.schedules,
    required this.weekStart,
    required this.weekEnd,
  });
}
