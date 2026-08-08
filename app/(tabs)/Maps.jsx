import * as Location from "expo-location";
import { useEffect, useRef, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import MapView, { Marker, Polyline } from "react-native-maps";

export default function App() {
  const [region, setRegion] = useState(null);
  const [lastLocation, setLastLocation] = useState(null);
  const [weather, setWeather] = useState(null);
  const [showCycleLanes, setShowCycleLanes] = useState(false);
  const [cycleLanes, setCycleLanes] = useState([]);
  const [laneStatus, setLaneStatus] = useState(""); 
  const isFetching = useRef(false);   //useRef was used instead of useState to avoid re-renders
  const lastFetchTime = useRef(0);    //adds a cooldown for APIs to not overload them catching data

  // Finding current weather, used some lines from personal project that had similar ideas
  const fetchWeather = async (latitude, longitude) => {
    try {
      const response = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`
      );
      const data = await response.json();
      if (data?.current_weather) {
        setWeather({
          temp: data.current_weather.temperature,
          wind: data.current_weather.windspeed,
          direction: data.current_weather.winddirection,
          desc: data.current_weather.weathercode,
        });
      }
    } catch (error) {
      console.error("Weather fetch error:", error);
    }
  };

  // Fetch cycle lanes from Overpass API
  const fetchCycleLanes = async (lat, lon) => {
  const now = Date.now();
  if (now - lastFetchTime.current < 20000) return;
  lastFetchTime.current = now;
  if (isFetching.current) return;
  isFetching.current = true;

  setLaneStatus("Loading cycle lanes...");

  try {
     {/* Changed to 1 line of code reducing whitespace which was casuing timeouts and errors */}
    const query = `[out:json][timeout:30];(way["highway"="cycleway"](around:800,${lat},${lon});way["cycleway"~"lane|track|opposite_lane|opposite_track"](around:800,${lat},${lon});way["highway"="path"]["bicycle"="designated"](around:800,${lat},${lon}););out geom;`;

    let response;
    try {
      // Primary server attempted first, mirror server used as fallback if primary fails
      response = await fetch("https://overpass-api.de/api/interpreter", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: "data=" + encodeURIComponent(query),
      });
    } catch {
      // Falls back to mirror server if primary Overpass server is unavailable
      response = await fetch("https://overpass.kumi.systems/api/interpreter", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: "data=" + encodeURIComponent(query),
      });
    }

    if (!response.ok) {
      console.error("Overpass HTTP error:", response.status);
      setLaneStatus("Error loading lanes (HTTP " + response.status + ")");
      return;
    }

    const text = await response.text();

    if (text.trim().startsWith("<")) {
      console.error("Overpass returned HTML");
      setLaneStatus("Rate limited, try again in a moment");
      return;
    }

    let data;
    try {
      data = JSON.parse(text);
    } catch {
      console.error("JSON parse failed");
      setLaneStatus("Failed to parse response");
      return;
    }

    if (!data.elements || data.elements.length === 0) {
      setLaneStatus("No cycle lanes found nearby");
      setCycleLanes([]);
      return;
    }

    // Convert Overpass geometry into coordinate arrays for Polyline visual
    const lanes = data.elements
      .filter((el) => el.geometry && el.geometry.length > 1)
      .map((el) =>
        el.geometry.map((p) => ({
          latitude: p.lat,
          longitude: p.lon,
        }))
      );

    setCycleLanes(lanes);
    setLaneStatus(`Showing ${lanes.length} cycle lane(s)`);
  } catch (err) {
    console.error("Cycle lane fetch error:", err);
    setLaneStatus("Failed to load cycle lanes");
  } finally {
    isFetching.current = false;
  }
};

  // Track user location
  useEffect(() => {
    const trackUserLocation = async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") return;

      Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 100000,
          distanceInterval: 50,
        },
        (location) => {
          const { latitude, longitude } = location.coords;

          //help from previous project
          setRegion({
            latitude,
            longitude,
            latitudeDelta: 0.005,
            longitudeDelta: 0.005,
          });

          setLastLocation({ latitude, longitude });
          fetchWeather(latitude, longitude);

          if (showCycleLanes) {
            fetchCycleLanes(latitude, longitude);
          }
        }
      );
    };

    trackUserLocation();
  }, [showCycleLanes]);

  // Fetch cycle lanes immediately when toggled on
  useEffect(() => {
    if (showCycleLanes && lastLocation) {
      fetchCycleLanes(lastLocation.latitude, lastLocation.longitude);
    }
  }, [showCycleLanes]);

  //data and api used from personal project
  const getWindDirection = (deg) => {
    const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
    return dirs[Math.round(deg / 45) % 8];
  };

  const getWeatherDescription = (code) => {
    const codes = {
      0: "Clear sky",
      1: "Mainly clear",
      2: "Partly cloudy",
      3: "Overcast",
      45: "Fog",
      48: "Rime fog",
      51: "Light drizzle",
      61: "Light rain",
      63: "Rain",
      65: "Heavy rain",
      71: "Snow fall",
      80: "Light showers",
      95: "Thunderstorm",
    };
    return codes[code] || "Weather unavailable";
  };

  return (
    <View style={styles.container}>
      {/* Weather Bar */}
      {weather && (
        <View style={styles.weatherBar}>
          <Text style={styles.weatherText}>
            🌦️ {getWeatherDescription(weather.desc)} | 🌡️ {Math.round(weather.temp)}°C | 💨 {Math.round(weather.wind)} km/h {getWindDirection(weather.direction)}
          </Text>
        </View>
      )}

      {/* Map */}
      {region && (
        <MapView style={StyleSheet.absoluteFillObject} region={region}>
          {lastLocation && (
            <Marker coordinate={lastLocation} title="Your Location" />
          )}

          {/* Cycle lanes */}
          {showCycleLanes &&
            cycleLanes.map((lane, index) => (
              <Polyline
                key={index}
                coordinates={lane}
                strokeWidth={4}
                strokeColor="#1E88E5"
              />
            ))}
        </MapView>
      )}

      {/* Cycle lane status message */}
      {showCycleLanes && laneStatus !== "" && (
        <View style={styles.statusBox}>
          <Text style={styles.statusText}>{laneStatus}</Text>
        </View>
      )}

      {/* Toggle Button */}
      <View style={styles.toggleBox}>
        <TouchableOpacity
          style={[
            styles.toggleBtn,
            showCycleLanes && { backgroundColor: "#1E88E5" },
          ]}
          onPress={() => {
  if (showCycleLanes) {
    setCycleLanes([]);
    setLaneStatus("");
    isFetching.current = false; // reset so it can fetch again
  } else {
    lastFetchTime.current = 0;
    isFetching.current = false; // reset so it can fetch again
  }
  setShowCycleLanes(!showCycleLanes);
}}
        >
          <Text style={styles.toggleText}>
            {showCycleLanes ? "Hide Cycle Lanes" : "Show Cycle Lanes"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  weatherBar: {
    position: "absolute",
    top: 40,
    left: 10,
    right: 10,
    zIndex: 10,
    backgroundColor: "rgba(122, 244, 255, 0.9)",
    padding: 10,
    borderRadius: 12,
    alignItems: "center",
    elevation: 3,
  },
  weatherText: {
    fontSize: 16,
    fontWeight: "500",
  },
  statusBox: {
    position: "absolute",
    top: 100,
    left: 10,
    right: 10,
    zIndex: 10,
    backgroundColor: "rgba(0,0,0,0.6)",
    padding: 8,
    borderRadius: 10,
    alignItems: "center",
  },
  statusText: {
    color: "#fff",
    fontSize: 13,
  },
  toggleBox: {
    position: "absolute",
    bottom: 40,
    alignSelf: "center",
  },
  toggleBtn: {
    backgroundColor: "#4CAF50",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 20,
  },
  toggleText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
