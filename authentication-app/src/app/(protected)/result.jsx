import { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Share,
  ScrollView
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Clipboard from "expo-clipboard";

export default function Result() {
  const router = useRouter();
  const { id } = useLocalSearchParams();

  const [scan, setScan] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadScan();
  }, [id]);

  const loadScan = async () => {
    try {
      const storedHistory = await AsyncStorage.getItem("scanHistory");

      if (!storedHistory) {
        Alert.alert("Error", "No scan history found.");
        router.replace("/history");
        return;
      }

      const history = JSON.parse(storedHistory);

      const selectedScan = history.find(
        (item) => item.id === id
      );

      if (!selectedScan) {
        Alert.alert("Error", "Scanned information not found.");
        router.replace("/history");
        return;
      }

      setScan(selectedScan);
    } catch (error) {
      Alert.alert("Error", "Unable to load scan information.");
      router.replace("/history");
    } finally {
      setLoading(false);
    }
  };

  const copyContent = async () => {
    try {
      await Clipboard.setStringAsync(scan.content);

      Alert.alert(
        "Copied",
        "QR code information copied successfully."
      );
    } catch (error) {
      Alert.alert("Error", "Unable to copy information.");
    }
  };

  const shareContent = async () => {
    try {
      await Share.share({
        message: scan.content
      });
    } catch (error) {
      Alert.alert("Error", "Unable to share information.");
    }
  };

  const scanAgain = () => {
    router.replace("/scanner");
  };

  const getIcon = () => {
    switch (scan?.type) {
      case "URL":
        return "🌐";

      case "EMAIL":
        return "📧";

      case "PHONE":
        return "📞";

      default:
        return "📝";
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <Text style={styles.loadingText}>
          Loading scan result...
        </Text>
      </View>
    );
  }

  if (!scan) {
    return (
      <View style={styles.center}>
        <Text>Scan information not available.</Text>
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={styles.container}
    >
      <Text style={styles.heading}>
        Scan Result
      </Text>

      <Text style={styles.subtitle}>
        Your QR code was scanned successfully.
      </Text>

      <View style={styles.card}>
        <Text style={styles.icon}>
          {getIcon()}
        </Text>

        <Text style={styles.type}>
          {scan.type}
        </Text>

        <Text style={styles.label}>
          Scanned Information
        </Text>

        <View style={styles.contentBox}>
          <Text style={styles.content}>
            {scan.content}
          </Text>
        </View>

        <Text style={styles.label}>
          Date and Time
        </Text>

        <Text style={styles.date}>
          {new Date(scan.scannedAt).toLocaleString()}
        </Text>
      </View>

      <TouchableOpacity
        style={styles.copyButton}
        onPress={copyContent}
      >
        <Text style={styles.buttonText}>
          📋 Copy Information
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.shareButton}
        onPress={shareContent}
      >
        <Text style={styles.buttonText}>
          ↗ Share Information
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.scanButton}
        onPress={scanAgain}
      >
        <Text style={styles.buttonText}>
          📷 Scan Again
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.historyButton}
        onPress={() => router.replace("/history")}
      >
        <Text style={styles.historyText}>
          View Scan History
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.homeButton}
        onPress={() => router.replace("/Home")}
      >
        <Text style={styles.homeText}>
          Back to Home
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#f3f4f6",
    padding: 20,
    alignItems: "center",
    justifyContent: "center"
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f3f4f6"
  },

  heading: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#111827",
    marginTop: 25
  },

  subtitle: {
    color: "#6b7280",
    marginTop: 8,
    marginBottom: 25,
    textAlign: "center"
  },

  card: {
    width: "100%",
    backgroundColor: "white",
    padding: 22,
    borderRadius: 18,
    alignItems: "center",
    elevation: 4,
    marginBottom: 22
  },

  icon: {
    fontSize: 48,
    marginBottom: 10
  },

  type: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#2563eb",
    marginBottom: 25
  },

  label: {
    alignSelf: "flex-start",
    fontSize: 14,
    fontWeight: "bold",
    color: "#6b7280",
    marginBottom: 8
  },

  contentBox: {
    width: "100%",
    backgroundColor: "#f3f4f6",
    padding: 15,
    borderRadius: 10,
    marginBottom: 22
  },

  content: {
    fontSize: 16,
    color: "#111827",
    lineHeight: 24
  },

  date: {
    alignSelf: "flex-start",
    fontSize: 15,
    color: "#111827",
    marginBottom: 5
  },

  copyButton: {
    width: "100%",
    backgroundColor: "#2563eb",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 12
  },

  shareButton: {
    width: "100%",
    backgroundColor: "#059669",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 12
  },

  scanButton: {
    width: "100%",
    backgroundColor: "#7c3aed",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 12
  },

  buttonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold"
  },

  historyButton: {
    padding: 12
  },

  historyText: {
    color: "#2563eb",
    fontSize: 15,
    fontWeight: "bold"
  },

  homeButton: {
    padding: 10,
    marginBottom: 15
  },

  homeText: {
    color: "#374151",
    fontWeight: "600"
  },

  loadingText: {
    fontSize: 16,
    color: "#374151"
  }
});