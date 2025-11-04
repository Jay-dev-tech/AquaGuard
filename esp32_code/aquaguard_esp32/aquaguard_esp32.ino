
/**
 * AquaGuard AI - ESP32 Firmware
 * 
 * This code connects an ESP32 to a Firebase Realtime Database to send sensor 
 * readings and listen for commands from the AquaGuard AI web application.
 * 
 * HARDWARE:
 * - ESP32 Development Board
 * - pH Sensor
 * - Turbidity Sensor
 * - TDS (Total Dissolved Solids) Sensor
 * - Temperature Sensor (e.g., DS18B20)
 * 
 * LIBRARIES:
 * - WiFi.h
 * - Firebase_ESP_Client.h (by Mobizt) - Install via Arduino Library Manager
 * 
 * SETUP:
 * 1. Install the "Firebase-ESP-Client" library in your Arduino IDE.
 * 2. Fill in your WiFi and Firebase project credentials in the placeholders below.
 * 3. In your Firebase project, go to Authentication > Sign-in method and enable "Email/Password".
 * 4. In Authentication > Users, create a new user with an email and password for your device.
 * 5. Update the SENSOR_PIN definitions to match your hardware connections.
 */

#include <WiFi.h>
#include <Firebase_ESP_Client.h>

// --- START: USER CONFIGURATION ---

// 1. WiFi Credentials
#define WIFI_SSID "YOUR_WIFI_SSID"
#define WIFI_PASSWORD "YOUR_WIFI_PASSWORD"

// 2. Firebase Project Credentials
#define API_KEY "YOUR_FIREBASE_API_KEY"         // Found in Project Settings > General
#define DATABASE_URL "YOUR_FIREBASE_DATABASE_URL" // Found in Realtime Database section (e.g., https://your-project-id-default-rtdb.firebaseio.com)

// 3. Firebase Authentication Credentials (create a user in Firebase console)
#define USER_EMAIL "your_esp32_user@example.com"
#define USER_PASSWORD "your_esp32_user_password"

// 4. Sensor Pin Definitions (Update these to match your wiring)
#define PH_SENSOR_PIN 34
#define TURBIDITY_SENSOR_PIN 35
#define TDS_SENSOR_PIN 32
#define TEMP_SENSOR_PIN 33 // For DS18B20, etc.

// --- END: USER CONFIGURATION ---


// Define Firebase objects
FirebaseData fbdo;
FirebaseAuth auth;
FirebaseConfig config;

// Timer for sending data to Firebase (e.g., every 5 seconds)
unsigned long sendDataPrevMillis = 0;
const long sendDataInterval = 5000; // 5 seconds

// Previous values for trend calculation
float prevPh = 7.0;
float prevTurbidity = 1.0;
float prevTds = 300.0;
float prevTemperature = 25.0;

void setup() {
  Serial.begin(115200);
  Serial.println("AquaGuard AI ESP32 Initializing...");

  // Connect to WiFi
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  Serial.print("Connecting to WiFi");
  while (WiFi.status() != WL_CONNECTED) {
    Serial.print(".");
    delay(300);
  }
  Serial.println();
  Serial.print("Connected with IP: ");
  Serial.println(WiFi.localIP());
  Serial.println();

  // Assign the API key
  config.api_key = API_KEY;

  // Assign the user sign-in credentials
  auth.user.email = USER_EMAIL;
  auth.user.password = USER_PASSWORD;

  // Assign the RTDB URL
  config.database_url = DATABASE_URL;

  // Initialize Firebase
  Firebase.begin(&config, &auth);
  Firebase.reconnectWiFi(true);
}

// Function to get a trend direction ('up', 'down', or 'stable')
const char* getTrend(float currentValue, float previousValue) {
  if (currentValue > previousValue + 0.05) { // Added a small threshold
    return "up";
  } else if (currentValue < previousValue - 0.05) {
    return "down";
  }
  return "stable";
}

void loop() {
  unsigned long currentMillis = millis();

  // Send data to Firebase at a regular interval
  if (currentMillis - sendDataPrevMillis >= sendDataInterval) {
    sendDataPrevMillis = currentMillis;

    // --- 1. Read Sensor Data (Replace with your actual sensor reading functions) ---
    // These are placeholder functions. You need to implement the logic for your specific sensors.
    float currentPh = 7.5 + static_cast <float> (rand()) / (static_cast <float> (RAND_MAX/0.5)); // Example: 7.5 to 8.0
    float currentTurbidity = 3.0 + static_cast <float> (rand()) / (static_cast <float> (RAND_MAX/2.0)); // Example: 3.0 to 5.0
    float currentTds = 450.0 + static_cast <float> (rand()) / (static_cast <float> (RAND_MAX/50.0)); // Example: 450 to 500
    float currentTemperature = 24.0 + static_cast <float> (rand()) / (static_cast <float> (RAND_MAX/2.0)); // Example: 24 to 26
    float currentWaterLevel = 0.75 + static_cast <float> (rand()) / (static_cast <float> (RAND_MAX/0.2)); // Example: 75% to 95%
    
    Serial.println("--------------------");
    Serial.println("Reading new sensor values:");
    Serial.printf("pH: %.2f\n", currentPh);
    Serial.printf("Turbidity: %.2f NTU\n", currentTurbidity);
    Serial.printf("TDS: %.2f ppm\n", currentTds);
    Serial.printf("Temperature: %.2f C\n", currentTemperature);
    Serial.printf("Water Level: %.2f %%\n", currentWaterLevel * 100);
    Serial.println("--------------------");

    // --- 2. Create a JSON object with all sensor data ---
    FirebaseJson json;
    json.set("ph", String(currentPh, 2));
    json.set("turbidity", String(currentTurbidity, 2));
    json.set("tds", String(currentTds, 2));
    json.set("temperature", String(currentTemperature, 2));
    json.set("waterLevel", String(currentWaterLevel, 2));

    // Calculate and set trends
    json.set("phTrend", getTrend(currentPh, prevPh));
    json.set("turbidityTrend", getTrend(currentTurbidity, prevTurbidity));
    json.set("tdsTrend", getTrend(currentTds, prevTds));
    json.set("temperatureTrend", getTrend(currentTemperature, prevTemperature));

    // Update previous values for the next reading
    prevPh = currentPh;
    prevTurbidity = currentTurbidity;
    prevTds = currentTds;
    prevTemperature = currentTemperature;

    // --- 3. Send the JSON object to Firebase Realtime Database ---
    // This will update the data at the path "/realtime-data"
    Serial.printf("Sending data to Firebase at path /realtime-data\n");
    if (Firebase.RTDB.setJSON(&fbdo, "/realtime-data", &json)) {
      Serial.println("...Data sent successfully\n");
    } else {
      Serial.println("...Failed to send data");
      Serial.println("REASON: " + fbdo.errorReason());
      Serial.println("--------------------\n");
    }
  }
}
