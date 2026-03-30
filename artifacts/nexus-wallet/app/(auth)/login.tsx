import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { useAuth } from "@/context/AuthContext";

const C = Colors.dark;

export default function LoginScreen() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert("Missing Info", "Please enter your email and password.");
      return;
    }
    setLoading(true);
    try {
      await login(email.trim(), password);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.replace("/(tabs)");
    } catch {
      Alert.alert("Login Failed", "Invalid credentials. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient
      colors={["#080C14", "#0D1421"]}
      style={styles.gradient}
    >
      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.kav}
        >
          <View style={styles.container}>
            <View style={styles.header}>
              <View style={styles.logoWrap}>
                <LinearGradient
                  colors={["#00D4FF", "#0070FF"]}
                  style={styles.logoBg}
                >
                  <Feather name="hexagon" size={28} color="#FFF" />
                </LinearGradient>
              </View>
              <Text style={styles.brand}>NEXUS</Text>
              <Text style={styles.tagline}>Digital Wallet</Text>
            </View>

            <View style={styles.formCard}>
              <Text style={styles.welcomeTitle}>Welcome back</Text>
              <Text style={styles.welcomeSub}>
                Sign in to your account
              </Text>

              <View style={styles.fields}>
                <View
                  style={[
                    styles.inputWrap,
                    focusedField === "email" && styles.inputFocused,
                  ]}
                >
                  <Feather name="mail" size={18} color={C.textMuted} />
                  <TextInput
                    style={styles.input}
                    placeholder="Email address"
                    placeholderTextColor={C.textMuted}
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    onFocus={() => setFocusedField("email")}
                    onBlur={() => setFocusedField(null)}
                  />
                </View>

                <View
                  style={[
                    styles.inputWrap,
                    focusedField === "password" && styles.inputFocused,
                  ]}
                >
                  <Feather name="lock" size={18} color={C.textMuted} />
                  <TextInput
                    style={[styles.input, { flex: 1 }]}
                    placeholder="Password"
                    placeholderTextColor={C.textMuted}
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPass}
                    onFocus={() => setFocusedField("password")}
                    onBlur={() => setFocusedField(null)}
                  />
                  <TouchableOpacity onPress={() => setShowPass((s) => !s)}>
                    <Feather
                      name={showPass ? "eye-off" : "eye"}
                      size={18}
                      color={C.textMuted}
                    />
                  </TouchableOpacity>
                </View>
              </View>

              <TouchableOpacity style={styles.forgotWrap}>
                <Text style={styles.forgotText}>Forgot password?</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.loginBtn, loading && { opacity: 0.7 }]}
                onPress={handleLogin}
                disabled={loading}
                activeOpacity={0.85}
              >
                <LinearGradient
                  colors={["#00D4FF", "#0070FF"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.loginBtnGradient}
                >
                  {loading ? (
                    <ActivityIndicator color="#FFF" />
                  ) : (
                    <Text style={styles.loginBtnText}>Sign In</Text>
                  )}
                </LinearGradient>
              </TouchableOpacity>

              <View style={styles.orRow}>
                <View style={styles.orLine} />
                <Text style={styles.orText}>or</Text>
                <View style={styles.orLine} />
              </View>

              <TouchableOpacity
                style={styles.biometricBtn}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  Alert.alert(
                    "Biometric Auth",
                    "Use Face ID or fingerprint to sign in quickly.",
                    [
                      { text: "Cancel", style: "cancel" },
                      {
                        text: "Enable",
                        onPress: () => {
                          login("alex@nexus.io", "demo").then(() =>
                            router.replace("/(tabs)")
                          );
                        },
                      },
                    ]
                  );
                }}
              >
                <Feather name="shield" size={18} color={C.primary} />
                <Text style={styles.biometricText}>
                  Sign in with Biometrics
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.footer}>
              <Text style={styles.footerText}>Don't have an account? </Text>
              <TouchableOpacity onPress={() => router.push("/(auth)/register")}>
                <Text style={styles.footerLink}>Sign Up</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  safe: { flex: 1 },
  kav: { flex: 1 },
  container: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: "center",
    gap: 32,
    paddingTop: Platform.OS === "web" ? 67 : 0,
    paddingBottom: Platform.OS === "web" ? 34 : 0,
  },
  header: {
    alignItems: "center",
    gap: 6,
  },
  logoWrap: {
    marginBottom: 4,
  },
  logoBg: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  brand: {
    color: C.text,
    fontFamily: "Inter_700Bold",
    fontSize: 28,
    letterSpacing: 6,
  },
  tagline: {
    color: C.textSecondary,
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    letterSpacing: 1,
  },
  formCard: {
    backgroundColor: C.card,
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: C.cardBorder,
    gap: 8,
  },
  welcomeTitle: {
    color: C.text,
    fontFamily: "Inter_700Bold",
    fontSize: 22,
    letterSpacing: -0.3,
  },
  welcomeSub: {
    color: C.textSecondary,
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    marginBottom: 8,
  },
  fields: {
    gap: 12,
    marginTop: 8,
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.backgroundTertiary,
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 52,
    gap: 10,
    borderWidth: 1,
    borderColor: C.border,
  },
  inputFocused: {
    borderColor: C.primary,
    backgroundColor: C.primaryTransparent,
  },
  input: {
    flex: 1,
    color: C.text,
    fontFamily: "Inter_400Regular",
    fontSize: 15,
  },
  forgotWrap: {
    alignSelf: "flex-end",
    marginTop: 4,
  },
  forgotText: {
    color: C.primary,
    fontFamily: "Inter_500Medium",
    fontSize: 13,
  },
  loginBtn: {
    borderRadius: 14,
    overflow: "hidden",
    marginTop: 8,
  },
  loginBtnGradient: {
    height: 52,
    alignItems: "center",
    justifyContent: "center",
  },
  loginBtnText: {
    color: "#FFF",
    fontFamily: "Inter_700Bold",
    fontSize: 16,
    letterSpacing: 0.3,
  },
  orRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginVertical: 4,
  },
  orLine: {
    flex: 1,
    height: 1,
    backgroundColor: C.border,
  },
  orText: {
    color: C.textMuted,
    fontFamily: "Inter_400Regular",
    fontSize: 13,
  },
  biometricBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 52,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.primaryTransparent,
    backgroundColor: C.primaryTransparent,
  },
  biometricText: {
    color: C.primary,
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  footerText: {
    color: C.textSecondary,
    fontFamily: "Inter_400Regular",
    fontSize: 14,
  },
  footerLink: {
    color: C.primary,
    fontFamily: "Inter_700Bold",
    fontSize: 14,
  },
});
