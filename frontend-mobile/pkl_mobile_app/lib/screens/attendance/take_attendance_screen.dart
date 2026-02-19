import 'dart:io';
import 'package:flutter/foundation.dart' show kIsWeb;
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:camera/camera.dart';
import 'package:mentorx/models/attendance_model.dart';
import 'package:mentorx/widgets/custom_bottom_nav.dart';
import 'package:mentorx/state/attendance_provider.dart';
import 'package:mentorx/state/auth_provider.dart';

class TakeAttendanceScreen extends ConsumerStatefulWidget {
  final String? type;
  const TakeAttendanceScreen({super.key, this.type});

  @override
  ConsumerState<TakeAttendanceScreen> createState() =>
      _TakeAttendanceScreenState();
}

class _TakeAttendanceScreenState extends ConsumerState<TakeAttendanceScreen>
    with WidgetsBindingObserver {
  CameraController? _cameraController;
  bool _isCameraInitialized = false;
  bool _isLoading = false;
  XFile? _capturedImage;

  CameraDescription? _selectedCamera;
  List<CameraDescription> _cameras = [];
  final TextEditingController _notesController = TextEditingController();

  String _selectedType = 'morning';
  bool _isFrontCamera = true;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);

    // Initial selected type logic
    final hour = DateTime.now().hour;
    if (widget.type != null) {
      _selectedType = widget.type!;
    } else if (hour >= 12) {
      _selectedType = 'afternoon';
    } else {
      _selectedType = 'morning';
    }

    // Load latest attendance data immediately
    WidgetsBinding.instance.addPostFrameCallback((_) {
      ref.read(attendanceProvider.notifier).loadAttendances();
    });

    _initializeCamera();
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    _cameraController?.dispose();
    _notesController.dispose();
    super.dispose();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (_cameraController == null || !_cameraController!.value.isInitialized) {
      return;
    }

    if (state == AppLifecycleState.inactive) {
      final controller = _cameraController;
      _cameraController = null;
      setState(() => _isCameraInitialized = false);
      controller?.dispose();
    } else if (state == AppLifecycleState.resumed) {
      _initializeSelectedCamera();
    }
  }

  Future<void> _initializeCamera() async {
    try {
      _cameras = await availableCameras();
      if (_cameras.isEmpty) return;

      _selectedCamera = _cameras.firstWhere(
        (camera) => camera.lensDirection == CameraLensDirection.front,
        orElse: () => _cameras.first,
      );
      _isFrontCamera =
          _selectedCamera!.lensDirection == CameraLensDirection.front;

      await _initializeSelectedCamera();
    } catch (e) {
      debugPrint('Error initializing camera: $e');
    }
  }

  Future<void> _initializeSelectedCamera() async {
    if (_selectedCamera == null) return;

    final controller = CameraController(
      _selectedCamera!,
      ResolutionPreset.medium,
      enableAudio: false,
    );

    try {
      await controller.initialize();
      if (mounted) {
        setState(() {
          _cameraController = controller;
          _isCameraInitialized = true;
        });
      }
    } catch (e) {
      debugPrint('Error initializing selected camera: $e');
    }
  }

  Future<void> _toggleCamera() async {
    if (_cameras.isEmpty) return;

    setState(() => _isCameraInitialized = false);
    _isFrontCamera = !_isFrontCamera;

    _selectedCamera = _cameras.firstWhere(
      (camera) =>
          camera.lensDirection ==
          (_isFrontCamera
              ? CameraLensDirection.front
              : CameraLensDirection.back),
      orElse: () => _cameras.first,
    );

    await _initializeSelectedCamera();
  }

  Future<void> _takePicture() async {
    if (!_isCameraInitialized ||
        _cameraController == null ||
        _cameraController!.value.isTakingPicture) {
      return;
    }

    try {
      final image = await _cameraController!.takePicture();
      if (!mounted) return;
      setState(() => _capturedImage = image);
    } catch (e) {
      if (!mounted) return;
      _showMessage('Gagal mengambil gambar: $e');
    }
  }

  void _retakePicture() {
    setState(() {
      _capturedImage = null;
    });
  }

  Future<void> _submitAttendance() async {
    if (_capturedImage == null) {
      _showMessage('Harap ambil foto terlebih dahulu');
      return;
    }

    setState(() => _isLoading = true);
    final currentUser = ref.read(authStateProvider).user;
    final now = DateTime.now();

    try {
      // Check if user already submitted this session today
      final todayAttendance =
          ref.read(attendanceProvider).latestTodayAttendance;

      if (todayAttendance != null) {
        // Check for duplicate submission
        if (_selectedType == 'morning' &&
            todayAttendance.morningCheckIn != null) {
          _showMessage('Anda sudah melakukan absensi pagi hari ini.');
          setState(() => _isLoading = false);
          return;
        }
        if (_selectedType == 'afternoon' &&
            todayAttendance.afternoonCheckIn != null) {
          _showMessage('Anda sudah melakukan absensi sore hari ini.');
          setState(() => _isLoading = false);
          return;
        }
      }

      // Always use CREATE - backend handles both new and update cases
      final request = AttendanceCreateRequest(
        date: now,
        majorId: currentUser?.majorId,
        notes: _notesController.text.trim().isNotEmpty
            ? _notesController.text.trim()
            : null,
        photoPath: _capturedImage!.path,
        photo: _capturedImage,
        type: _selectedType,
      );

      await ref.read(attendanceProvider.notifier).createAttendance(request);

      if (!mounted) return;
      // Refresh data to update dashboard
      ref.invalidate(attendanceProvider);

      _showSuccessDialog();
    } catch (e) {
      if (!mounted) return;
      _showMessage('Gagal menyimpan absensi: $e');
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  void _showMessage(String message) {
    if (!mounted) return;
    ScaffoldMessenger.of(context)
        .showSnackBar(SnackBar(content: Text(message)));
  }

  void _showSuccessDialog() {
    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (context) => AlertDialog(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
        title: const Text('Berhasil'),
        content: const Text('Absensi Anda telah berhasil disimpan.'),
        actions: [
          TextButton(
            onPressed: () {
              Navigator.pop(context);
              context.go('/');
            },
            child: const Text('Dashboard'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final isDarkMode = Theme.of(context).brightness == Brightness.dark;

    return Scaffold(
      backgroundColor:
          isDarkMode ? const Color(0xFF0F172A) : const Color(0xFFF8FAFC),
      appBar: AppBar(
        title: const Text('Ambil Absensi'),
        elevation: 0,
        backgroundColor: Colors.transparent,
        foregroundColor: isDarkMode ? Colors.white : Colors.black87,
        actions: [
          if (_cameras.length > 1 && _capturedImage == null)
            IconButton(
              icon: const Icon(Icons.flip_camera_ios_rounded),
              onPressed: _toggleCamera,
              tooltip: 'Ganti Kamera',
            ),
        ],
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : SingleChildScrollView(
              padding: const EdgeInsets.all(20),
              child: Column(
                children: [
                  _buildTimeWarning(),
                  const SizedBox(height: 16),
                  _buildTypeSelection(isDarkMode),
                  const SizedBox(height: 24),
                  _buildCameraSection(isDarkMode),
                  const SizedBox(height: 24),
                  _buildNotesField(isDarkMode),
                  const SizedBox(height: 32),
                  _buildActionButtons(isDarkMode),
                ],
              ),
            ),
      bottomNavigationBar: CustomBottomNav(
        currentIndex: 1,
        isDarkMode: isDarkMode,
      ),
    );
  }

  Widget _buildTypeSelection(bool isDarkMode) {
    return Container(
      padding: const EdgeInsets.all(4),
      decoration: BoxDecoration(
        color: isDarkMode ? Colors.white10 : Colors.black12,
        borderRadius: BorderRadius.circular(12),
      ),
      child: Row(
        children: [
          _buildTypeButton('morning', 'Pagi', isDarkMode),
          _buildTypeButton('afternoon', 'Sore', isDarkMode),
        ],
      ),
    );
  }

  Widget _buildTypeButton(String type, String label, bool isDarkMode) {
    final isSelected = _selectedType == type;
    final hour = DateTime.now().hour;

    // Aktifkan logika penguncian sesi
    bool isLocked = false;
    if (type == 'morning' && hour < 6) isLocked = true;
    if (type == 'afternoon' && hour < 12) isLocked = true;

    return Expanded(
      child: GestureDetector(
        onTap: isLocked
            ? () => _showMessage('Sesi $label belum dibuka')
            : () => setState(() => _selectedType = type),
        child: Container(
          padding: const EdgeInsets.symmetric(vertical: 10),
          decoration: BoxDecoration(
            color: isSelected && !isLocked
                ? const Color(0xFF3B82F6)
                : (isSelected && isLocked
                    ? (isDarkMode ? Colors.white12 : Colors.black12)
                    : Colors.transparent),
            borderRadius: BorderRadius.circular(8),
            border: isSelected && isLocked
                ? Border.all(
                    color: isDarkMode ? Colors.white24 : Colors.black26)
                : null,
          ),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              if (isLocked) ...[
                Icon(Icons.lock_clock,
                    size: 14,
                    color: isDarkMode ? Colors.white38 : Colors.black38),
                const SizedBox(width: 4),
              ],
              Text(
                label,
                textAlign: TextAlign.center,
                style: TextStyle(
                  color: isLocked
                      ? (isDarkMode ? Colors.white38 : Colors.black38)
                      : (isSelected
                          ? Colors.white
                          : (isDarkMode ? Colors.white70 : Colors.black87)),
                  fontWeight: FontWeight.bold,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildCameraSection(bool isDarkMode) {
    return Container(
      height: 300,
      width: double.infinity,
      decoration: BoxDecoration(
        color: isDarkMode ? Colors.black26 : Colors.white,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: isDarkMode ? Colors.white10 : Colors.black12),
      ),
      child: ClipRRect(
        borderRadius: BorderRadius.circular(16),
        child: _capturedImage != null
            ? kIsWeb
                ? Image.network(_capturedImage!.path, fit: BoxFit.cover)
                : Image.file(File(_capturedImage!.path), fit: BoxFit.cover)
            : _buildCameraPreview(),
      ),
    );
  }

  Widget _buildCameraPreview() {
    if (!_isCameraInitialized || _cameraController == null) {
      return const Center(child: CircularProgressIndicator());
    }

    return LayoutBuilder(
      builder: (context, constraints) {
        final double containerWidth = constraints.maxWidth;

        // Get camera aspect ratio (usually 4:3 or 16:9)
        // CameraController.value.aspectRatio is height / width in portrait
        double cameraAspectRatio = _cameraController!.value.aspectRatio;

        // In Flutter camera plugin, the aspect ratio is width / height.
        // For portrait, it's usually around 0.75 (3/4) or 0.56 (9/16).
        // Since we want to fill a container that might be shorter/wider,
        // we use a combination of OverflowBox and a properly sized AspectRatio.

        return ClipRRect(
          borderRadius: BorderRadius.circular(16),
          child: OverflowBox(
            alignment: Alignment.center,
            child: FittedBox(
              fit: BoxFit.cover,
              child: SizedBox(
                width: containerWidth,
                height: containerWidth / cameraAspectRatio,
                child: CameraPreview(_cameraController!),
              ),
            ),
          ),
        );
      },
    );
  }

  Widget _buildNotesField(bool isDarkMode) {
    return TextField(
      controller: _notesController,
      maxLines: 3,
      decoration: InputDecoration(
        hintText: 'Tambahkan catatan (opsional)...',
        filled: true,
        fillColor: isDarkMode ? Colors.white10 : Colors.black12,
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: BorderSide.none,
        ),
      ),
    );
  }

  Widget _buildTimeWarning() {
    final now = DateTime.now();
    final hour = now.hour;

    bool isEarly = false;
    bool isLate = false;
    String message = '';

    if (_selectedType == 'morning') {
      if (hour < 6) {
        isEarly = true;
        message = 'Absensi pagi belum dibuka. Mulai pukul 06:00.';
      } else if (hour >= 8) {
        isLate = true;
        message =
            'Sudah melewati jam 08:00. Absensi akan dicatat sebagai TELAT.';
      }
    } else {
      if (hour < 12) {
        isEarly = true;
        message = 'Absensi sore belum dibuka. Mulai pukul 12:00.';
      } else if (hour >= 14) {
        isLate = true;
        message =
            'Sudah melewati jam 14:00. Absensi akan dicatat sebagai TELAT.';
      }
    }

    if (!isEarly && !isLate) return const SizedBox.shrink();

    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: isEarly
            ? Colors.red.withOpacity(0.1)
            : Colors.orange.withOpacity(0.1),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(
            color: isEarly
                ? Colors.red.withOpacity(0.3)
                : Colors.orange.withOpacity(0.3)),
      ),
      child: Row(
        children: [
          Icon(
            isEarly ? Icons.lock_clock_rounded : Icons.warning_amber_rounded,
            color: isEarly ? Colors.red : Colors.orange,
            size: 20,
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Text(
              message,
              style: TextStyle(
                color: isEarly ? Colors.red[700] : Colors.orange[800],
                fontSize: 13,
                fontWeight: FontWeight.w600,
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildActionButtons(bool isDarkMode) {
    final now = DateTime.now();
    final hour = now.hour;

    bool canSubmit = true;
    if (_selectedType == 'morning' && hour < 6) canSubmit = false;

    return Column(
      children: [
        if (_capturedImage == null)
          SizedBox(
            width: double.infinity,
            height: 56, // Slightly taller for premium feel
            child: ElevatedButton.icon(
              onPressed: canSubmit ? _takePicture : null,
              icon: const Icon(Icons.camera_alt_rounded, size: 24),
              label: const Text(
                'Ambil Foto Sekarang',
                style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
              ),
              style: ElevatedButton.styleFrom(
                backgroundColor: const Color(0xFF3B82F6),
                foregroundColor: Colors.white,
                elevation: 4,
                shadowColor: const Color(0xFF3B82F6).withOpacity(0.4),
                shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(16)),
              ),
            ),
          )
        else ...[
          SizedBox(
            width: double.infinity,
            height: 56, // Slightly taller for premium feel
            child: ElevatedButton.icon(
              onPressed: (canSubmit && !_isLoading) ? _submitAttendance : null,
              icon: const Icon(Icons.check_circle_rounded, size: 24),
              label: const Text(
                'Submit Absensi Sekarang',
                style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
              ),
              style: ElevatedButton.styleFrom(
                backgroundColor: const Color(0xFF10B981),
                foregroundColor: Colors.white,
                elevation: 4,
                shadowColor: const Color(0xFF10B981).withOpacity(0.4),
                shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(16)),
              ),
            ),
          ),
          const SizedBox(height: 12),
          TextButton.icon(
            onPressed: _isLoading ? null : _retakePicture,
            icon: const Icon(Icons.refresh),
            label: const Text('Ambil Ulang'),
          ),
        ],
      ],
    );
  }
}
