import 'package:flutter/foundation.dart';
import 'package:mentorx/services/storage_service.dart';
import 'package:mentorx/services/camera_service.dart';
import 'package:mentorx/services/permission_service.dart';
import 'package:mentorx/services/location_service.dart';
import 'package:mentorx/services/notification_service.dart';

class ServiceLocator {
  static final ServiceLocator _instance = ServiceLocator._internal();
  factory ServiceLocator() => _instance;
  ServiceLocator._internal();

  // Services
  StorageService get storageService => StorageService();
  CameraService get cameraService => CameraService();
  PermissionService get permissionService => PermissionService();
  LocationService get locationService => LocationService();
  NotificationService get notificationService => NotificationService();

  // Initialize all services
  Future<void> initializeAllServices() async {
    try {
      // Initialize storage first
      await storageService.init();
      
      // Initialize notification service
      await notificationService.initialize();
      
      debugPrint('All services initialized successfully');
    } catch (e) {
      debugPrint('Error initializing services: $e');
      rethrow;
    }
  }

  // Dispose services if needed
  Future<void> disposeServices() async {
    try {
      await cameraService.disposeCamera();
    } catch (e) {
      debugPrint('Error disposing services: $e');
    }
  }

  // Clear all data (for logout)
  Future<void> clearAllData() async {
    try {
      await storageService.clearAll();
      await cameraService.disposeCamera();
    } catch (e) {
      debugPrint('Error clearing data: $e');
    }
  }
}

