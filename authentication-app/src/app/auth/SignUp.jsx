import { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  ScrollView,
  StyleSheet
} from "react-native";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import AuthInput from "../../components/AuthInput";
import AuthButton from "../../components/AuthButton";

export default function SignUp() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignup = async () => {
    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      Alert.alert("Error", "All fields are required.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email.trim())) {
      Alert.alert("Error", "Enter a valid email.");
      return;
    }

    if (password.length < 6) {
      Alert.alert("Error", "Password must contain at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert("Error", "Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const newUser = {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password
      };

      const existingUser = await AsyncStorage.getItem("registeredUser");

      if (existingUser) {
        const user = JSON.parse(existingUser);

        if (user.email === newUser.email) {
          Alert.alert("Error", "An account with this email already exists.");
          return;
        }
      }

      await AsyncStorage.setItem(
        "registeredUser",
        JSON.stringify(newUser)
      );

      Alert.alert(
        "Success",
        "Account created successfully.",
        [
          {
            text: "Continue to Login",
            onPress: () => {
              router.replace({
                pathname: "/auth/login",
                params: {
                  email: newUser.email
                }
              });
            }
          }
        ]
      );
    } catch (error) {
      Alert.alert(
        "Signup Failed",
        error.message || "Unable to create account."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.card}>
        <Text style={styles.heading}>
          Create Account
        </Text>

        <Text style={styles.subtitle}>
          Sign up to get started
        </Text>

        <AuthInput
          label="Full Name"
          placeholder="Enter your full name"
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
        />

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

        <AuthInput
          label="Confirm Password"
          placeholder="Confirm your password"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry
        />

        <AuthButton
          title="Create Account"
          onPress={handleSignup}
          loading={loading}
        />

        <View style={styles.footer}>
          <Text>Already have an account?</Text>

          <TouchableOpacity
            onPress={() => router.replace("/auth/login")}
          >
            <Text style={styles.link}>
              Login
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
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
