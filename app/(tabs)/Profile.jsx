import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect } from "expo-router";
import { useEffect, useState } from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import profilePic from "../../assets/profilepic.png";
import {
  getAverageSpeed,
  getTotalDistance,
  getTotalRides,
  loadRides,
  subscribe,
} from "../../scripts/rideStorage";

{/* Profile Page */}
export default function Profile() {
  const [userStats, setUserStats] = useState({
    totalDistance: 0,
    totalRides: 0,
    avgSpeed: 0,
  });

  {/* User info */}
  const [user] = useState({
    name: "Lance Armstrong",
    photo: null,
  });

  {/* Ride stats */}
  const updateStats = () => {
    setUserStats({
      totalDistance: getTotalDistance(),
      totalRides: getTotalRides(),
      avgSpeed: getAverageSpeed(),
    });
  };

  useEffect(() => {
    updateStats();
    const unsubscribe = subscribe(updateStats);
    return unsubscribe;
  }, []);


  {/* Fetch from MySQL every time you open the Profile screen */}
  useFocusEffect(
    useCallback(() => {
      loadRides()
        .then(updateStats)
        .catch((e) => console.log("Failed to load rides:", e));
    }, [])
  );

  const handleEditProfile = () => {
    alert("Edit profile feature coming soon!");
  };

  return (
    <View style={styles.container}>
      {/* Top Gradient Background */}
      <LinearGradient
        colors={["#2E7D32", "#66BB6A", "rgba(255,255,255,0)"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={styles.gradient}
      />

      {/* Header */}
      <View style={styles.header}>
        <Image
          source={user.photo ? { uri: user.photo } : profilePic}
          style={styles.avatar}
        />

        <Text style={styles.name}>{user.name}</Text>

        <TouchableOpacity onPress={handleEditProfile}>
          <Text style={styles.editText}>Edit Profile</Text>
        </TouchableOpacity>
      </View>

      {/* Stats cards */}
      <View style={styles.statsContainer}>
        <View style={styles.statsCard}>
          <Text style={styles.statLabel}>Total Distance</Text>
          <Text style={styles.statValue}>
            {userStats.totalDistance.toFixed(1)} miles
          </Text>
        </View>

        <View style={styles.statsCard}>
          <Text style={styles.statLabel}>Total Rides</Text>
          <Text style={styles.statValue}>{userStats.totalRides}</Text>
        </View>

        <View style={styles.statsCard}>
          <Text style={styles.statLabel}>Average Speed</Text>
          <Text style={styles.statValue}>
            {userStats.avgSpeed.toFixed(1)} mph
          </Text>
        </View>
      </View>
    </View>
  );
}

{/* Stylesheet */}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    paddingTop: 70,
  },

  gradient: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 320, // increase if you want it to fade further down
  },

  header: {
    alignItems: "center",
    marginBottom: 35,
  },

  avatar: {
    width: 110,
    height: 110,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: "#FFFFFF",
    marginBottom: 12,
  },

  name: {
    fontSize: 24,
    fontWeight: "800",
    color: "#318b00",
  },

  editText: {
    color: "#318b00",
    marginTop: 6,
    fontSize: 14,
    fontWeight: "700",
    textDecorationLine: "underline",
  },

  statsContainer: {
    width: "90%",
  },

  statsCard: {
    backgroundColor: "#fff",
    paddingVertical: 20,
    paddingHorizontal: 25,
    borderRadius: 14,
    marginBottom: 15,
    alignItems: "center",
    shadowColor: "#000000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },

  statLabel: {
    fontSize: 16,
    color: "#777",
  },

  statValue: {
    fontSize: 22,
    fontWeight: "800",
    marginTop: 4,
    color: "#2E7D32",
  },
});
