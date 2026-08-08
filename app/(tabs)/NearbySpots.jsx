import { LinearGradient } from "expo-linear-gradient";
import * as Location from "expo-location";
import * as Speech from "expo-speech";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import MapView, { Marker } from "react-native-maps";

 {/* Calculate distance(in metres) */}
const getDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371000; 
  const toRad = (v) => (v * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

 {/* Lables for POIs */}
const TYPE_LABELS = {
  cafe: "Cafés",
  viewpoint: "Viewpoints",
  bicycle: "Bike Shops",
};

 {/* Colours for POIs */}
const TYPE_COLORS = {
  cafe: "#FF7043",
  bicycle: "#42A5F5",
  viewpoint: "#66BB6A",
};


 {/* Nearby spots page */}
export default function NearbySpots() {
  const [region, setRegion] = useState(null);
  const [spots, setSpots] = useState([]);
  const [loading, setLoading] = useState(true);

  {/* Selcting filers */}
  const [selectedTypes, setSelectedTypes] = useState({
    cafe: true,
    viewpoint: true,
    bicycle: true,
  });

  {/* Speech toggle */}
  const [speechEnabled, setSpeechEnabled] = useState(false);

  {/* Text to speed implemnted */}
  const spokenSpots = useRef(new Set());

  const speakSpot = (spot) => {
    if (!speechEnabled && !Speech.isSpeakingAsync) return;
    if (spokenSpots.current.has(spot.id)) return;

  const distance = getDistance(
    region.latitude,
    region.longitude,
    spot.lat,
    spot.lon
  );

    if (distance > 200) return; // only speak within 200 metres

  let message;
    if (spot.type === 'bicycle') {
    message = `there is a bike shop coming up, called. ${spot.name}`; //added in extra text for the voice to flow better
    Speech.speak(message, { rate: 0.9, pitch: 1.0 });

  } else {
    message = `there is a ${spot.type} coming up, called. ${spot.name}`;
    Speech.speak(message, { rate: 0.9, pitch: 1.0 });
  }

  spokenSpots.current.add(spot.id);
};


  {/* Toggles for the user to choose what like to see */}
  const toggleType = (type) => {
    setSelectedTypes((prev) => ({ ...prev, [type]: !prev[type] }));
  };

  const selectAll = () => {
    setSelectedTypes({ cafe: true, viewpoint: true, bicycle: true });
  };

  const clearAll = () => {
    setSelectedTypes({ cafe: false, viewpoint: false, bicycle: false });
  };

  const filteredSpots = useMemo(() => {
    return spots.filter((s) => selectedTypes[s.type]);
  }, [spots, selectedTypes]);

  const fetchNearbySpots = async (lat, lon) => {
    setLoading(true);
    try {
       {/* Changed to 1 line of code reducing whitespace which was casuing timeouts and errors */}
      const query = `[out:json][timeout:25];(node["amenity"="cafe"](around:1000,${lat},${lon});node["tourism"="viewpoint"](around:1300,${lat},${lon});node["shop"="bicycle"](around:1600,${lat},${lon}););out body;`;

      const response = await fetch("https://overpass-api.de/api/interpreter", {
        method: "POST",
        body: query,
      });

      const text = await response.text();
      if (!text.trim().startsWith("{")) {
        console.warn("Overpass returned non-JSON response");
        setSpots([]);
        return;
      }

      {/* Help websties have been used to look over tags for various sections that need APIs https://dev.overpass-api.de/overpass-doc/en/criteria/per_tag.html#global*/}
      {/*Video that has been helped to create querys https://www.youtube.com/watch?v=gfuUbpAFoys*/}
      const data = JSON.parse(text);    

      if (data?.elements) {
        const places = data.elements.map((el) => ({
          id: el.id,
          name: el.tags?.name || "Unnamed spot",
          type: el.tags?.amenity || el.tags?.shop || el.tags?.tourism,
          lat: el.lat,
          lon: el.lon,
        }));

        setSpots(places);


        {/* only speak spots that are currently visible via filters */}
          if (speechEnabled) {
        places.forEach((p) => {
          if (selectedTypes[p.type]) speakSpot(p);
  });
}
      }
    } catch (error) {
      console.error("Error fetching nearby spots:", error);
    } finally {
      setLoading(false);
    }
  };


  {/* Fetch user location, some lines of code used from previous project */}
  useEffect(() => {
    const getLocation = async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") return;

      const loc = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = loc.coords;

      setRegion({
        latitude,
        longitude,
        latitudeDelta: 0.03,
        longitudeDelta: 0.03,
      });

      fetchNearbySpots(latitude, longitude);
    };

    getLocation();
  }, []);


  {/* speak newly-visible spots when filters change */}
  useEffect(() => {
    if (!speechEnabled) return; // prevent auto speaking
  filteredSpots.forEach(speakSpot);
}, [filteredSpots, speechEnabled]);


  return (
    <LinearGradient
          colors={["#66BB6A", "#66BB6A", "#ffffff"]}
          locations={[0, 0.4, 1]}
          style={styles.container}
        >

      <Text style={styles.header}>Nearby Spots📍</Text>

      {/* Speech button */}
      <TouchableOpacity
        style={[styles.speechButton, speechEnabled ? styles.speechButtonStop : styles.speechButtonStart]}   //added in for the colour to change when pressed
        onPress={() => {
          if (speechEnabled) {
        Speech.stop(); // stop speaking
        setSpeechEnabled(false);
    } else {
        spokenSpots.current.clear(); // allow spots to repeat
        filteredSpots.forEach((spot) => speakSpot(spot)); // speak now
        setSpeechEnabled(true);
    }
  }}
  >
  <Text style={styles.speechButtonText}>
    {speechEnabled ? "Stop Voice Guide 🔇" : "Start Voice Guide 🔊"}
  </Text>
</TouchableOpacity>

      {/* Filters */}
      <View style={styles.filtersRow}>
        {Object.keys(TYPE_LABELS).map((type) => {
          const active = selectedTypes[type];
          return (
            <TouchableOpacity
              key={type}
              onPress={() => toggleType(type)}
              style={[
                styles.chip,
                active ? styles.chipActive : styles.chipInactive,
              ]}
            >
              <View
                style={[
                  styles.dot,
                  { backgroundColor: TYPE_COLORS[type] || "#999" },
                ]}
              />
              <Text style={[styles.chipText, !active && { color: "#777" }]}>
                {TYPE_LABELS[type]}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Toggles */}
      <View style={styles.quickRow}>
        <TouchableOpacity onPress={selectAll} style={styles.quickBtn}>
          <Text style={styles.quickText}>Select all</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={clearAll} style={styles.quickBtn}>
          <Text style={styles.quickText}>Clear</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator
          size="large"
          color="#ffffff"
          style={{ marginTop: 40 }}
        />
      ) : (
        <>
          {region && (
            <MapView style={styles.map} region={region} showsUserLocation>
              {filteredSpots.map((spot) => (
                <Marker
                  key={spot.id}
                  coordinate={{ latitude: spot.lat, longitude: spot.lon }}
                  title={spot.name}
                  description={spot.type}
                  pinColor={TYPE_COLORS[spot.type] || "#66BB6A"}
                />
              ))}
            </MapView>
          )}

          <FlatList
            data={filteredSpots}
            keyExtractor={(item) => item.id.toString()}
            style={styles.list}
            ListEmptyComponent={
              <Text style={styles.empty}>
                No spots match your filters.
              </Text>
            }
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.card}>
                <Text style={styles.cardTitle}>{item.name}</Text>
                <Text style={styles.cardSubtitle}>{item.type}</Text>
              </TouchableOpacity>
            )}
          />
        </>
      )}
    </LinearGradient>
  );
}

{/* Stylesheet */}
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#ffffff", paddingTop: 50 },
  header: { fontSize: 24, fontWeight: "700", textAlign: "center", marginVertical: 12 },


  speechButton: {
    backgroundColor: "#26a018",
    marginHorizontal: 40,
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 10,
  },

  speechButtonStart: {
  backgroundColor: "#26a018",
},

speechButtonStop: {
  backgroundColor: "#e53935",
},

  speechButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
  },

  filtersRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    paddingHorizontal: 12,
    paddingBottom: 6,
    justifyContent: "center",
  },

  chip: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
  },

  chipActive: {
  backgroundColor: "#111", 
  borderColor: "#111" 
},
  chipInactive: {
  backgroundColor: "#fff", 
  borderColor: "#ddd" 
},

  chipText: {
     color: "#fff", 
     fontWeight: "600" },

  dot: { 
    width: 8, 
    height: 8, 
    borderRadius: 999, 
    marginRight: 8 },

  quickRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 12,
    paddingBottom: 8,
  },

  quickBtn: { 
    paddingVertical: 6, 
    paddingHorizontal: 10 
  },

  quickText: { 
    color: "#ffffff", 
    fontWeight: "600" 
  },

  map: { 
    height: 250, 
    marginHorizontal: 10, 
    borderRadius: 12 
  },

  list: { 
    marginTop: 10, 
    paddingHorizontal: 15 
  },

  card: { 
    backgroundColor: "#fff", 
    padding: 15, 
    borderRadius: 12, 
    marginVertical: 6, 
    elevation: 2 
  },

  cardTitle: { 
    fontSize: 16, 
    fontWeight: "600" 
  },

  cardSubtitle: { 
    fontSize: 13, 
    color: "#666" 
  },

  empty: { 
    textAlign: "center", 
    marginTop: 16, 
    color: "#666" 
  },
});