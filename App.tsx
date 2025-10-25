/**
 * Shizuku APK Installer
 * Android app to install APK files using Shizuku permissions
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  ActivityIndicator,
  SafeAreaView,
  StatusBar,
  NativeModules,
} from 'react-native';
import DocumentPicker from 'react-native-document-picker';

// Real Shizuku service using native module
const { ShizukuModule } = NativeModules;

class ShizukuService {
  static async executeCommand(command: string): Promise<string> {
    try {
      const result = await ShizukuModule.executeCommand(command);
      return result;
    } catch (error: any) {
      throw new Error(`Shizuku command failed: ${error.message}`);
    }
  }

  static async checkShizukuAvailability(): Promise<boolean> {
    try {
      return await ShizukuModule.isShizukuAvailable();
    } catch (error) {
      console.error('Error checking Shizuku availability:', error);
      return false;
    }
  }

  static async testInstallationCapability(): Promise<boolean> {
    try {
      return await ShizukuModule.testInstallationCapability();
    } catch (error) {
      console.error('Error testing installation capability:', error);
      return false;
    }
  }
}

const App = () => {
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const [isInstalling, setIsInstalling] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);

  const addLog = (message: string) => {
    setLogs(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const pickAPKFile = async () => {
    try {
      const result = await DocumentPicker.pick({
        type: [DocumentPicker.types.allFiles],
      });
      
      if (result && result.length > 0 && result[0].name?.endsWith('.apk')) {
        setSelectedFile(result[0].uri);
        setSelectedFileName(result[0].name);
        addLog(`Selected APK: ${result[0].name}`);
      } else {
        Alert.alert('Error', 'Please select a valid APK file');
      }
    } catch (error) {
      console.error('File picker error:', error);
      if ((error as any).code === 'DOCUMENT_PICKER_CANCELED') {
        addLog('File selection cancelled');
      } else {
        Alert.alert('Error', 'Failed to pick file');
      }
    }
  };

  const installAPK = async () => {
    if (!selectedFile) {
      Alert.alert('Error', 'Please select an APK file first');
      return;
    }

    setIsInstalling(true);
    addLog('Starting APK installation...');

    try {
      // Check Shizuku availability
      const shizukuAvailable = await ShizukuService.checkShizukuAvailability();
      if (!shizukuAvailable) {
        Alert.alert('Error', 'Shizuku service not available. Please ensure Shizuku is installed and running.');
        addLog('Shizuku service not available');
        return;
      }

      addLog('Shizuku service available');

      // Execute the installation commands using Shizuku
      const commands = [
        `cp "${selectedFile}" /data/local/tmp/install.tmp.apk`,
        'pm install --install-reason 3 /data/local/tmp/install.tmp.apk',
        'rm /data/local/tmp/install.tmp.apk'
      ];

      for (const command of commands) {
        addLog(`Executing: ${command}`);
        try {
          const result = await ShizukuService.executeCommand(command);
          addLog(`Success: ${command}\nOutput: ${result}`);
        } catch (error) {
          throw new Error(`Command failed: ${command}\nError: ${error}`);
        }
      }

      addLog('APK installation completed successfully!');
      Alert.alert('Success', 'APK installed successfully!');
      
    } catch (error) {
      console.error('Installation error:', error);
      addLog(`Installation failed: ${error}`);
      Alert.alert('Error', 'APK installation failed. Please check logs for details.');
    } finally {
      setIsInstalling(false);
    }
  };

  const clearLogs = () => {
    setLogs([]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      <View style={styles.header}>
        <Text style={styles.title}>Shizuku APK Installer</Text>
        <Text style={styles.subtitle}>Install APK files using Shizuku permissions</Text>
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.controls}>
          <TouchableOpacity 
            style={[styles.button, styles.pickButton]}
            onPress={pickAPKFile}
            disabled={isInstalling}
          >
            <Text style={styles.buttonText}>
              {selectedFile ? 'Change APK File' : 'Select APK File'}
            </Text>
          </TouchableOpacity>

          {selectedFile && (
            <Text style={styles.fileInfo}>
              Selected: {selectedFile.split('/').pop()}
            </Text>
          )}

          <TouchableOpacity 
            style={[styles.button, styles.installButton, !selectedFile && styles.buttonDisabled]}
            onPress={installAPK}
            disabled={!selectedFile || isInstalling}
          >
            {isInstalling ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Install APK</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.button, styles.clearButton]}
            onPress={clearLogs}
          >
            <Text style={styles.buttonText}>Clear Logs</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.logsContainer}>
          <Text style={styles.logsTitle}>Installation Logs:</Text>
          <ScrollView style={styles.logs}>
            {logs.map((log, index) => (
              <Text key={index} style={styles.logEntry}>
                {log}
              </Text>
            ))}
          </ScrollView>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#2196F3',
    padding: 20,
    paddingTop: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#fff',
    textAlign: 'center',
    marginTop: 5,
    opacity: 0.9,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  controls: {
    marginBottom: 20,
  },
  button: {
    padding: 15,
    borderRadius: 8,
    marginVertical: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pickButton: {
    backgroundColor: '#4CAF50',
  },
  installButton: {
    backgroundColor: '#2196F3',
  },
  clearButton: {
    backgroundColor: '#FF9800',
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  fileInfo: {
    textAlign: 'center',
    marginVertical: 10,
    fontSize: 14,
    color: '#666',
  },
  logsContainer: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 10,
  },
  logsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  logs: {
    maxHeight: 200,
  },
  logEntry: {
    fontSize: 12,
    fontFamily: 'monospace',
    marginBottom: 2,
    color: '#333',
  },
});

export default App;
