import { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  StyleSheet
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import AuthInput from "../../components/AuthInput";
import AuthButton from "../../components/AuthButton";

export default function Login() {
  const router = useRouter();
  const params = useLocalSearchParams();

  const [email, setEmail] = useState(
    typeof params.email === "string" ? params.email : ""
  );

  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert("Error", "Please enter email and password.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email.trim())) {
      Alert.alert("Error", "Enter a valid email.");
      return;
    }

    try {
      setLoading(true);

      const storedUser = await AsyncStorage.getItem("registeredUser");

      if (!storedUser) {
        Alert.alert("Login Failed", "No account found. Please sign up first.");
        return;
      }

      const user = JSON.parse(storedUser);

      if (
        user.email !== email.trim().toLowerCase() ||
        user.password !== password
      ) {
        Alert.alert("Login Failed", "Invalid email or password.");
        return;
      }

      const loggedUser = {
        name: user.name,
        email: user.email
      };

      await AsyncStorage.setItem(
        "loggedUser",
        JSON.stringify(loggedUser)
      );

      router.replace("/Home");

    } catch (error) {
      Alert.alert(
        "Login Failed",
        error.message || "Unable to login."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.heading}>
          Welcome Back!
        </Text>

        <Text style={styles.subtitle}>
          Login to your account
        </Text>

        <AuthInput
          label="Email Address"
          placeholder="Enter your email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
        />

        <AuthInput
          label="Password"
          placeholder="Enter your password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <AuthButton
          title="Login"
          onPress={handleLogin}
          loading={loading}
        />

        <View style={styles.footer}>
          <Text>Don't have an account?</Text>

          <TouchableOpacity
            onPress={() => router.replace("/auth/SignUp")}
          >
            <Text style={styles.link}>
              Sign Up
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f3f4f6",
    justifyContent: "center",
    padding: 20
  },

  card: {
    backgroundColor: "white",
    padding: 24,
    borderRadius: 16,
    elevation: 4
  },

  heading: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 8
  },

  subtitle: {
    color: "#777",
    marginBottom: 28
  },

  footer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
    marginTop: 22
  },

  link: {
    color: "#2563eb",
    fontWeight: "bold"
  }
});
