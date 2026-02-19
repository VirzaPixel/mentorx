# Flutter Build Environment for Android APK
FROM ubuntu:22.04

# Prevent interactive prompts
ENV DEBIAN_FRONTEND=noninteractive

# Install dependencies
RUN apt-get update && apt-get install -y \
    curl \
    git \
    unzip \
    xz-utils \
    zip \
    libglu1-mesa \
    openjdk-11-jdk \
    wget \
    && rm -rf /var/lib/apt/lists/*

# Set up Android SDK
ENV ANDROID_SDK_ROOT=/opt/android-sdk
RUN mkdir -p ${ANDROID_SDK_ROOT}/cmdline-tools && \
    cd ${ANDROID_SDK_ROOT}/cmdline-tools && \
    wget https://dl.google.com/android/repository/commandlinetools-linux-9477386_latest.zip && \
    unzip commandlinetools-linux-9477386_latest.zip && \
    rm commandlinetools-linux-9477386_latest.zip && \
    mv cmdline-tools latest

ENV PATH=${PATH}:${ANDROID_SDK_ROOT}/cmdline-tools/latest/bin:${ANDROID_SDK_ROOT}/platform-tools

# Accept licenses and install Android SDK components
RUN yes | sdkmanager --licenses && \
    sdkmanager "platform-tools" "platforms;android-33" "build-tools;33.0.0"

# Install Flutter
ENV FLUTTER_VERSION=3.24.0
ENV FLUTTER_HOME=/opt/flutter
RUN git clone --depth 1 --branch ${FLUTTER_VERSION} https://github.com/flutter/flutter.git ${FLUTTER_HOME}
ENV PATH=${PATH}:${FLUTTER_HOME}/bin

# Pre-download Flutter dependencies
RUN flutter doctor -v && \
    flutter precache

# Set working directory
WORKDIR /app

# Copy Flutter project
COPY pkl_mobile_app ./pkl_mobile_app

# Set working directory to Flutter app
WORKDIR /app/pkl_mobile_app

# Get Flutter dependencies
RUN flutter pub get

# Build APK
RUN flutter build apk --release

# The APK will be available at build/app/outputs/flutter-apk/app-release.apk
CMD ["cp", "build/app/outputs/flutter-apk/app-release.apk", "/output/"]
