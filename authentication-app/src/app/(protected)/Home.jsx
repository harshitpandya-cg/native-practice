
import { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  Button,
  Alert,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  AppState
} from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter, useFocusEffect } from "expo-router";
import * as LocalAuthentication from "expo-local-authentication";

export default function Home() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const [hasHardware, setHasHardware] = useState(false);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [biometricTypes, setBiometricTypes] = useState([]);
  const [securityLevel, setSecurityLevel] = useState("Unknown");

  const [isUnlocked, setIsUnlocked] = useState(false);

  const [totalScans, setTotalScans] = useState(0);
  const [lastScan, setLastScan] = useState(null);

  useEffect(() => {
    loadUser();
    checkBiometrics();
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadScanStats();
    }, [])
  );

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state !== "active") {
        setIsUnlocked(false);
      }
    });

    return () => subscription.remove();
  }, []);

  const loadUser = async () => {
    try {
      const data = await AsyncStorage.getItem("loggedUser");

      if (data) {
        setUser(JSON.parse(data));
      } else {
        router.replace("/auth/login");
      }
    } catch (error) {
      Alert.alert("Error", "Unable to load user.");
      router.replace("/auth/login");
    }
  };

  const loadScanStats = async () => {
    try {
      const data = await AsyncStorage.getItem("scanHistory");
      const history = data ? JSON.parse(data) : [];

      setTotalScans(history.length);
      setLastScan(history.length > 0 ? history[0] : null);
    } catch (error) {
      setTotalScans(0);
      setLastScan(null);
    }
  };

  const checkBiometrics = async () => {
    try {
      const hardware = await LocalAuthentication.hasHardwareAsync();
      setHasHardware(hardware);

      if (hardware) {
        const enrolled = await LocalAuthentication.isEnrolledAsync();
        setIsEnrolled(enrolled);

        const types =
          await LocalAuthentication.supportedAuthenticationTypesAsync();

        setBiometricTypes(types);

        const level = await LocalAuthentication.getEnrolledLevelAsync();

        if (level === LocalAuthentication.SecurityLevel.NONE) {
          setSecurityLevel("None");
        } else if (level === LocalAuthentication.SecurityLevel.SECRET) {
          setSecurityLevel("Device PIN or Pattern");
        } else if (level === LocalAuthentication.SecurityLevel.BIOMETRIC_WEAK) {
          setSecurityLevel("Weak Biometrics");
        } else if (level === LocalAuthentication.SecurityLevel.BIOMETRIC_STRONG) {
          setSecurityLevel("Strong Biometrics");
        }
      }
    } catch (error) {
      Alert.alert("Error", "Could not check biometric information.");
    } finally {
      setLoading(false);
    }
  };

  const unlockData = async () => {
    if (!hasHardware) {
      Alert.alert("Not Supported", "Biometric authentication is unavailable.");
      return;
    }

    if (!isEnrolled) {
      Alert.alert("No Biometrics", "Register your fingerprint or face first.");
      return;
    }

    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: "Verify your identity to unlock data",
        cancelLabel: "Cancel",
        disableDeviceFallback: true
      });

      if (result.success) {
        setIsUnlocked(true);
        Alert.alert("Success", "Your data is unlocked.");
      } else {
        setIsUnlocked(false);
        Alert.alert("Failed", "Your confidential data is still locked.");
      }
    } catch (error) {
      setIsUnlocked(false);
      Alert.alert("Error", "Authentication failed.");
    }
  };

  const lockData = () => {
    setIsUnlocked(false);
    Alert.alert("Data Locked", "Your confidential information is locked.");
  };

  const logoutUser = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      {
        text: "Cancel",
        style: "cancel"
      },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          await AsyncStorage.removeItem("loggedUser");
          setIsUnlocked(false);
          router.replace("/auth/login");
        }
      }
    ]);
  };

  const getBiometricName = () => {
    const names = [];

    if (biometricTypes.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
      names.push("Fingerprint");
    }

    if (biometricTypes.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
      names.push("Face Recognition");
    }

    if (biometricTypes.includes(LocalAuthentication.AuthenticationType.IRIS)) {
      names.push("Iris Recognition");
    }

    return names.length > 0 ? names.join(", ") : "Not Available";
  };

  const getScanIcon = (type) => {
    if (type === "URL") return "🌐";
    if (type === "EMAIL") return "📧";
    if (type === "PHONE") return "📞";
    return "📝";
  };

  if (loading || !user) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="blue" />
        <Text>Loading your account...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>

      <Text style={styles.heading}>Welcome, {user.name}</Text>
      <Text style={styles.email}>{user.email}</Text>

      <View style={styles.card}>
        <Text style={styles.title}>QR Code Scanner</Text>

        <Button
          title="📷 Open QR Scanner"
          color="#2563eb"
          onPress={() => router.push("/scanner")}
        />

        <View style={styles.spacing} />

        <Button
          title="📋 Scan History"
          color="#059669"
          onPress={() => router.push("/history")}
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>Scan Statistics</Text>

        <Text style={styles.total}>Total Scans: {totalScans}</Text>

        <Text style={styles.subtitle}>Last Scanned QR:</Text>

        {lastScan ? (
          <View>
            <Text style={styles.scanText}>
              {getScanIcon(lastScan.type)} {lastScan.type}
            </Text>

            <Text style={styles.scanText}>
              {lastScan.content}
            </Text>

            <Text style={styles.date}>
              {new Date(lastScan.scannedAt).toLocaleString()}
            </Text>
          </View>
        ) : (
          <Text style={styles.message}>
            No QR codes scanned yet.
          </Text>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>Biometric Details</Text>

        <Text>Hardware: {hasHardware ? "Available" : "Not Available"}</Text>
        <Text>Enrollment: {isEnrolled ? "Yes" : "No"}</Text>
        <Text>Biometric Type: {getBiometricName()}</Text>
        <Text>Security Level: {securityLevel}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>My Secure Data</Text>

        <Text style={styles.status}>
          Status: {isUnlocked ? "Unlocked 🔓" : "Locked 🔒"}
        </Text>

        {isUnlocked ? (
          <View>
            <Text style={styles.data}>Account Number: 123456789012</Text>
            <Text style={styles.data}>Account Balance: ₹85,000</Text>
            <Text style={styles.data}>Mobile Number: +91 9876543210</Text>
            <Text style={styles.data}>Personal Notes: My private information</Text>

            <Button
              title="Lock My Data"
              color="red"
              onPress={lockData}
            />
          </View>
        ) : (
          <View>
            <Text style={styles.message}>
              Your confidential information is hidden.
              Verify your identity to view it.
            </Text>

            <Button
              title="Unlock My Data"
              onPress={unlockData}
            />
          </View>
        )}
      </View>

      <Button
        title="Logout"
        color="black"
        onPress={logoutUser}
      />

      <View style={styles.bottomSpace} />

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f1f5f9",
    padding: 20
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 10
  },

  heading: {
    fontSize: 26,
    fontWeight: "bold",
    marginTop: 40,
    color: "#111827"
  },

  email: {
    fontSize: 15,
    color: "gray",
    marginBottom: 20
  },

  card: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
    elevation: 3
  },

  title: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 15
  },

  spacing: {
    height: 12
  },

  total: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#2563eb",
    marginBottom: 15
  },

  subtitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 10
  },

  scanText: {
    fontSize: 15,
    color: "#334155",
    marginBottom: 8
  },

  date: {
    fontSize: 12,
    color: "gray",
    marginTop: 5
  },

  status: {
    fontSize: 17,
    fontWeight: "bold",
    marginBottom: 15
  },

  message: {
    color: "gray",
    marginBottom: 15,
    lineHeight: 22
  },

  data: {
    fontSize: 16,
    marginBottom: 15,
    color: "#111827"
  },

  bottomSpace: {
    height: 30
  }
});