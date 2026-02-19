import 'package:permission_handler/permission_handler.dart';

class PermissionService {
  static final PermissionService _instance = PermissionService._internal();
  factory PermissionService() => _instance;
  PermissionService._internal();

  // Request camera permission
  Future<bool> requestCameraPermission() async {
    final status = await Permission.camera.request();
    
    if (status.isGranted) {
      return true;
    } else if (status.isDenied) {
      // The user denied permission, show rationale
      return false;
    } else if (status.isPermanentlyDenied) {
      // The user permanently denied permission, navigate to app settings
      await openAppSettings();
      return false;
    }
    
    return false;
  }

  // Request gallery permission
  Future<bool> requestGalleryPermission() async {
    if (await Permission.photos.request().isGranted) {
      return true;
    }
    
    // For iOS 14+, request limited access
    if (await Permission.photosAddOnly.request().isGranted) {
      return true;
    }
    
    final status = await Permission.photos.request();
    
    if (status.isGranted) {
      return true;
    } else if (status.isPermanentlyDenied) {
      await openAppSettings();
      return false;
    }
    
    return false;
  }

  // Request location permission (if needed for attendance)
  Future<bool> requestLocationPermission() async {
    final status = await Permission.location.request();
    
    if (status.isGranted) {
      return true;
    } else if (status.isDenied) {
      return false;
    } else if (status.isPermanentlyDenied) {
      await openAppSettings();
      return false;
    }
    
    return false;
  }

  // Request storage permission
  Future<bool> requestStoragePermission() async {
    if (await Permission.storage.request().isGranted) {
      return true;
    }
    
    final status = await Permission.storage.request();
    
    if (status.isGranted) {
      return true;
    } else if (status.isPermanentlyDenied) {
      await openAppSettings();
      return false;
    }
    
    return false;
  }

  // Check multiple permissions
  Future<Map<Permission, PermissionStatus>> checkMultiplePermissions(
    List<Permission> permissions,
  ) async {
    final statuses = await permissions.request();
    return statuses;
  }

  // Check if camera permission is granted
  Future<bool> isCameraGranted() async {
    return await Permission.camera.isGranted;
  }

  // Check if gallery permission is granted
  Future<bool> isGalleryGranted() async {
    return await Permission.photos.isGranted ||
           await Permission.photosAddOnly.isGranted;
  }

  // Check if location permission is granted
  Future<bool> isLocationGranted() async {
    return await Permission.location.isGranted;
  }

  // Open app settings
  Future<void> openAppSettings() async {
    await openAppSettings();
  }

  // Show permission rationale dialog
  Future<bool> showPermissionRationale({
    required String title,
    required String message,
  }) async {
    // You would implement a custom dialog here
    // For now, just return true to proceed
    return true;
  }

  // Check all required permissions for attendance
  Future<bool> checkAttendancePermissions() async {
    final cameraGranted = await isCameraGranted();
    final locationGranted = await isLocationGranted();
    
    // Camera is required, location is optional
    if (!cameraGranted) {
      final granted = await requestCameraPermission();
      if (!granted) return false;
    }
    
    // Request location if not granted (optional)
    if (!locationGranted) {
      await requestLocationPermission();
    }
    
    return true;
  }

  // Check all required permissions for app
  Future<Map<String, bool>> checkAllPermissions() async {
    return {
      'camera': await isCameraGranted(),
      'gallery': await isGalleryGranted(),
      'location': await isLocationGranted(),
      'storage': await Permission.storage.isGranted,
    };
  }
}

