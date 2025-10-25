# Shizuku APK Installer - Build Instructions

This guide provides complete instructions for building and running the Shizuku APK Installer Android application.

## Prerequisites

### 1. Android Development Environment
- **Android Studio** (latest version)
- **Android SDK** (API level 23+)
- **Java Development Kit** (JDK 11+)
- **Node.js** (16+)
- **React Native CLI**

### 2. Environment Setup

Set up environment variables:
```bash
# Windows
set ANDROID_HOME=C:\Users\%USERNAME%\AppData\Local\Android\Sdk
set PATH=%PATH%;%ANDROID_HOME%\platform-tools;%ANDROID_HOME%\tools

# macOS/Linux
export ANDROID_HOME=$HOME/Library/Android/sdk
export PATH=$PATH:$ANDROID_HOME/platform-tools:$ANDROID_HOME/tools
```

### 3. Install Dependencies

```bash
# Install project dependencies
npm install

# Install Android build tools
cd android && ./gradlew build
```

## Building the Application

### Development Build

1. **Start Metro bundler:**
   ```bash
   npx react-native start
   ```

2. **Build and run on Android (in separate terminal):**
   ```bash
   npx react-native run-android
   ```

### Production Build

1. **Generate release APK:**
   ```bash
   cd android && ./gradlew assembleRelease
   ```

2. **The APK will be generated at:**
   ```
   android/app/build/outputs/apk/release/app-release.apk
   ```

## Installation Requirements

### Shizuku Setup

For the app to work properly, you need:

1. **Install Shizuku** on your Android device
2. **Start Shizuku service** (via ADB or root)
3. **Grant permissions** to the app through Shizuku

### Device Preparation

1. Enable **Developer Options**
2. Enable **USB Debugging**
3. Install **Shizuku** from official sources
4. Start Shizuku service using ADB:
   ```bash
   adb shell sh /sdcard/Android/data/moe.shizuku.privileged.api/start.sh
   ```

## Testing the Application

### Manual Testing Steps

1. **Install the APK** on a test device
2. **Start Shizuku service**
3. **Launch the app**
4. **Test file picker** - Select an APK file
5. **Test installation** - Verify commands execute correctly
6. **Check logs** - Monitor installation progress

### Automated Testing

```bash
# Run unit tests
npm test

# Run Android tests
cd android && ./gradlew test
```

## Troubleshooting

### Common Build Issues

1. **Gradle build fails:**
   ```bash
   cd android && ./gradlew clean
   ```

2. **Native module not found:**
   - Ensure ShizukuModule is properly registered in MainApplication.kt
   - Rebuild the project: `npx react-native run-android`

3. **Permissions errors:**
   - Verify all permissions are in AndroidManifest.xml
   - Check Shizuku service is running

4. **File picker not working:**
   - Verify storage permissions are granted
   - Check if the device has file access

### Shizuku Integration Issues

1. **Shizuku not detected:**
   - Ensure Shizuku service is running
   - Check if the device has proper permissions
   - Verify the native module is correctly implemented

2. **Command execution fails:**
   - Check Shizuku service status
   - Verify command syntax is correct
   - Monitor Logcat for detailed errors

## Advanced Configuration

### Customizing Build

Edit `android/app/build.gradle` for:
- Version codes
- Signing configurations
- Build flavors
- ProGuard rules

### Adding Features

To extend the application:

1. **Add new native modules** in `android/app/src/main/java/`
2. **Update React Native interface** in `App.tsx`
3. **Register new modules** in `ShizukuPackage.java`
4. **Update permissions** in `AndroidManifest.xml`

## Deployment

### App Store Preparation

1. **Generate signed APK:**
   ```bash
   cd android && ./gradlew assembleRelease
   ```

2. **Create app bundle:**
   ```bash
   cd android && ./gradlew bundleRelease
   ```

3. **Prepare store listing:**
   - Screenshots
   - App description
   - Privacy policy

### Security Considerations

- The app requires elevated permissions via Shizuku
- Ensure proper error handling for failed installations
- Implement user confirmation for sensitive operations
- Consider adding rate limiting for command execution

## Support

For issues with:
- **React Native setup**: Check [React Native documentation](https://reactnative.dev/docs/getting-started)
- **Shizuku integration**: Refer to [Shizuku documentation](https://shizuku.rikka.app/)
- **Android development**: Consult [Android developer guides](https://developer.android.com/guide)

## License

This project is licensed under the MIT License. See LICENSE file for details.
