import 'package:formz/formz.dart';

enum EmailValidationError { invalid, empty }

class Email extends FormzInput<String, EmailValidationError> {
  const Email.pure() : super.pure('');
  const Email.dirty([super.value = '']) : super.dirty();

  static final RegExp _emailRegExp = RegExp(
    r'^[a-zA-Z0-9.!#$%&’*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*$',
  );

  @override
  EmailValidationError? validator(String? value) {
    if (value == null || value.isEmpty) {
      return EmailValidationError.empty;
    }
    if (!_emailRegExp.hasMatch(value)) {
      return EmailValidationError.invalid;
    }
    return null;
  }
}

enum PasswordValidationError { empty, tooShort }

class Password extends FormzInput<String, PasswordValidationError> {
  const Password.pure() : super.pure('');
  const Password.dirty([super.value = '']) : super.dirty();

  @override
  PasswordValidationError? validator(String? value) {
    if (value == null || value.isEmpty) {
      return PasswordValidationError.empty;
    }
    if (value.length < 6) {
      return PasswordValidationError.tooShort;
    }
    return null;
  }
}

enum RequiredFieldValidationError { empty }

class RequiredField extends FormzInput<String, RequiredFieldValidationError> {
  const RequiredField.pure() : super.pure('');
  const RequiredField.dirty([super.value = '']) : super.dirty();

  @override
  RequiredFieldValidationError? validator(String? value) {
    if (value == null || value.isEmpty) {
      return RequiredFieldValidationError.empty;
    }
    return null;
  }
}

class Validators {
  static String? validateEmail(String? value) {
    if (value == null || value.isEmpty) {
      return 'Email tidak boleh kosong';
    }
    if (!RegExp(r'^[a-zA-Z0-9.]+@[a-zA-Z0-9]+\.[a-zA-Z]+').hasMatch(value)) {
      return 'Format email tidak valid';
    }
    return null;
  }

  static String? validatePassword(String? value) {
    if (value == null || value.isEmpty) {
      return 'Password tidak boleh kosong';
    }
    if (value.length < 6) {
      return 'Password minimal 6 karakter';
    }
    return null;
  }

  static String? validateRequired(String? value, String fieldName) {
    if (value == null || value.isEmpty) {
      return '$fieldName tidak boleh kosong';
    }
    return null;
  }

  static bool isValidAttendanceTime(DateTime dateTime) {
    final hour = dateTime.hour;
    final minute = dateTime.minute;

    // Morning: 07:00 - 10:00
    final isMorningValid = (hour > 7 || (hour == 7 && minute >= 0)) &&
        (hour < 10 || (hour == 10 && minute <= 0));

    // Afternoon: 13:00 - 15:00
    final isAfternoonValid = (hour > 13 || (hour == 13 && minute >= 0)) &&
        (hour < 15 || (hour == 15 && minute <= 0));

    return isMorningValid || isAfternoonValid;
  }

  static String getAttendanceSession(DateTime dateTime) {
    final hour = dateTime.hour;

    if (hour >= 7 && hour < 12) {
      return 'Pagi';
    } else if (hour >= 12 && hour < 15) {
      return 'Siang';
    } else {
      return 'Di luar jam absensi';
    }
  }
}
