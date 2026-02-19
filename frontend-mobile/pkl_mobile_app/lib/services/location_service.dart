import 'dart:async';
import 'package:geolocator/geolocator.dart';
import 'package:geocoding/geocoding.dart';

class LocationService {
  static final LocationService _instance = LocationService._internal();
  factory LocationService() => _instance;
  LocationService._internal();

  // Get current position
  Future<Position?> getCurrentPosition() async {
    try {
      // Check if location service is enabled
      final serviceEnabled = await Geolocator.isLocationServiceEnabled();
      if (!serviceEnabled) {
        return null;
      }

      // Check permission
      LocationPermission permission = await Geolocator.checkPermission();
      if (permission == LocationPermission.denied) {
        permission = await Geolocator.requestPermission();
        if (permission == LocationPermission.denied) {
          return null;
        }
      }

      if (permission == LocationPermission.deniedForever) {
        return null;
      }

      // Get position with desired accuracy
      return await Geolocator.getCurrentPosition(
        desiredAccuracy: LocationAccuracy.best,
      );
    } catch (e) {
      return null;
    }
  }

  // Get last known position
  Future<Position?> getLastKnownPosition() async {
    try {
      return await Geolocator.getLastKnownPosition();
    } catch (e) {
      return null;
    }
  }

  // Calculate distance between two coordinates in meters
  double calculateDistance(
    double lat1,
    double lon1,
    double lat2,
    double lon2,
  ) {
    return Geolocator.distanceBetween(lat1, lon1, lat2, lon2);
  }

  // Check if location is within allowed radius
  bool isWithinRadius({
    required double currentLat,
    required double currentLon,
    required double targetLat,
    required double targetLon,
    required double radiusMeters,
  }) {
    final distance = calculateDistance(
      currentLat,
      currentLon,
      targetLat,
      targetLon,
    );
    return distance <= radiusMeters;
  }

  // Get address from coordinates
  Future<String?> getAddressFromCoordinates(
    double latitude,
    double longitude,
  ) async {
    try {
      final placemarks = await placemarkFromCoordinates( // PERBAIKAN: Hapus Geolocator.
        latitude,
        longitude,
      );

      if (placemarks.isNotEmpty) {
        final placemark = placemarks.first;
        // Perbaikan: Periksa null pada properti
        final street = placemark.street ?? '';
        final subLocality = placemark.subLocality ?? '';
        final locality = placemark.locality ?? '';
        
        // Gabungkan hanya bagian yang tidak kosong
        final parts = [
          if (street.isNotEmpty) street,
          if (subLocality.isNotEmpty) subLocality,
          if (locality.isNotEmpty) locality,
        ];
        
        return parts.isNotEmpty ? parts.join(', ') : null;
      }
      return null;
    } catch (e) {
      return null;
    }
  }

  // Format coordinates to string
  String formatCoordinates(double latitude, double longitude) {
    return 'Lat: ${latitude.toStringAsFixed(6)}, Lng: ${longitude.toStringAsFixed(6)}';
  }

  // Get location status
  Future<LocationStatus> getLocationStatus() async {
    try {
      final serviceEnabled = await Geolocator.isLocationServiceEnabled();
      if (!serviceEnabled) {
        return LocationStatus.disabled;
      }

      final permission = await Geolocator.checkPermission();
      if (permission == LocationPermission.denied) {
        return LocationStatus.denied;
      } else if (permission == LocationPermission.deniedForever) {
        return LocationStatus.deniedForever;
      } else if (permission == LocationPermission.whileInUse ||
                 permission == LocationPermission.always) {
        return LocationStatus.granted;
      }

      return LocationStatus.unknown;
    } catch (e) {
      return LocationStatus.unknown;
    }
  }

  // Get formatted location string
  Future<String> getFormattedLocation() async {
    try {
      final position = await getCurrentPosition();
      if (position != null) {
        final address = await getAddressFromCoordinates(
          position.latitude,
          position.longitude,
        );
        
        if (address != null && address.isNotEmpty) {
          return address;
        }
        
        return formatCoordinates(
          position.latitude,
          position.longitude,
        );
      }
      
      return 'Lokasi tidak tersedia';
    } catch (e) {
      return 'Lokasi tidak tersedia';
    }
  }

  // Listen to location updates (optional)
  Stream<Position> getLocationStream() {
    const locationSettings = LocationSettings(
      accuracy: LocationAccuracy.high,
      distanceFilter: 10, // meters
    );

    return Geolocator.getPositionStream(locationSettings: locationSettings);
  }
}

enum LocationStatus {
  disabled,
  denied,
  deniedForever,
  granted,
  unknown,
}

// Helper extension for LocationStatus
extension LocationStatusExtension on LocationStatus {
  String get message {
    switch (this) {
      case LocationStatus.disabled:
        return 'Layanan lokasi dinonaktifkan. Aktifkan untuk melanjutkan.';
      case LocationStatus.denied:
        return 'Izin lokasi ditolak. Izinkan untuk melanjutkan.';
      case LocationStatus.deniedForever:
        return 'Izin lokasi ditolak selamanya. Aktifkan di pengaturan.';
      case LocationStatus.granted:
        return 'Lokasi tersedia';
      case LocationStatus.unknown:
        return 'Status lokasi tidak diketahui';
    }
  }

  bool get canUseLocation {
    return this == LocationStatus.granted;
  }
}

