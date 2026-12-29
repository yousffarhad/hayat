// HAYAT SMART SENSORS - ESP32 DevKit V1
// No secrets in this file: Wi-Fi and the device key are entered on the setup page and kept on the board.
#include <WiFi.h>
#include <WebServer.h>
#include <Preferences.h>
#include <HTTPClient.h>
#include <NetworkClientSecure.h>
#include <Wire.h>
#include <time.h>
#include <DHT.h>
#include <BH1750.h>
#include <OneWire.h>
#include <DallasTemperature.h>

// Analog sensors must use ADC1 pins (32-39): ADC2 does not work while Wi-Fi is on.
const int PIN_DHT = 4, PIN_SOIL = 34, PIN_RAIN = 35, PIN_WATER = 32, PIN_PROBE = 27, PIN_BOOT = 0;
const char* INGEST_URL = "https://yehamzdvpvlucblabcgz.supabase.co/functions/v1/sensor-ingest";
const unsigned long READ_EVERY = 5UL * 60UL * 1000UL;
extern const uint8_t ca_start[] asm("_binary_x509_crt_bundle_start");
extern const uint8_t ca_end[] asm("_binary_x509_crt_bundle_end");

Preferences prefs;
WebServer web(80);
DHT dht(PIN_DHT, DHT22);
BH1750 bh;
OneWire oneWire(PIN_PROBE);
DallasTemperature probe(&oneWire);
String ssid, pass, devId, devKey;
bool useDht, useBh, useSoil, useRain, useWater, useProbe, portal = false;

struct Reading { uint32_t ts; float t, h, lux; int soil, rain, water; float probe; uint8_t faults; };
const int MAXQ = 200;            // about 16 hours offline; kept in RAM, lost on power cut
Reading q[MAXQ];
int qLen = 0;
unsigned long lastRead = 0, lastSend = 0, lastWifi = 0;

int analogAvg(int pin) { long s = 0; for (int i = 0; i < 16; i++) { s += analogRead(pin); delay(5); } return s / 16; }

void sample() {
  time_t now = time(nullptr);
  if (now < 1700000000) return;  // no real time yet: do not record
  Reading r = { (uint32_t)now, NAN, NAN, NAN, -1, -1, -1, NAN, 0 };
  if (useDht) {
    float t = dht.readTemperature(), h = dht.readHumidity();
    if (isnan(t) || isnan(h) || t < -40 || t > 80 || h < 0 || h > 100) r.faults |= 1;
    else { r.t = t; r.h = h; }
  }
  if (useBh) { float l = bh.readLightLevel(); if (l < 0) r.faults |= 2; else r.lux = l; }
  if (useSoil) { int v = analogAvg(PIN_SOIL); if (v < 200 || v > 3900) r.faults |= 4; else r.soil = v; }
  if (useWater) r.water = analogAvg(PIN_WATER);
  if (useRain) r.rain = analogAvg(PIN_RAIN);
  if (useProbe) {
    probe.requestTemperatures();
    float v = probe.getTempCByIndex(0);
    if (v <= -55 || v > 125 || v == 85.0) r.faults |= 32; else r.probe = v;   // -127 = unplugged, 85 = not converted
  }
  if (qLen == MAXQ) { memmove(q, q + 1, sizeof(Reading) * (MAXQ - 1)); qLen--; }
  q[qLen++] = r;
  Serial.printf("reading t=%.1f h=%.1f lux=%.0f soil=%d rain=%d water=%d probe=%.1f faults=%d\n", r.t, r.h, r.lux, r.soil, r.rain, r.water, r.probe, r.faults);
}

String toJson(const Reading& r) {
  String s = "{\"ts\":" + String(r.ts);
  if (!isnan(r.t)) s += ",\"temperature\":" + String(r.t, 1) + ",\"air_humidity\":" + String(r.h, 1);
  if (!isnan(r.lux)) s += ",\"lux\":" + String(r.lux, 0);
  if (r.soil >= 0) s += ",\"soil_raw\":" + String(r.soil);
  if (r.rain >= 0) s += ",\"rain_raw\":" + String(r.rain);
  if (r.water >= 0) s += ",\"water_raw\":" + String(r.water);
  if (!isnan(r.probe)) s += ",\"probe_temperature\":" + String(r.probe, 1);
  String en = "";   // which sensors are configured on this board
  const bool use[] = { useDht, useBh, useSoil, useWater, useRain, useProbe };
  const char* codes[] = { "air", "light", "soil", "water", "rain", "probe" };
  for (int i = 0; i < 6; i++) if (use[i]) en += String(en.length() ? "," : "") + "\"" + codes[i] + "\"";
  s += ",\"en\":[" + en + "]";
  const char* names[] = { "dht22", "bh1750", "soil", "water", "rain", "ds18b20" };
  String f = "";
  for (int i = 0; i < 6; i++) if (r.faults & (1 << i)) f += String(f.length() ? "," : "") + "\"" + names[i] + "\"";
  if (f.length()) s += ",\"faults\":[" + f + "]";
  return s + "}";
}

void sendQueue() {
  if (!qLen || WiFi.status() != WL_CONNECTED) return;
  int n = min(qLen, 30);
  String body = "{\"device_id\":\"" + devId + "\",\"key\":\"" + devKey + "\",\"readings\":[";
  for (int i = 0; i < n; i++) body += (i ? "," : "") + toJson(q[i]);
  body += "]}";
  NetworkClientSecure tls;
  tls.setCACertBundle(ca_start, ca_end - ca_start);
  HTTPClient http;
  if (!http.begin(tls, INGEST_URL)) return;
  http.addHeader("Content-Type", "application/json");
  int code = http.POST(body);
  http.end();
  Serial.printf("send %d readings -> HTTP %d\n", n, code);
  if (code == 200) { memmove(q, q + n, sizeof(Reading) * (qLen - n)); qLen -= n; }
}

String esc(String s) { s.replace("&", "&amp;"); s.replace("\"", "&quot;"); s.replace("<", "&lt;"); return s; }

void startPortal() {
  portal = true;
  WiFi.mode(WIFI_AP);
  String name = "HAYAT-" + String((uint32_t)(ESP.getEfuseMac() >> 32), HEX);
  WiFi.softAP(name.c_str(), "hayat1234");
  web.on("/", HTTP_GET, []() {
    String p = F("<meta charset=utf-8><meta name=viewport content='width=device-width,initial-scale=1'><body style='font-family:sans-serif;padding:16px'><h2>HAYAT إعداد الحساس</h2><form method=post>");
    p += "Wi-Fi (2.4GHz)<br><input name=s value=\"" + esc(ssid) + "\" required><br>Password<br><input name=p type=password><br>Device ID<br><input name=i value=\"" + esc(devId) + "\" required size=36><br>Device key<br><input name=k type=password size=36><br>";
    p += F("<p>أشّر فقط على الحساسات الموصولة فعلاً:</p><label><input type=checkbox name=dht> DHT22</label><br><label><input type=checkbox name=bh> BH1750</label><br><label><input type=checkbox name=soil> Soil</label><br><label><input type=checkbox name=rain> Rain</label><br><label><input type=checkbox name=water> Water level</label><br><label><input type=checkbox name=probe> DS18B20</label><br><br><button>حفظ / Save</button></form>");
    web.send(200, "text/html", p);
  });
  web.on("/", HTTP_POST, []() {
    prefs.putString("s", web.arg("s"));
    if (web.arg("p").length()) prefs.putString("p", web.arg("p"));
    prefs.putString("i", web.arg("i"));
    if (web.arg("k").length()) prefs.putString("k", web.arg("k"));
    for (const char* n : { "dht", "bh", "soil", "rain", "water", "probe" }) prefs.putBool(n, web.hasArg(n));
    web.send(200, "text/html", "<meta charset=utf-8>OK - restarting");
    delay(1000);
    ESP.restart();
  });
  web.begin();
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_BOOT, INPUT_PULLUP);
  prefs.begin("hayat", false);
  ssid = prefs.getString("s", ""); pass = prefs.getString("p", ""); devId = prefs.getString("i", ""); devKey = prefs.getString("k", "");
  useDht = prefs.getBool("dht"); useBh = prefs.getBool("bh"); useSoil = prefs.getBool("soil");
  useRain = prefs.getBool("rain"); useWater = prefs.getBool("water"); useProbe = prefs.getBool("probe");
  if (ssid == "" || devId == "" || devKey == "") { startPortal(); return; }
  if (useDht) dht.begin();
  if (useProbe) probe.begin();
  if (useBh) { Wire.begin(21, 22); bh.begin(); }
  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid.c_str(), pass.c_str());
  configTime(0, 0, "pool.ntp.org", "time.google.com");
}

void loop() {
  if (digitalRead(PIN_BOOT) == LOW && !portal) {   // hold BOOT for 3 seconds to open setup again
    delay(3000);
    if (digitalRead(PIN_BOOT) == LOW) startPortal();
  }
  if (portal) { web.handleClient(); return; }
  unsigned long ms = millis();
  if (WiFi.status() != WL_CONNECTED && ms - lastWifi > 30000) { lastWifi = ms; WiFi.disconnect(); WiFi.begin(ssid.c_str(), pass.c_str()); }
  if ((lastRead == 0 && time(nullptr) > 1700000000) || (lastRead && ms - lastRead >= READ_EVERY)) { lastRead = ms; sample(); }
  if (ms - lastSend >= 15000) { lastSend = ms; sendQueue(); }
  delay(50);
}
