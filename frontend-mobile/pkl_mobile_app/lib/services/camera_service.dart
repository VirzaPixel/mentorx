import 'dart:io';
import 'dart:async';
import 'dart:convert';
import 'package:camera/camera.dart';
import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import 'package:path_provider/path_provider.dart';
import 'package:path/path.dart' as path;

class CameraService {
  static final CameraService _instance = CameraService._internal();
  factory CameraService() => _instance;
  CameraService._internal();

  CameraController? _controller;
  final ImagePicker _imagePicker = ImagePicker();
  bool _isCameraInitialized = false;

  CameraController? get controller => _controller;
  bool get isCameraInitialized => _isCameraInitialized;
  bool get isCameraReady => _controller != null && _controller!.value.isInitialized;

  // Get available cameras
  Future<List<CameraDescription>> getAvailableCameras() async {
    try {
      return await availableCameras();
    } catch (e) {
      throw Exception('Failed to get cameras: $e');
    }
  }

  // Initialize camera
  Future<void> initializeCamera(CameraDescription camera) async {
    try {
      _controller = CameraController(
        camera,
        ResolutionPreset.high,
        enableAudio: false,
        imageFormatGroup: ImageFormatGroup.jpeg,
      );

      await _controller!.initialize();
      _isCameraInitialized = true;
    } on CameraException catch (e) {
      throw Exception('Failed to initialize camera: ${e.description}');
    } catch (e) {
      throw Exception('Failed to initialize camera: $e');
    }
  }

  // Take photo
  Future<File> takePicture() async {
    if (!isCameraReady) {
      throw Exception('Camera is not ready');
    }

    try {
      final XFile file = await _controller!.takePicture();
      return File(file.path);
    } on CameraException catch (e) {
      throw Exception('Failed to take picture: ${e.description}');
    }
  }

  // Pick image from gallery
  Future<File?> pickImageFromGallery() async {
    try {
      final XFile? image = await _imagePicker.pickImage(
        source: ImageSource.gallery,
        imageQuality: 85,
        maxWidth: 1080,
      );

      if (image != null) {
        return File(image.path);
      }
      return null;
    } catch (e) {
      throw Exception('Failed to pick image: $e');
    }
  }

  // Convert file to base64
  Future<String> fileToBase64(File file) async {
    try {
      final bytes = await file.readAsBytes();
      return base64Encode(bytes);
    } catch (e) {
      throw Exception('Failed to convert file to base64: $e');
    }
  }

  // Save image to app directory
  Future<File> saveImageToAppDirectory(File imageFile, String fileName) async {
    try {
      final appDir = await getApplicationDocumentsDirectory();
      final savedImage = File(path.join(appDir.path, fileName));
      
      await imageFile.copy(savedImage.path);
      return savedImage;
    } catch (e) {
      throw Exception('Failed to save image: $e');
    }
  }

  // Resize image if needed
  Future<File> resizeImageIfNeeded(File imageFile, {int maxWidth = 1080}) async {
    try {
      // For now, return the original file
      // You can implement image resizing here if needed
      return imageFile;
    } catch (e) {
      throw Exception('Failed to resize image: $e');
    }
  }

  // Get image dimensions
  Future<Size> getImageDimensions(File imageFile) async {
    try {
      final image = await decodeImageFromList(await imageFile.readAsBytes());
      return Size(image.width.toDouble(), image.height.toDouble());
    } catch (e) {
      throw Exception('Failed to get image dimensions: $e');
    }
  }

  // Dispose camera controller
  Future<void> disposeCamera() async {
    if (_controller != null) {
      await _controller!.dispose();
      _controller = null;
      _isCameraInitialized = false;
    }
  }

  // Switch camera
  Future<void> switchCamera() async {
    if (!isCameraReady) return;

    final currentCamera = _controller!.description;
    final cameras = await getAvailableCameras();
    
    if (cameras.length < 2) return;

    final newCamera = cameras.firstWhere(
      (camera) => camera.lensDirection != currentCamera.lensDirection,
      orElse: () => cameras.first,
    );

    await disposeCamera();
    await initializeCamera(newCamera);
  }

  // Flash mode
  Future<void> toggleFlash() async {
    if (!isCameraReady) return;

    try {
      final currentFlashMode = _controller!.value.flashMode;
      FlashMode newFlashMode;

      switch (currentFlashMode) {
        case FlashMode.off:
          newFlashMode = FlashMode.auto;
          break;
        case FlashMode.auto:
          newFlashMode = FlashMode.always;
          break;
        case FlashMode.always:
          newFlashMode = FlashMode.torch;
          break;
        case FlashMode.torch:
          newFlashMode = FlashMode.off;
          break;
      }

      await _controller!.setFlashMode(newFlashMode);
    } on CameraException catch (e) {
      throw Exception('Failed to toggle flash: ${e.description}');
    }
  }

  // Get current flash mode
  FlashMode? get flashMode => _controller?.value.flashMode;

  // Get flash mode icon
  IconData get flashIcon {
    final mode = flashMode;
    switch (mode) {
      case FlashMode.off:
        return Icons.flash_off;
      case FlashMode.auto:
        return Icons.flash_auto;
      case FlashMode.always:
        return Icons.flash_on;
      case FlashMode.torch:
        return Icons.highlight;
      default:
        return Icons.flash_off;
    }
  }

  // Check permissions (simplified)
  Future<bool> checkCameraPermission() async {
    // In a real app, you would check actual permissions
    return true;
  }

  // Create unique filename
  String createUniqueFileName({String prefix = 'attendance'}) {
    final now = DateTime.now();
    final timestamp = '${now.year}${now.month}${now.day}_${now.hour}${now.minute}${now.second}';
    return '${prefix}_$timestamp.jpg';
  }
}

