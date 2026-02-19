import 'dart:convert';

class User {
  final int id;
  final String email;
  final String? fullName;
  final String role;
  final int? majorId;
  final String? majorName;
  final String? nis;
  final String? phoneNumber;
  final String? profilePicture;
  final DateTime? createdAt;
  final DateTime? updatedAt;

  User({
    required this.id,
    required this.email,
    this.fullName,
    required this.role,
    this.majorId,
    this.majorName,
    this.nis,
    this.phoneNumber,
    this.profilePicture,
    this.createdAt,
    this.updatedAt,
  });

  factory User.fromJson(Map<String, dynamic> json) {
    return User(
      id: json['id'] as int? ?? 0,
      email: json['email'] as String? ?? '',
      fullName: json['full_name'] as String? ?? json['fullName'] as String?,
      role: json['role'] as String? ?? 'siswa',
      majorId: json['major_id'] as int? ?? json['majorId'] as int?,
      majorName: json['major_name'] as String? ?? json['majorName'] as String?,
      nis: json['nis'] as String?,
      phoneNumber: json['phone_number'] as String? ?? json['phoneNumber'] as String?,
      profilePicture: json['profile_picture'] as String? ?? json['profilePicture'] as String?,
      createdAt: json['created_at'] != null
          ? DateTime.parse(json['created_at'] as String)
          : null,
      updatedAt: json['updated_at'] != null
          ? DateTime.parse(json['updated_at'] as String)
          : null,
    );
  }

  factory User.fromString(String jsonString) {
    return User.fromJson(json.decode(jsonString));
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'email': email,
      'full_name': fullName,
      'role': role,
      'major_id': majorId,
      'major_name': majorName,
      'nis': nis,
      'phone_number': phoneNumber,
      'profile_picture': profilePicture,
      'created_at': createdAt?.toIso8601String(),
      'updated_at': updatedAt?.toIso8601String(),
    };
  }

  String toRawJson() {
    return json.encode(toJson());
  }
}
