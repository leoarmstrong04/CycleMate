import * as Location from "expo-location";
import { useRouter } from "expo-router";
import { useRef, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import MapView, { Marker, Polyline } from "react-native-maps";
import { saveRide } from "../../scripts/rideStorage";

  {/* Conversion rates */}
const METERS_TO_MILES = 0.000621371;
const MS_TO_MPH = 2.23694;

export default function RecordRide() {
  const router = useRouter();


  {/* UI states */}
  const [isRecording, setIsRecording] = useState(false);
  const [routeCoords, setRouteCoords] = useState([]);
  const [distance, setDistance] = useState(0); // meters
  const [speed, setSpeed] = useState(0); // mph
  const [time, setTime] = useState(0);

  const watchRef = useRef(null);
  const timerRef = useRef(null);
  const mapRef = useRef(null);
  const lastPointRef = useRef(null);




    {/* distance calculated, used snippest of code from past project */}
  const calcDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371e3;
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(Δφ / 2) ** 2 +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };


    {/* tracking ride while playing out */}
  const startRide = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") return;

   
      {/* Resets for a new ride */}
    setIsRecording(true);
    setRouteCoords([]);
    setDistance(0);
    setTime(0);
    setSpeed(0);
    lastPointRef.current = null;

      {/* Starts timer for recording  */}
    timerRef.current = setInterval(() => setTime((t) => t + 1), 1000);

    watchRef.current = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.Highest,
        timeInterval: 2000,
        distanceInterval: 3,
      },
      (loc) => {
        const { latitude, longitude, speed: currentSpeed } = loc.coords;
        const newPoint = { latitude, longitude };

        
          {/* add new point to the poly line graph */}
        setRouteCoords((prev) => [...prev, newPoint]);

      
          {/* updating current speed */}
        setSpeed(
          currentSpeed && currentSpeed > 0
            ? currentSpeed * MS_TO_MPH
            : 0
        );

        if (lastPointRef.current) {
          const dist = calcDistance(
            lastPointRef.current.latitude,
            lastPointRef.current.longitude,
            latitude,
            longitude
          );

          if (dist > 1) setDistance((d) => d + dist);
        }

        lastPointRef.current = newPoint;

        if (mapRef.current) {
          mapRef.current.animateCamera({
            center: newPoint,
            zoom: 25,
          });
        }
      }
    );
  };

  {/* Stops the current ride and calculates data to output*/}
  const stopRide = async () => {
  if (watchRef.current) watchRef.current.remove();
  if (timerRef.current) clearInterval(timerRef.current);
  setIsRecording(false);

  const distanceMiles = distance * METERS_TO_MILES;

  const avgSpeed =
    distanceMiles > 0 && time > 0 ? distanceMiles / (time / 3600) : 0;


    {/* Save to MySQL through your Node API*/}
  try {
    await saveRide({
      started_at: new Date().toISOString(),
      duration_s: time,
      distance_miles: distanceMiles,
      avg_speed_mph: avgSpeed,
      route: routeCoords,
    });
    console.log("Ride saved ");
  } catch (e) {
    console.log("Ride save failed ", e);
  }

  {/* Page switches to ride summary*/}
  router.push({
    pathname: "/(tabs)/RideSummary",
    params: {
      distance: distanceMiles.toFixed(2),
      time,
      route: JSON.stringify(routeCoords),
    },
  });
};


  return (
    <View style={{ flex: 1 }}>
      <MapView
        ref={mapRef}
        style={{ flex: 1 }}
        showsUserLocation
        followsUserLocation
        initialRegion={{
          latitude: 55.8642,
          longitude: -4.2518,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
      >
        {routeCoords.length > 1 && (
          <Polyline coordinates={routeCoords} strokeWidth={5} />
        )}
        {routeCoords.length > 0 && (
          <Marker coordinate={routeCoords[routeCoords.length - 1]} />
        )}
      </MapView>

      {/* Live Ride Overlay */}
      <View style={styles.overlay}>
        <Text style={styles.overlayText}>
          ⏱ {Math.floor(time / 60)}:{(time % 60).toString().padStart(2, "0")}
        </Text>
        <Text style={styles.overlayText}>
          📏 {(distance * METERS_TO_MILES).toFixed(2)} Miles
        </Text>
        <Text style={styles.overlayText}>
          ⚡ {speed.toFixed(1)} mph
        </Text>
      </View>

      {/* Buttons */}
      <View style={styles.buttons}>
        {!isRecording ? (
          <TouchableOpacity style={styles.startBtn} onPress={startRide}>
            <Text style={styles.btnText}>Start Ride⚡</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.stopBtn} onPress={stopRide}>
            <Text style={styles.btnText}>Stop Ride⛔</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

  {/* Stylesheet */}
const styles = StyleSheet.create({
  buttons: {
    position: "absolute",
    bottom: 40,
    width: "100%",
    alignItems: "center",
  },
  startBtn: {
    backgroundColor: "green",
    padding: 15,
    borderRadius: 10,
    width: "60%",
    alignItems: "center",
  },
  stopBtn: {
    backgroundColor: "red",
    padding: 15,
    borderRadius: 10,
    width: "60%",
    alignItems: "center",
  },
  btnText: { color: "white", fontSize: 18, fontWeight: "bold" },
  overlay: {
    position: "absolute",
    top: 20,
    left: 20,
    backgroundColor: "rgba(0,0,0,0.6)",
    padding: 10,
    borderRadius: 8,
    zIndex: 10,
  },
  overlayText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
});

