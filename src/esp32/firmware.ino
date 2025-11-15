
/**
 * AquaGuard AI - ESP32 Firmware
 * * This firmware is designed for an ESP32 microcontroller to connect to the AquaGuard AI system.
 * It connects to a Firebase Realtime Database to:
 * 1. Send real-time sensor data (pH, turbidity, TDS, temperature, water level).
 * 2. Receive commands from the web application (e.g., to control a pump).
 * * HARDWARE REQUIREMENTS:
 * - ESP32 Development Board
 * - Sensors for pH, turbidity, TDS, temperature, and water level.
 * * SOFTWARE REQUIREMENTS (Arduino IDE):
 * - ESP32 Board Manager installed.
 * - "Firebase-ESP-Client" library by Mobizt.
 * * CONFIGURATION:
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
#define WIFI_SSID "Peniel"
#define WIFI_PASSWORD "peniel234"

// 2. Firebase Project Configuration
#define API_KEY "AIzaSyBc-UEUXb4cMjzGHaqZ-31WbyV2stBNnKc" 
#define DATABASE_URL "https://water-quality-managementsystem-default-rtdb.firebaseio.com"

// 3. Firebase Authentication Credentials
#define USER_EMAIL "shopifyproservice7@gmail.com"
#define USER_PASSWORD "Jerold306@"

// 4. Community Identifier
#define COMMUNITY_ID "community-1"

// 5. Hardware Pin Definitions (Adjust the PUMP_PIN to your actual GPIO)
#define PUMP_PIN 2  // Placeholder GPIO pin for the pump (e.g., D2)

// --- END: USER CONFIGURATION ---


// Define Firebase objects
FirebaseData fbdo;
FirebaseAuth auth;
FirebaseConfig config;

// Global variables to hold command data
String pumpStatus = "OFF";

// Function to connect to WiFi
void connectWiFi() {
  Serial.print("\nConnecting to WiFi...");
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  while (WiFi.status() != WL_CONNECTED) {
    Serial.print(".");
    delay(500);
  }
  Serial.println();
  Serial.print("Connected with IP: ");
  Serial.println(WiFi.localIP());
}

/**
 * @brief Callback function to handle incoming data stream for commands.
 * This is where we receive and process commands like turning the pump ON/OFF.
 */
void streamCallback(FirebaseStream data) {
  Serial.printf("Command data received: %s, %s\n", data.streamPath().c_str(), data.dataPath().c_str());

  if (data.dataTypeEnum() == fb_esp_rtdb_data_type_json) {
    FirebaseJson *json = data.to<FirebaseJson *>();
    // The FirebaseJsonData object is required to store the result of the get() method
    FirebaseJsonData value; 

    // Check if the path is /pump_status (relative to the stream root)
    if (json->get(value, "/pump_status")) { 
        // The value is now correctly retrieved as a String
        pumpStatus = value.stringValue; 
        Serial.printf("Received pump status command: %s\n", pumpStatus.c_str());
        
        // Control the pump based on the received command
        if (pumpStatus == "ON") {
            digitalWrite(PUMP_PIN, HIGH);
            Serial.println("Pump turned ON.");
        } else if (pumpStatus == "OFF") {
            digitalWrite(PUMP_PIN, LOW);
            Serial.println("Pump turned OFF.");
        }
    } else {
        Serial.printf("Failed to retrieve /pump_status from JSON payload.\n");
    }
  }
}

void setup() {
  Serial.begin(115200);
  
  // Set the pump pin as an output and ensure it starts LOW (OFF)
  pinMode(PUMP_PIN, OUTPUT);
  digitalWrite(PUMP_PIN, LOW);

  connectWiFi();

  // Assign the API key and database URL
  config.api_key = API_KEY;
  config.database_url = DATABASE_URL;

  // Set the user credentials
  auth.user.email = USER_EMAIL;
  auth.user.password = USER_PASSWORD;
  
  // Allow test mode for authentication token generation
  config.signer.test_mode = true;
  
  Firebase.begin(&config, &auth);
  Firebase.reconnectWiFi(true);

  // Attempt to sign in first. If the user doesn't exist, sign them up.
  Serial.println("Attempting to sign in to Firebase...");
  if (!Firebase.signInWithEmailPassword(&config, &auth)) {
    Serial.printf("Sign in failed: %s. Attempting to sign up new user...\n", config.signer.tokens.error.message.c_str());
    if (Firebase.signUp(&config, &auth, USER_EMAIL, USER_PASSWORD)) {
      Serial.println("User signed up successfully. Proceeding with sign-in.");
    } else {
      Serial.printf("Sign up failed: %s\n", config.signer.signupError.message.c_str());
    }
  } else {
    Serial.println("User signed in successfully.");
  }

  // Set up a stream to listen for commands for this community
  String commandPath = "communities/" + String(COMMUNITY_ID) + "/commands";
  Serial.printf("Starting Firebase stream listener at: %s\n", commandPath.c_str());
  
  if (!Firebase.RTDB.beginStream(&fbdo, commandPath.c_str())) {
    Serial.printf("Could not begin stream for commands: %s\n", fbdo.errorReason().c_str());
  }
  Firebase.RTDB.setStreamCallback(&fbdo, streamCallback, 0);

  Serial.println("Setup complete. Starting main loop...");
}

void loop() {
  // Check if Firebase is ready to process data
  if (!Firebase.ready()) {
    return;
  }
  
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
  // Including placeholder trend values
  json.set("phTrend", "stable");
  json.set("turbidityTrend", "stable");
  json.set("tdsTrend", "stable");
  json.set("temperatureTrend", "stable");

  // --- 3. SEND DATA TO FIREBASE ---
  String dataPath = "communities/" + String(COMMUNITY_ID) + "/realtime-data";
  Serial.printf("Sending data to %s\n", dataPath.c_str());
  
  // Use setJSON to send the combined sensor data
  if (Firebase.RTDB.setJSON(&fbdo, dataPath.c_str(), &json)) {
    Serial.println("Data sent successfully.");
  } else {
    Serial.println("Failed to send data: " + fbdo.errorReason());
  }

  // Wait for 10 seconds before sending the next reading
  delay(10000);
}
