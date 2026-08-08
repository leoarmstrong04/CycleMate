import { LinearGradient } from "expo-linear-gradient";
import { Link } from "expo-router";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import CycleMate from "../../assets/CycleMate.png";

  {/* Home screen */}
export default function HomePage() {
  return (
    <View style={styles.container}>

      {/* Top Gradient Background */}
      <LinearGradient
        colors={["#2E7D32", "#66BB6A", "rgba(255, 255, 255, 0)"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={styles.gradient}
      />

      {/* Header Content */}
      <View style={styles.header}>
        <Text style={styles.greeting}>Good Afternoon 👋</Text>
        <Text style={styles.weather}>🌧 Light rain • 4°C</Text>

        <Image
          source={CycleMate}
          style={styles.logo}
          resizeMode="contain"
        />
      </View>

      {/* Buttons */}
      <View style={styles.actions}>

        <Link href="/RecordRide" asChild>
          <TouchableOpacity style={styles.button}>
            <Text style={styles.buttonText}>🚦 Start Ride</Text>
          </TouchableOpacity>
        </Link>

        <Link href="/NearbySpots" asChild>
          <TouchableOpacity style={styles.button}>
            <Text style={styles.buttonText}>📍 Nearby Spots</Text>
          </TouchableOpacity>
        </Link>

        <Link href="/Maps" asChild>
          <TouchableOpacity style={styles.button}>
            <Text style={styles.buttonText}>🗺️ View Map</Text>
          </TouchableOpacity>
        </Link>

        <Link href="/Profile" asChild>
          <TouchableOpacity style={styles.button}>
            <Text style={styles.buttonText}>👤 View Profile</Text>
          </TouchableOpacity>
        </Link>

      </View>

    </View>
  );
}

  {/* Stylesheet */}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  gradient: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 500,
  },

  header: {
    alignItems: "center",
    paddingTop: 70,
    paddingBottom: 20,
    paddingHorizontal: 20,
    
  },

  greeting: {
    fontSize: 24,
    fontWeight: "700",
    color: "#ffffff",
  },

  weather: {
    fontSize: 14,
    color: "#ffffff",
    marginBottom: 15,
  },

  logo: {
    width: "95%",
    height: 300,
    marginTop : 5,
  },

  actions: {
    alignItems: "center",
    paddingHorizontal: 20,
    marginTop: 0,
  },

  button: {
    backgroundColor: "#26a018",
    paddingVertical: 15,
    borderRadius: 18,
    marginVertical: 10,
    width: "92%",

    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
  },
});
