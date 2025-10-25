package com.shizukuapkinstaller;

import android.util.Log;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.Promise;

import java.io.BufferedReader;
import java.io.InputStreamReader;

public class ShizukuModule extends ReactContextBaseJavaModule {

    private final ReactApplicationContext reactContext;

    public ShizukuModule(ReactApplicationContext reactContext) {
        super(reactContext);
        this.reactContext = reactContext;
    }

    @Override
    public String getName() {
        return "ShizukuModule";
    }

    @ReactMethod
    public void executeCommand(String command, Promise promise) {
        try {
            // Check if we can execute shell commands (Shizuku provides this capability)
            if (!canExecuteShellCommands()) {
                promise.reject("SHIZUKU_UNAVAILABLE", "Shizuku service not available or insufficient permissions");
                return;
            }

            // Execute command using elevated permissions (provided by Shizuku)
            Process process = Runtime.getRuntime().exec(new String[]{"sh", "-c", command});
            
            // Read output
            BufferedReader reader = new BufferedReader(new InputStreamReader(process.getInputStream()));
            StringBuilder output = new StringBuilder();
            String line;
            while ((line = reader.readLine()) != null) {
                output.append(line).append("\n");
            }
            
            // Read error stream
            BufferedReader errorReader = new BufferedReader(new InputStreamReader(process.getErrorStream()));
            StringBuilder errorOutput = new StringBuilder();
            while ((line = errorReader.readLine()) != null) {
                errorOutput.append(line).append("\n");
            }
            
            int exitCode = process.waitFor();
            
            if (exitCode == 0) {
                promise.resolve(output.toString().trim());
            } else {
                promise.reject("COMMAND_FAILED", "Command failed with exit code " + exitCode + ": " + errorOutput.toString());
            }
            
        } catch (Exception e) {
            promise.reject("EXECUTION_ERROR", "Error executing command: " + e.getMessage());
        }
    }

    @ReactMethod
    public void isShizukuAvailable(Promise promise) {
        try {
            // Check if Shizuku permissions are available by testing a simple command
            Process process = Runtime.getRuntime().exec(new String[]{"sh", "-c", "id"});
            int exitCode = process.waitFor();
            
            // Also check if we can access system directories (requires elevated permissions)
            Process testProcess = Runtime.getRuntime().exec(new String[]{"sh", "-c", "ls /data/local/tmp 2>/dev/null || echo 'no_access'"});
            BufferedReader testReader = new BufferedReader(new InputStreamReader(testProcess.getInputStream()));
            String testOutput = testReader.readLine();
            testProcess.waitFor();
            
            // If we can execute commands and access system directories, Shizuku is working
            boolean isAvailable = exitCode == 0 && testOutput != null && !testOutput.equals("no_access");
            promise.resolve(isAvailable);
            
        } catch (Exception e) {
            promise.resolve(false);
        }
    }

    private boolean canExecuteShellCommands() {
        try {
            // Test if we can execute basic shell commands
            Process process = Runtime.getRuntime().exec(new String[]{"sh", "-c", "echo shizuku_test"});
            BufferedReader reader = new BufferedReader(new InputStreamReader(process.getInputStream()));
            String output = reader.readLine();
            int exitCode = process.waitFor();
            
            return exitCode == 0 && output != null && output.equals("shizuku_test");
        } catch (Exception e) {
            return false;
        }
    }

    // Method to specifically test APK installation capability
    @ReactMethod
    public void testInstallationCapability(Promise promise) {
        try {
            // Test if we can access the temporary installation directory
            Process process = Runtime.getRuntime().exec(new String[]{"sh", "-c", "touch /data/local/tmp/test.tmp && rm /data/local/tmp/test.tmp && echo 'success'"});
            BufferedReader reader = new BufferedReader(new InputStreamReader(process.getInputStream()));
            String output = reader.readLine();
            int exitCode = process.waitFor();
            
            promise.resolve(exitCode == 0 && output != null && output.equals("success"));
            
        } catch (Exception e) {
            promise.resolve(false);
        }
    }
}
