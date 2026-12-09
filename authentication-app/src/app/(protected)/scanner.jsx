import { useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";

export default function Scanner() {
  const router = useRouter();

  const [permission, requestPermission] = useCameraPermissions();
  const [scanning, setScanning] = useState(true);
  const [saving, setSaving] = useState(false);
  const [torch, setTorch] = useState(false);

  const scannedRef = useRef(false);

  const getQRType = (data) => {
    const value = data.trim();

    if (/^https?:\/\//i.test(value)) {
      return "URL";
    }

    if (/^mailto:/i.test(value) || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      return "EMAIL";
    }

    if (/^tel:/i.test(value) || /^\+?[\d\s()-]{7,}$/.test(value)) {
      return "PHONE";
    }

    return "TEXT";
  };

  const handleBarcodeScanned = async ({ data }) => {
    if (scannedRef.current || saving) {
      return;
    }

    scannedRef.current = true;
    setScanning(false);
    setSaving(true);

    try {
      const newScan = {
        id: Date.now().toString(),
        content: data,
        type: getQRType(data),
        scannedAt: new Date().toISOString()
      };

      const storedHistory = await AsyncStorage.getItem("scanHistory");

      const history = storedHistory
        ? JSON.parse(storedHistory)
        : [];

      const updatedHistory = [newScan, ...history];

      await AsyncStorage.setItem(
        "scanHistory",
        JSON.stringify(updatedHistory)
      );

      router.replace({
        pathname: "/result",
        params: {
          id: newScan.id
        }
      });
    } catch (error) {
      scannedRef.current = false;
      setScanning(true);

      Alert.alert(
        "Scan Error",
        "Unable to save the scanned information. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const scanAgain = () => {
    scannedRef.current = false;
    setScanning(true);
    setTorch(false);
  };

  if (!permission) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text>Checking camera permission...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text style={styles.permissionTitle}>
          Camera Permission Required
        </Text>

        <Text style={styles.permissionText}>
          Allow camera access to scan QR codes.
        </Text>

        <TouchableOpacity
          style={styles.button}
          onPress={requestPermission}
        >
          <Text style={styles.buttonText}>
            Grant Camera Permission
          </Text>
        </TouchableOpacity>

        {permission.canAskAgain === false && (
          <Text style={styles.permissionText}>
            Camera access is blocked. Enable it in your device settings.
          </Text>
        )}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>
        QR Code Scanner
      </Text>

      <Text style={styles.subtitle}>
        Place a QR code inside the scanning frame.
      </Text>

      <View style={styles.cameraContainer}>
        <CameraView
          style={styles.absoluteFillObject}
          facing="back"
          enableTorch={torch}
          barcodeScannerSettings={{
            barcodeTypes: ["qr"]
          }}
          onBarcodeScanned={
            scanning && !saving
              ? handleBarcodeScanned
              : undefined
          }
        />

        {scanning && (
          <View style={styles.overlay}>
            <View style={styles.scanFrame} />
          </View>
        )}

        {saving && (
          <View style={styles.savingOverlay}>
            <ActivityIndicator size="large" color="white" />
            <Text style={styles.savingText}>
              Saving scan...
            </Text>
          </View>
        )}
      </View>

      <Text style={styles.instruction}>
        {scanning
          ? "Scanning for QR codes..."
          : "QR code detected."}
      </Text>

      <TouchableOpacity
        style={styles.torchButton}
        onPress={() => setTorch(!torch)}
        disabled={!scanning || saving}
      >
        <Text style={styles.torchText}>
          {torch ? "Turn Flashlight Off" : "Turn Flashlight On"}
        </Text>
      </TouchableOpacity>

      {!scanning && !saving && (
        <TouchableOpacity
          style={styles.button}
          onPress={scanAgain}
        >
          <Text style={styles.buttonText}>
            Scan Again
          </Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity
        style={styles.backButton}
        onPress={() => router.back()}
      >
        <Text style={styles.backText}>
          Back to Home
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f3f4f6",
    padding: 20,
    alignItems: "center"
  },

  center: {
    flex: 1,
    backgroundColor: "#f3f4f6",
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
    gap: 15
  },

  heading: {
    fontSize: 26,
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

  cameraContainer: {
    width: "100%",
    height: 380,
    borderRadius: 20,
    overflow: "hidden",
    backgroundColor: "#111827"
  },

  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center"
  },

  scanFrame: {
    width: 230,
    height: 230,
    borderWidth: 4,
    borderColor: "#22c55e",
    borderRadius: 20
  },

  savingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "center",
    alignItems: "center",
    gap: 12
  },

  savingText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600"
  },

  instruction: {
    fontSize: 15,
    color: "#374151",
    marginTop: 20,
    marginBottom: 15
  },

  permissionTitle: {
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center"
  },

  permissionText: {
    fontSize: 15,
    color: "#6b7280",
    textAlign: "center",
    lineHeight: 22
  },

  button: {
    backgroundColor: "#2563eb",
    paddingVertical: 14,
    paddingHorizontal: 25,
    borderRadius: 10,
    marginTop: 10
  },

  buttonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold"
  },

  torchButton: {
    padding: 12
  },

  torchText: {
    color: "#2563eb",
    fontWeight: "600"
  },

  backButton: {
    marginTop: 15,
    padding: 10
  },

  backText: {
    color: "#374151",
    fontWeight: "600"
  }
});
