import 'dart:convert';
import 'package:dio/dio.dart';
import 'package:http_parser/http_parser.dart';
import 'package:flutter/foundation.dart';
import 'package:image_picker/image_picker.dart';
import 'package:pretty_dio_logger/pretty_dio_logger.dart';
import 'package:mentorx/config/constants.dart';
import 'package:mentorx/services/storage_service.dart';
import 'package:mentorx/models/user_model.dart';
import 'package:mentorx/models/attendance_model.dart';
import 'package:mentorx/models/daily_report_model.dart';
import 'package:mentorx/models/schedule_model.dart';
import 'package:mentorx/models/progress_model.dart';

/// Response wrapper untuk Golang SuccessResponse format
class ApiResponse<T> {
  final bool success;
  final String message;
  final T? data;
  final int? count;

  ApiResponse({
    required this.success,
    required this.message,
    this.data,
    this.count,
  });

  factory ApiResponse.fromJson(
    Map<String, dynamic> json,
    T Function(Map<String, dynamic>)? fromJson,
  ) {
    T? responseData;
    if (fromJson != null && json['data'] != null) {
      if (json['data'] is Map<String, dynamic>) {
        responseData = fromJson(json['data'] as Map<String, dynamic>);
      }
    }

    return ApiResponse<T>(
      success: json['success'] as bool? ?? false,
      message: json['message'] as String? ?? '',
      data: responseData,
      count: json['count'] as int?,
    );
  }

  static ApiResponse<List<T>> fromListJson<T>(
    Map<String, dynamic> json,
    T Function(Map<String, dynamic>) fromJson,
  ) {
    List<T> data = [];
    if (json['data'] is List) {
      for (var item in json['data'] as List) {
        if (item is Map<String, dynamic>) {
          data.add(fromJson(item));
        }
      }
    }

    return ApiResponse<List<T>>(
      success: json['success'] as bool? ?? false,
      message: json['message'] as String? ?? '',
      data: data,
      count: json['count'] as int?,
    );
  }
}

/// Main API Service untuk Golang backend
class ApiService {
  final Dio _dio;
  final StorageService _storageService;

  /// Constructor dengan dependency injection
  ApiService({
    required Dio dio,
    required StorageService storageService,
  })  : _dio = dio,
        _storageService = storageService;

  /// Factory method untuk membuat ApiService dengan konfigurasi yang benar
  static Future<ApiService> create() async {
    final storageService = StorageService();
    await storageService.init();

    final dio = Dio(
      BaseOptions(
        baseUrl: AppConstants.baseUrl,
        contentType: null, // Allow Dio to auto-detect (JSON or Multipart)
        connectTimeout: Duration(milliseconds: AppConstants.connectTimeout),
        receiveTimeout: Duration(milliseconds: AppConstants.receiveTimeout),
        headers: {
          'Accept': 'application/json',
        },
      ),
    );

    debugPrint('🌐 ApiService created with baseUrl: ${AppConstants.baseUrl}');

    // Add interceptors
    if (kDebugMode) {
      dio.interceptors.add(PrettyDioLogger(
        requestHeader: true,
        requestBody: true,
        responseBody: true,
        error: true,
        compact: true,
      ));
    }

    // Add auth interceptor
    dio.interceptors.add(InterceptorsWrapper(
      onRequest: (options, handler) async {
        final token = await storageService.getToken();
        if (token != null && token.isNotEmpty) {
          options.headers['Authorization'] = 'Bearer $token';
        }
        return handler.next(options);
      },
      onError: (DioException error, handler) async {
        if (error.response?.statusCode == 401) {
          await storageService.clearAll();
        }
        return handler.next(error);
      },
    ));

    return ApiService(dio: dio, storageService: storageService);
  }

  /// ============ HELPER METHODS ============

  /// Handle response dengan format Golang SuccessResponse untuk single object
  ApiResponse<T> _handleResponse<T>(
    Response response,
    T Function(Map<String, dynamic>)? fromJson,
  ) {
    final data = response.data;

    if (data is Map<String, dynamic>) {
      return ApiResponse.fromJson(data, fromJson);
    } else {
      T? responseData;
      if (fromJson != null && data is Map<String, dynamic>) {
        responseData = fromJson(data);
      }

      return ApiResponse<T>(
        success: response.statusCode! >= 200 && response.statusCode! < 300,
        message: 'Success',
        data: responseData,
      );
    }
  }

  /// Throw exception dari error response
  Exception _handleError(DioException e) {
    if (e.response != null) {
      final response = e.response!;
      final data = response.data;

      if (data is Map<String, dynamic>) {
        try {
          final apiResponse = ApiResponse.fromJson(data, null);
          String? errorMessage = apiResponse.message;

          // If message is empty, check for 'error' field (common in some Gin responses)
          if (errorMessage.isEmpty && data.containsKey('error')) {
            errorMessage = data['error'] as String?;
          }

          return Exception(errorMessage != null && errorMessage.isNotEmpty
              ? errorMessage
              : 'Terjadi kesalahan (Status: ${response.statusCode})');
        } catch (_) {
          return Exception(
              'Error ${response.statusCode}: ${response.statusMessage}');
        }
      }
    }

    if (e.type == DioExceptionType.connectionTimeout ||
        e.type == DioExceptionType.receiveTimeout ||
        e.type == DioExceptionType.sendTimeout) {
      return Exception('Koneksi timeout. Periksa koneksi internet Anda.');
    }

    if (e.type == DioExceptionType.connectionError) {
      return Exception('Tidak dapat terhubung ke server.');
    }

    return Exception('Terjadi kesalahan: ${e.message}');
  }

  /// ============ AUTHENTICATION ============

  /// Login - FIXED VERSION
  Future<ApiResponse<Map<String, dynamic>>> login({
    required String email,
    required String password,
  }) async {
    try {
      final response = await _dio.post(
        '/api/auth/login',
        data: {
          'email': email,
          'password': password,
        },
      );

      debugPrint('🔍 Raw login response: ${response.data}');

      // Parse response
      final responseData = response.data as Map<String, dynamic>;
      final success = responseData['success'] as bool? ?? false;
      final message = responseData['message'] as String? ?? '';

      if (success) {
        // Ambil data dari response
        final data = responseData['data'] as Map<String, dynamic>?;

        debugPrint('📦 Data from response: $data');

        if (data != null) {
          // Simpan token
          final token = data['token'] as String?;
          if (token != null && token.isNotEmpty) {
            await _storageService.saveToken(token);
            debugPrint(
                '✅ Token saved: ${token.substring(0, token.length > 10 ? 10 : token.length)}...');
          } else {
            debugPrint('⚠️ No token in data');
          }

          // Simpan user data
          final userData = data['user'] as Map<String, dynamic>?;
          if (userData != null) {
            final userJson = json.encode(userData);
            await _storageService.saveUserData(userJson);
            debugPrint('✅ User data saved: ${userData['email'] ?? 'no email'}');
          } else {
            // User tidak ada di nested data, coba ambil dari data langsung
            debugPrint('⚠️ User not in data.user, checking data directly...');

            // Filter untuk ambil hanya user fields (exclude token)
            final userFields = Map<String, dynamic>.from(data);
            userFields.remove('token');

            if (userFields.isNotEmpty) {
              final userJson = json.encode(userFields);
              await _storageService.saveUserData(userJson);
              debugPrint('✅ User data saved from direct data');
            } else {
              debugPrint('❌ No user data found');
            }
          }

          return ApiResponse<Map<String, dynamic>>(
            success: true,
            message: message,
            data: data,
          );
        } else {
          // Data null tapi success true - coba ambil dari root level
          debugPrint(
              '⚠️ Response success but data is null, checking root level...');
          debugPrint('📦 Full response: $responseData');

          final token = responseData['token'] as String?;
          final userData = responseData['user'] as Map<String, dynamic>?;

          if (token != null && token.isNotEmpty) {
            await _storageService.saveToken(token);
            debugPrint('✅ Token saved from root level');
          }

          if (userData != null) {
            final userJson = json.encode(userData);
            await _storageService.saveUserData(userJson);
            debugPrint('✅ User data saved from root level');
          } else {
            debugPrint('❌ No user data in response');
          }

          // Return full response as data
          return ApiResponse<Map<String, dynamic>>(
            success: true,
            message: message,
            data: responseData,
          );
        }
      } else {
        return ApiResponse<Map<String, dynamic>>(
          success: false,
          message: message.isNotEmpty ? message : 'Login gagal',
          data: null,
        );
      }
    } on DioException catch (e) {
      debugPrint('❌ Login DioException: ${e.message}');
      debugPrint('❌ Request Path: ${e.requestOptions.path}');
      debugPrint('❌ Base URL: ${e.requestOptions.baseUrl}');
      throw _handleError(e);
    } catch (e) {
      debugPrint('❌ Login unexpected error: $e');
      throw Exception('Terjadi kesalahan: $e');
    }
  }

  /// Logout
  Future<void> logout() async {
    try {
      await _dio.post('/api/auth/logout');
    } catch (e) {
      // Even if server logout fails, clear local storage
    } finally {
      await _storageService.clearAll();
    }
  }

  /// Refresh token
  Future<String?> refreshToken() async {
    try {
      final response = await _dio.post('/api/auth/refresh');
      final apiResponse = _handleResponse<Map<String, dynamic>>(response, null);

      if (apiResponse.success && apiResponse.data != null) {
        final token = apiResponse.data!['token'] as String?;
        if (token != null) {
          await _storageService.saveToken(token);
          return token;
        }
      }
      return null;
    } catch (e) {
      return null;
    }
  }

  /// ============ PROFILE ============

  /// Get user profile
  Future<User> getProfile() async {
    try {
      final response = await _dio.get('/api/profile');

      // DEBUG: Print raw response
      debugPrint('🔍 Raw profile response: ${response.data}');

      final apiResponse =
          _handleResponse<User>(response, (data) => User.fromJson(data));

      if (apiResponse.success && apiResponse.data != null) {
        final user = apiResponse.data!;
        debugPrint('✅ Profile fetched: ${user.email} | NIS: ${user.nis}');

        // Simpan ke storage
        await _storageService.saveUserData(json.encode(user.toJson()));
        return user;
      } else {
        throw Exception(apiResponse.message);
      }
    } on DioException catch (e) {
      debugPrint('❌ Profile fetch error: ${e.response?.data}');
      throw _handleError(e);
    }
  }

  /// Update profile
  Future<User> updateProfile(Map<String, dynamic> data) async {
    try {
      final response = await _dio.put(
        '/api/profile',
        data: data,
      );

      final apiResponse =
          _handleResponse<User>(response, (data) => User.fromJson(data));

      if (apiResponse.success && apiResponse.data != null) {
        final user = apiResponse.data!;
        await _storageService.saveUserData(json.encode(user.toJson()));
        return user;
      } else {
        throw Exception(apiResponse.message);
      }
    } on DioException catch (e) {
      throw _handleError(e);
    }
  }

  Future<List<Attendance>> getMyAttendances() async {
    try {
      debugPrint('🌐 Fetching attendances...');
      final response = await _dio.get('/api/siswa/attendances/me');

      // Cek structure response
      if (response.data is Map<String, dynamic>) {
        final responseData = response.data as Map<String, dynamic>;
        final success = responseData['success'] as bool? ?? false;

        if (success) {
          final data = responseData['data'];

          if (data is List) {
            final attendances = <Attendance>[];

            for (var item in data) {
              if (item is Map<String, dynamic>) {
                try {
                  // Konversi ke Map dengan semua field yang diperlukan
                  final attendanceData = Map<String, dynamic>.from(item);

                  // Tambahkan field notes jika tidak ada
                  if (!attendanceData.containsKey('notes')) {
                    attendanceData['notes'] = null;
                  }

                  // Tambahkan field time dari date jika tidak ada
                  if (!attendanceData.containsKey('time') &&
                      attendanceData['date'] != null) {
                    final dateStr = attendanceData['date'] as String;
                    final date = DateTime.parse(dateStr);
                    attendanceData['time'] =
                        '${date.hour.toString().padLeft(2, '0')}:${date.minute.toString().padLeft(2, '0')}';
                  }

                  final attendance = Attendance.fromJson(attendanceData);
                  attendances.add(attendance);
                  debugPrint(
                      '✅ Parsed attendance: ${attendance.id} - ${attendance.date}');
                } catch (e) {
                  debugPrint('❌ Error parsing item: $e');
                  debugPrint('❌ Item: $item');
                }
              }
            }

            debugPrint('✅ Total attendances: ${attendances.length}');
            return attendances;
          }
        }
      }

      return [];
    } on DioException catch (e) {
      debugPrint('❌ API Error: ${e.message}');
      if (e.response?.statusCode == 401) {
        await _storageService.clearAll();
        throw Exception('Sesi telah berakhir. Silakan login kembali.');
      }
      throw Exception('Gagal mengambil data absensi');
    } catch (e) {
      debugPrint('❌ Unexpected error: $e');
      throw Exception('Terjadi kesalahan');
    }
  }

  /// Create attendance
  Future<Attendance> createAttendance(AttendanceCreateRequest request) async {
    try {
      final Map<String, dynamic> data = {
        'date': request.date.toIso8601String(),
        'notes': request.notes ?? '',
        'type': request.type,
      };

      if (request.photo != null) {
        final bytes = await request.photo!.readAsBytes();
        data['photo'] = MultipartFile.fromBytes(
          bytes,
          filename: request.photo!.name.isEmpty
              ? 'attendance.jpg'
              : request.photo!.name,
          contentType: MediaType('image', 'jpeg'),
        );
      }

      final formData = FormData.fromMap(data);

      final response = await _dio.post(
        '/api/siswa/attendances',
        data: formData,
      );

      final apiResponse = _handleResponse<Attendance>(
          response, (data) => Attendance.fromJson(data));

      if (apiResponse.success && apiResponse.data != null) {
        return apiResponse.data!;
      } else {
        throw Exception(apiResponse.message);
      }
    } on DioException catch (e) {
      throw _handleError(e);
    }
  }

  /// Update attendance
  Future<Attendance> updateAttendance(int id, Map<String, dynamic> data) async {
    try {
      final Map<String, dynamic> formMap = {};

      if (data.containsKey('notes')) {
        formMap['notes'] = data['notes'] ?? '';
      }

      // Handle morning check in time
      if (data.containsKey('morning_check_in')) {
        formMap['morning_check_in'] = data['morning_check_in'];
      }

      // Handle afternoon check in time
      if (data.containsKey('afternoon_check_in')) {
        formMap['afternoon_check_in'] = data['afternoon_check_in'];
      }

      // Handle morning photo
      if (data.containsKey('morning_photo') && data['morning_photo'] != null) {
        final photo = data['morning_photo'];
        if (photo is XFile) {
          final bytes = await photo.readAsBytes();
          formMap['morning_photo'] = MultipartFile.fromBytes(
            bytes,
            filename: photo.name.isEmpty ? 'morning_photo.jpg' : photo.name,
            contentType: MediaType('image', 'jpeg'),
          );
        }
      }

      // Handle afternoon photo
      if (data.containsKey('afternoon_photo') &&
          data['afternoon_photo'] != null) {
        final photo = data['afternoon_photo'];
        if (photo is XFile) {
          final bytes = await photo.readAsBytes();
          formMap['afternoon_photo'] = MultipartFile.fromBytes(
            bytes,
            filename: photo.name.isEmpty ? 'afternoon_photo.jpg' : photo.name,
            contentType: MediaType('image', 'jpeg'),
          );
        }
      }

      final formData = FormData.fromMap(formMap);

      final response = await _dio.put(
        '/api/siswa/attendances/$id',
        data: formData,
      );

      final apiResponse = _handleResponse<Attendance>(
          response, (data) => Attendance.fromJson(data));

      if (apiResponse.success && apiResponse.data != null) {
        return apiResponse.data!;
      } else {
        throw Exception(apiResponse.message);
      }
    } on DioException catch (e) {
      throw _handleError(e);
    }
  }

  /// Delete attendance
  Future<void> deleteAttendance(int id) async {
    try {
      final response = await _dio.delete('/api/siswa/attendances/$id');

      final apiResponse = _handleResponse<dynamic>(response, null);

      if (!apiResponse.success) {
        throw Exception(apiResponse.message);
      }
    } on DioException catch (e) {
      throw _handleError(e);
    }
  }

  Future<List<DailyReport>> getMyDailyReports() async {
    try {
      final response = await _dio.get('/api/siswa/reports/daily/me');

      if (response.data is Map<String, dynamic>) {
        final Map<String, dynamic> responseData = response.data;

        if (responseData['success'] == true) {
          final data = responseData['data'];

          if (data is List) {
            final reports = <DailyReport>[];
            for (var item in data) {
              if (item is Map<String, dynamic>) {
                try {
                  final report = DailyReport.fromJson(item);
                  reports.add(report);
                } catch (e) {
                  // Skip jika error parsing
                  continue;
                }
              }
            }
            return reports;
          }
        }
      } else if (response.data is List) {
        final List data = response.data;
        final reports = <DailyReport>[];
        for (var item in data) {
          if (item is Map<String, dynamic>) {
            try {
              final report = DailyReport.fromJson(item);
              reports.add(report);
            } catch (e) {
              continue;
            }
          }
        }
        return reports;
      }

      return [];
    } on DioException catch (e) {
      if (e.response?.statusCode == 401) {
        await _storageService.clearAll();
        throw Exception('Sesi telah berakhir. Silakan login kembali.');
      }

      if (e.type == DioExceptionType.connectionTimeout ||
          e.type == DioExceptionType.receiveTimeout ||
          e.type == DioExceptionType.sendTimeout) {
        throw Exception('Koneksi timeout. Periksa koneksi internet Anda.');
      }

      if (e.type == DioExceptionType.connectionError) {
        throw Exception('Tidak dapat terhubung ke server.');
      }

      throw Exception('Gagal mengambil data laporan.');
    } catch (e) {
      throw Exception('Terjadi kesalahan: $e');
    }
  }

  Future<DailyReport> createDailyReport(
      DailyReportCreateRequest request) async {
    try {
      dynamic data;

      if (request.photo != null) {
        final bytes = await request.photo!.readAsBytes();
        data = FormData.fromMap({
          'date':
              '${request.date.year}-${request.date.month.toString().padLeft(2, '0')}-${request.date.day.toString().padLeft(2, '0')}',
          'activities': request.activities,
          'activity': request.activity ?? '',
          'photo': MultipartFile.fromBytes(
            bytes,
            filename: request.photo!.name.isEmpty
                ? 'daily_report.jpg'
                : request.photo!.name,
            contentType: MediaType('image', 'jpeg'),
          ),
        });
      } else {
        // Use FormData even without photo because backend now uses PostForm
        data = FormData.fromMap({
          'date':
              '${request.date.year}-${request.date.month.toString().padLeft(2, '0')}-${request.date.day.toString().padLeft(2, '0')}',
          'activities': request.activities,
          'activity': request.activity ?? '',
        });
      }

      final response = await _dio.post(
        '/api/siswa/reports/daily',
        data: data,
      );

      final apiResponse = _handleResponse<DailyReport>(
          response, (data) => DailyReport.fromJson(data));

      if (apiResponse.success && apiResponse.data != null) {
        return apiResponse.data!;
      } else {
        throw Exception(apiResponse.message);
      }
    } on DioException catch (e) {
      throw _handleError(e);
    }
  }

  /// Get daily report grade
  Future<DailyReportGrade?> getDailyReportGrade(int reportId) async {
    try {
      final response = await _dio.get('/api/reports/daily/$reportId/grade');

      final apiResponse = _handleResponse<DailyReportGrade?>(
          response, (data) => DailyReportGrade.fromJson(data));

      if (apiResponse.success && apiResponse.data != null) {
        return apiResponse.data!;
      }
      return null;
    } on DioException catch (e) {
      if (e.response?.statusCode == 404) {
        return null;
      }
      throw _handleError(e);
    }
  }

  /// Update daily report
  Future<DailyReport> updateDailyReport(
      int id, Map<String, dynamic> data) async {
    try {
      FormData formData = FormData();

      if (data.containsKey('activities')) {
        formData.fields.add(MapEntry('activities', data['activities']));
      }

      if (data.containsKey('photo') && data['photo'] != null) {
        final photo = data['photo'];
        if (photo is XFile) {
          final bytes = await photo.readAsBytes();
          formData.files.add(MapEntry(
            'photo',
            MultipartFile.fromBytes(
              bytes,
              filename: photo.name.isEmpty ? 'report_update.jpg' : photo.name,
              contentType: MediaType('image', 'jpeg'),
            ),
          ));
        }
      }

      final response = await _dio.put(
        '/api/siswa/reports/daily/$id',
        data: formData,
      );

      final apiResponse = _handleResponse<DailyReport>(
          response, (data) => DailyReport.fromJson(data));

      if (apiResponse.success && apiResponse.data != null) {
        return apiResponse.data!;
      } else {
        throw Exception(apiResponse.message);
      }
    } on DioException catch (e) {
      throw _handleError(e);
    }
  }

  /// Delete daily report
  Future<void> deleteDailyReport(int id) async {
    try {
      final response = await _dio.delete('/api/siswa/reports/daily/$id');

      final apiResponse = _handleResponse<dynamic>(response, null);

      if (!apiResponse.success) {
        throw Exception(apiResponse.message);
      }
    } on DioException catch (e) {
      throw _handleError(e);
    }
  }

  /// ============ SCHEDULES ============

  Future<List<Schedule>> getSchedules() async {
    try {
      final response = await _dio.get('/api/schedules');

      if (response.data is Map<String, dynamic>) {
        final responseData = response.data as Map<String, dynamic>;
        final success = responseData['success'] as bool? ?? false;

        if (success) {
          final data = responseData['data'];

          if (data is List) {
            final schedules = <Schedule>[];

            for (var item in data) {
              if (item is Map<String, dynamic>) {
                try {
                  final schedule = Schedule.fromJson(item);
                  schedules.add(schedule);
                } catch (_) {
                  // Skip item jika error parsing
                  continue;
                }
              }
            }

            return schedules;
          }
        }
      }

      // Jika format response berbeda
      if (response.data is List) {
        final data = response.data as List;
        final schedules = <Schedule>[];

        for (var item in data) {
          if (item is Map<String, dynamic>) {
            try {
              final schedule = Schedule.fromJson(item);
              schedules.add(schedule);
            } catch (_) {
              continue;
            }
          }
        }

        return schedules;
      }

      return [];
    } on DioException catch (e) {
      if (e.response?.statusCode == 401) {
        await _storageService.clearAll();
        throw Exception('Sesi telah berakhir. Silakan login kembali.');
      }

      if (e.type == DioExceptionType.connectionTimeout ||
          e.type == DioExceptionType.receiveTimeout ||
          e.type == DioExceptionType.sendTimeout) {
        throw Exception('Koneksi timeout. Periksa koneksi internet Anda.');
      }

      if (e.type == DioExceptionType.connectionError) {
        throw Exception('Tidak dapat terhubung ke server.');
      }

      throw Exception('Gagal mengambil data jadwal');
    } catch (_) {
      throw Exception('Terjadi kesalahan');
    }
  }

  /// ============ PROGRESS TRACKING ============

  /// Get my progress
  Future<ProgressTracking> getMyProgress() async {
    try {
      final response = await _dio.get('/api/siswa/progress/me');

      final apiResponse = _handleResponse<ProgressTracking>(
          response, (data) => ProgressTracking.fromJson(data));

      if (apiResponse.success && apiResponse.data != null) {
        return apiResponse.data!;
      } else {
        throw Exception(apiResponse.message);
      }
    } on DioException catch (e) {
      throw _handleError(e);
    }
  }

  /// ============ UTILITY METHODS ============

  /// Check connection
  Future<bool> checkConnection() async {
    try {
      final response = await _dio.get(
        '/api/health',
        options: Options(receiveTimeout: const Duration(seconds: 5)),
      );
      return response.statusCode == 200;
    } catch (e) {
      return false;
    }
  }

  /// Upload file
  Future<String> uploadFile(XFile file, {String fieldName = 'file'}) async {
    try {
      final bytes = await file.readAsBytes();
      final formData = FormData.fromMap({
        fieldName: MultipartFile.fromBytes(bytes, filename: file.name),
      });

      final response = await _dio.post(
        '/api/upload',
        data: formData,
      );

      final apiResponse = _handleResponse<Map<String, dynamic>>(response, null);

      if (apiResponse.success && apiResponse.data != null) {
        return apiResponse.data!['url'] as String;
      } else {
        throw Exception(apiResponse.message);
      }
    } on DioException catch (e) {
      throw _handleError(e);
    }
  }
}
