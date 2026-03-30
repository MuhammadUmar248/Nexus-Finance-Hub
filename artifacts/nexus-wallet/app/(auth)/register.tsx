import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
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

export default function RegisterScreen() {
  const { register } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState<string | null>(null);

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !password.trim()) {
      Alert.alert("Missing Info", "Please fill in all required fields.");
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert("Password Mismatch", "Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      await register(name.trim(), email.trim(), password);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.replace("/(tabs)");
    } catch {
      Alert.alert("Registration Failed", "Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={["#080C14", "#0D1421"]} style={styles.gradient}>
      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.kav}
        >
          <ScrollView
            contentContainerStyle={styles.scroll}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <TouchableOpacity
              onPress={() => router.back()}
              style={styles.backBtn}
            >
              <Feather name="arrow-left" size={22} color={C.textSecondary} />
            </TouchableOpacity>

            <View style={styles.header}>
              <Text style={styles.title}>Create Account</Text>
              <Text style={styles.subtitle}>
                Join NEXUS and take control of your finances
              </Text>
            </View>

            <View style={styles.formCard}>
              {[
                {
                  key: "name",
                  icon: "user" as const,
                  placeholder: "Full name",
                  value: name,
                  onChange: setName,
                  autoCapitalize: "words" as const,
                },
                {
                  key: "email",
                  icon: "mail" as const,
                  placeholder: "Email address",
                  value: email,
                  onChange: setEmail,
                  keyboardType: "email-address" as const,
                  autoCapitalize: "none" as const,
                },
              ].map((field) => (
                <View
                  key={field.key}
                  style={[
                    styles.inputWrap,
                    focused === field.key && styles.inputFocused,
                  ]}
                >
                  <Feather name={field.icon} size={18} color={C.textMuted} />
                  <TextInput
                    style={styles.input}
                    placeholder={field.placeholder}
                    placeholderTextColor={C.textMuted}
                    value={field.value}
                    onChangeText={field.onChange}
                    keyboardType={field.keyboardType}
                    autoCapitalize={field.autoCapitalize || "sentences"}
                    onFocus={() => setFocused(field.key)}
                    onBlur={() => setFocused(null)}
                  />
                </View>
              ))}

              <View
                style={[
                  styles.inputWrap,
                  focused === "password" && styles.inputFocused,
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
                  onFocus={() => setFocused("password")}
                  onBlur={() => setFocused(null)}
                />
                <TouchableOpacity onPress={() => setShowPass((s) => !s)}>
                  <Feather
                    name={showPass ? "eye-off" : "eye"}
                    size={18}
                    color={C.textMuted}
                  />
                </TouchableOpacity>
              </View>

              <View
                style={[
                  styles.inputWrap,
                  focused === "confirm" && styles.inputFocused,
                ]}
              >
                <Feather name="lock" size={18} color={C.textMuted} />
                <TextInput
                  style={styles.input}
                  placeholder="Confirm password"
                  placeholderTextColor={C.textMuted}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry={!showPass}
                  onFocus={() => setFocused("confirm")}
                  onBlur={() => setFocused(null)}
                />
              </View>

              <View style={styles.termsRow}>
                <Feather name="check-circle" size={14} color={C.primary} />
                <Text style={styles.termsText}>
                  By registering, you agree to our{" "}
                  <Text style={styles.termsLink}>Terms & Privacy Policy</Text>
                </Text>
              </View>

              <TouchableOpacity
                style={[styles.registerBtn, loading && { opacity: 0.7 }]}
                onPress={handleRegister}
                disabled={loading}
                activeOpacity={0.85}
              >
                <LinearGradient
                  colors={["#00D4FF", "#0070FF"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.registerBtnGradient}
                >
                  {loading ? (
                    <ActivityIndicator color="#FFF" />
                  ) : (
                    <Text style={styles.registerBtnText}>Create Account</Text>
                  )}
                </LinearGradient>
              </TouchableOpacity>
            </View>

            <View style={styles.footer}>
              <Text style={styles.footerText}>Already have an account? </Text>
              <TouchableOpacity onPress={() => router.back()}>
                <Text style={styles.footerLink}>Sign In</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  safe: { flex: 1 },
  kav: { flex: 1 },
  scroll: {
    padding: 24,
    gap: 24,
    paddingTop: Platform.OS === "web" ? 67 + 16 : 16,
    paddingBottom: Platform.OS === "web" ? 34 + 24 : 24,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: C.card,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: C.cardBorder,
  },
  header: {
    gap: 6,
  },
  title: {
    color: C.text,
    fontFamily: "Inter_700Bold",
    fontSize: 26,
    letterSpacing: -0.5,
  },
  subtitle: {
    color: C.textSecondary,
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    lineHeight: 20,
  },
  formCard: {
    gap: 12,
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.card,
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 52,
    gap: 10,
    borderWidth: 1,
    borderColor: C.cardBorder,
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
  termsRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    marginTop: 4,
  },
  termsText: {
    flex: 1,
    color: C.textSecondary,
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    lineHeight: 18,
  },
  termsLink: {
    color: C.primary,
    fontFamily: "Inter_500Medium",
  },
  registerBtn: {
    borderRadius: 14,
    overflow: "hidden",
    marginTop: 4,
  },
  registerBtnGradient: {
    height: 52,
    alignItems: "center",
    justifyContent: "center",
  },
  registerBtnText: {
    color: "#FFF",
    fontFamily: "Inter_700Bold",
    fontSize: 16,
    letterSpacing: 0.3,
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
