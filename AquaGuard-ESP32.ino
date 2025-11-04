/**
 * AquaGuard AI - ESP32 Firmware
 * 
 * This firmware is designed for an ESP32 microcontroller to connect to the AquaGuard AI system.
 * It connects to a Firebase Realtime Database to:
 * 1. Send real-time sensor data (pH, turbidity, TDS, temperature, water level).
 * 2. Receive commands from the web application (e.g., to control a pump).
 * 
 * HARDWARE REQUIREMENTS:
 * - ESP32 Development Board
 * - Sensors for pH, turbidity, TDS, temperature, and water level.
 * 
 * SOFTWARE REQUIREMENTS (Arduino IDE):
 * - ESP32 Board Manager installed.
 * - "Firebase-ESP-Client" library by Mobizt.
 *   (Install via Sketch > Include Library > Manage Libraries...)
 * 
 * CONFIGURATION:
 * - Fill in your WiFi credentials.
 * - Fill in your Firebase Project API Key and Realtime Database URL.
 * - Create a dedicated user for your device in Firebase Authentication and fill in the credentials.
 * - Set the COMMUNITY_ID to match the community this device is monitoring (e.g., "community-1").
 */

#include <Arduino.h>
#include <WiFi.h>
#include <Firebase_ESP_Client.h>

// --- START: USER CONFIGURATION ---

// 1. WiFi Credentials
#define WIFI_SSID "YOUR_WIFI_SSID"
#define WIFI_PASSWORD "YOUR_WIFI_PASSWORD"

// 2. Firebase Project Configuration
#define API_KEY "YOUR_FIREBASE_API_KEY" // Found in Project settings > General
#define DATABASE_URL "YOUR_FIREBASE_DATABASE_URL" // Found in Realtime Database section (e.g., https://your-project-id-default-rtdb.firebaseio.com)

// 3. Firebase Authentication Credentials
#define USER_EMAIL "your-device-user@example.com"
#define USER_PASSWORD "your-device-password"

// 4. Community Identifier
// This MUST match the ID in your Firebase database (e.g., "community-1", "community-2")
#define COMMUNITY_ID "community-1"

// --- END: USER CONFIGURATION ---


// Define Firebase objects
FirebaseData fbdo;
FirebaseAuth auth;
FirebaseConfig config;

// Global variables to hold command data
String pumpStatus = "OFF";
unsigned long lastCommandTimestamp = 0;

// Function to connect to WiFi
void connectWiFi() {
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  Serial.print("Connecting to WiFi");
  while (WiFi.status() != WL_CONNECTED) {
    Serial.print(".");
    delay(500);
  }
  Serial.println();
  Serial.print("Connected with IP: ");
  Serial.println(WiFi.localIP());
}

// Callback function to handle incoming data stream for commands
void streamCallback(FirebaseStream data) {
  Serial.printf("Command data received: %s, %s\n", data.streamPath().c_str(), data.dataPath().c_str());

  if (data.dataTypeEnum() == fb_esp_rtdb_data_type_json) {
    FirebaseJson *json = data.to<FirebaseJson *>();
    // Example: /pump_status
    if (data.dataPath() == "/pump_status") {
        pumpStatus = json->to<String>();
        Serial.printf("Received pump status command: %s\n", pumpStatus.c_str());
        // TODO: Add code here to control your pump based on the `pumpStatus` value
    }
  }
}

void setup() {
  Serial.begin(115200);
  connectWiFi();

  // Assign the API key and database URL
  config.api_key = API_KEY;
  config.database_url = DATABASE_URL;

  // Sign up the new user
  if (Firebase.signUp(&config, &auth, USER_EMAIL, USER_PASSWORD)) {
    Serial.println("Sign up success");
  } else {
    Serial.printf("Sign up failed: %s\n", config.signer.signupError.message.c_str());
  }

  // Assign the user sign in credentials
  config.signer.test_mode = true;
  
  Firebase.begin(&config, &auth);
  Firebase.reconnectWiFi(true);

  // Set up a stream to listen for commands for this community
  String commandPath = "communities/" + String(COMMUNITY_ID) + "/commands";
  if (!Firebase.RTDB.beginStream(&fbdo, commandPath.c_str())) {
    Serial.printf("Could not begin stream for commands: %s\n", fbdo.errorReason().c_str());
  }
  Firebase.RTDB.setStreamCallback(&fbdo, streamCallback, 0);

  Serial.println("Setup complete. Sending data...");
}

void loop() {
  // --- 1. READ SENSOR DATA ---
  // Replace these random values with your actual sensor readings.
  float ph = 7.0 + (random(0, 100) / 100.0) * 1.5;
  float turbidity = 1.0 + (random(0, 100) / 100.0) * 4.0;
  float tds = 250 + random(0, 100);
  float temperature = 20.0 + (random(0, 100) / 100.0) * 5.0;
  float waterLevel = 0.5 + (random(0, 100) / 100.0) * 0.4; // 50% to 90%

  // --- 2. PREPARE DATA OBJECT ---
  FirebaseJson json;
  json.set("ph", ph);
  json.set("turbidity", turbidity);
  json.set("tds", tds);
  json.set("temperature", temperature);
  json.set("waterLevel", waterLevel);
  // The web app calculates the trend, so we don't need to send it from here.
  // You can add trend calculation here if you prefer.
  json.set("phTrend", "stable");
  json.set("turbidityTrend", "stable");
  json.set("tdsTrend", "stable");
  json.set("temperatureTrend", "stable");

  // --- 3. SEND DATA TO FIREBASE ---
  String dataPath = "communities/" + String(COMMUNITY_ID) + "/realtime-data";
  Serial.printf("Sending data to %s\n", dataPath.c_str());
  
  if (Firebase.RTDB.setJSON(&fbdo, dataPath.c_str(), &json)) {
    Serial.println("Data sent successfully.");
  } else {
    Serial.println("Failed to send data: " + fbdo.errorReason());
  }

  // Wait for 10 seconds before sending the next reading
  delay(10000);
}
