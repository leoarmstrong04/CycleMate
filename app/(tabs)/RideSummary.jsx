import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Button, Share, StyleSheet, Text, View } from "react-native";
import MapView, { Polyline } from "react-native-maps";


     {/* Ride summary page */}
export default function RideSummary() {
  const { distance: paramDistance, time: paramTime, route: paramRoute } = useLocalSearchParams();
  const [ride, setRide] = useState(null);

   {/* Summary data displayed in */}
  useEffect(() => {
    const loadRide = async () => {
      if (paramDistance && paramTime && paramRoute) {
        const rideData = {
          distance: paramDistance,
          time: paramTime,
          route: JSON.parse(paramRoute),
        };
        setRide(rideData);

        
        await AsyncStorage.setItem("lastRide", JSON.stringify(rideData));
      } else {
       
        const lastRide = await AsyncStorage.getItem("lastRide");
        if (lastRide) setRide(JSON.parse(lastRide));
      }
    };
    loadRide();
  }, [paramDistance, paramTime, paramRoute]);

    {/*Sharing ride with others option */}
  const handleShare = async () => {
    if (!ride) return;
    try {
      const message = `I just finished a ride!\nDistance: ${ride.distance} km\nTime: ${Math.floor(ride.time/60)}:${(ride.time%60).toString().padStart(2,"0")}`;
      await Share.share({ message });
    } catch (error) {
      console.error("Error sharing ride:", error);
    }
  };

  if (!ride) {
    return (
      <View style={styles.center}>
        <Text style={styles.text}>No ride data available. Start a ride first!</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <MapView
        style={{ flex: 1 }}
        initialRegion={{
          latitude: ride.route[0].latitude,
          longitude: ride.route[0].longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
      >
        <Polyline coordinates={ride.route} strokeWidth={5} />
      </MapView>

  {/* Summary of stats */}
      <View style={styles.info}>
        <Text style={styles.text}>🚴‍♂️  Distance: {ride.distance} miles</Text>
        <Text style={styles.text}>⏱ Time: {Math.floor(ride.time / 60)}:{(ride.time % 60).toString().padStart(2, "0")}</Text>
        <Text style={styles.text}>Route saved ✔</Text>
        <Button title="Share Ride" onPress={handleShare} color="#4CAF50" />
      </View>
    </View>
  );
}

  {/* Stylesheet*/}
const styles = StyleSheet.create({
  info: {
    position: "absolute",
    bottom: 40,
    backgroundColor: "white",
    padding: 20,
    borderRadius: 10,
    width: "90%",
    alignSelf: "center",
    elevation: 5,
  },
  text: { fontSize: 18, fontWeight: "600", marginVertical: 4 },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
