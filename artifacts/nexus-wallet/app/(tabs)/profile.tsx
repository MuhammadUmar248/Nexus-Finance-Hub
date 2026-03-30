import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { useAuth } from "@/context/AuthContext";
import { useWallet } from "@/context/WalletContext";

const C = Colors.dark;

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const { totalBalance } = useWallet();
  const insets = useSafeAreaInsets();
  const [notifications, setNotifications] = useState(true);
  const [biometric, setBiometric] = useState(false);
  const [twoFA, setTwoFA] = useState(false);

  const handleLogout = () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          await logout();
          router.replace("/(auth)/login");
        },
      },
    ]);
  };

  const settingsSections = [
    {
      title: "Account",
      items: [
        {
          icon: "user" as const,
          label: "Personal Information",
          onPress: () =>
            Alert.alert(
              "Personal Info",
              `Name: ${user?.name}\nEmail: ${user?.email}\nJoined: ${user?.joinedAt}`
            ),
        },
        {
          icon: "shield" as const,
          label: "Identity Verification",
          badge: user?.verified ? "Verified" : "Pending",
          badgeColor: user?.verified ? C.success : C.warning,
          onPress: () =>
            Alert.alert(
              "Identity Verification",
              user?.verified
                ? "Your identity is verified. You have full access to all features."
                : "Complete identity verification to unlock higher limits.",
              [
                { text: "Cancel", style: "cancel" },
                user?.verified
                  ? { text: "OK" }
                  : { text: "Verify Now", onPress: () => {} },
              ]
            ),
        },
        {
          icon: "credit-card" as const,
          label: "Payment Methods",
          onPress: () => router.push("/(tabs)/cards"),
        },
      ],
    },
    {
      title: "Security",
      items: [
        {
          icon: "lock" as const,
          label: "Change Password",
          onPress: () =>
            Alert.alert("Change Password", "Password change coming soon."),
        },
        {
          icon: "smartphone" as const,
          label: "Two-Factor Auth",
          toggle: true,
          value: twoFA,
          onToggle: (v: boolean) => {
            setTwoFA(v);
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          },
        },
        {
          icon: "eye" as const,
          label: "Biometric Login",
          toggle: true,
          value: biometric,
          onToggle: (v: boolean) => {
            setBiometric(v);
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          },
        },
      ],
    },
    {
      title: "Preferences",
      items: [
        {
          icon: "bell" as const,
          label: "Push Notifications",
          toggle: true,
          value: notifications,
          onToggle: (v: boolean) => {
            setNotifications(v);
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          },
        },
        {
          icon: "globe" as const,
          label: "Language & Region",
          detail: "English (US)",
          onPress: () => Alert.alert("Language", "Language settings coming soon."),
        },
        {
          icon: "dollar-sign" as const,
          label: "Currency",
          detail: "USD",
          onPress: () =>
            Alert.alert("Currency", "Currency settings coming soon."),
        },
      ],
    },
    {
      title: "Support",
      items: [
        {
          icon: "help-circle" as const,
          label: "Help Center",
          onPress: () => Alert.alert("Help", "Help center coming soon."),
        },
        {
          icon: "message-circle" as const,
          label: "Contact Support",
          onPress: () =>
            Alert.alert("Support", "support@nexuswallet.io"),
        },
        {
          icon: "file-text" as const,
          label: "Privacy Policy",
          onPress: () =>
            Alert.alert("Privacy Policy", "Privacy policy coming soon."),
        },
      ],
    },
  ];

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={["#080C14", "#0D1421", "#080C14"]}
        style={StyleSheet.absoluteFill}
      />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: insets.top + (Platform.OS === "web" ? 67 : 16),
            paddingBottom: insets.bottom + 100,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.pageTitle}>Profile</Text>

        <View style={styles.profileCard}>
          <LinearGradient
            colors={["#00D4FF", "#0070FF"]}
            style={styles.bigAvatar}
          >
            <Text style={styles.bigAvatarText}>
              {(user?.name ?? "U").charAt(0).toUpperCase()}
            </Text>
          </LinearGradient>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{user?.name}</Text>
            <Text style={styles.profileEmail}>{user?.email}</Text>
            {user?.verified && (
              <View style={styles.verifiedBadge}>
                <Feather name="check-circle" size={12} color={C.success} />
                <Text style={styles.verifiedText}>Verified</Text>
              </View>
            )}
          </View>
          <TouchableOpacity
            style={styles.editBtn}
            onPress={() =>
              Alert.alert("Edit Profile", "Profile editing coming soon.")
            }
          >
            <Feather name="edit-2" size={16} color={C.textSecondary} />
          </TouchableOpacity>
        </View>

        <View style={styles.balanceSummary}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Total Balance</Text>
            <Text style={styles.summaryValue}>
              ${totalBalance.toLocaleString("en-US", { minimumFractionDigits: 2 })}
            </Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Member Since</Text>
            <Text style={styles.summaryValue}>{user?.joinedAt ?? "2024"}</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Tier</Text>
            <Text style={[styles.summaryValue, { color: C.warning }]}>
              Premium
            </Text>
          </View>
        </View>

        {settingsSections.map((section) => (
          <View key={section.title}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <View style={styles.settingsCard}>
              {section.items.map((item, i) => (
                <View key={item.label}>
                  <TouchableOpacity
                    style={styles.settingsRow}
                    onPress={!item.toggle ? item.onPress : undefined}
                    activeOpacity={item.toggle ? 1 : 0.7}
                  >
                    <View
                      style={[
                        styles.settingsIcon,
                        { backgroundColor: C.primaryTransparent },
                      ]}
                    >
                      <Feather name={item.icon} size={17} color={C.primary} />
                    </View>
                    <Text style={styles.settingsLabel}>{item.label}</Text>
                    <View style={styles.settingsRight}>
                      {item.badge && (
                        <View
                          style={[
                            styles.badge,
                            { backgroundColor: (item.badgeColor ?? C.success) + "22" },
                          ]}
                        >
                          <Text
                            style={[
                              styles.badgeText,
                              { color: item.badgeColor ?? C.success },
                            ]}
                          >
                            {item.badge}
                          </Text>
                        </View>
                      )}
                      {item.detail && (
                        <Text style={styles.detailText}>{item.detail}</Text>
                      )}
                      {item.toggle ? (
                        <Switch
                          value={item.value}
                          onValueChange={item.onToggle}
                          trackColor={{
                            false: C.border,
                            true: C.primaryTransparent,
                          }}
                          thumbColor={item.value ? C.primary : C.textMuted}
                        />
                      ) : (
                        <Feather
                          name="chevron-right"
                          size={18}
                          color={C.textMuted}
                        />
                      )}
                    </View>
                  </TouchableOpacity>
                  {i < section.items.length - 1 && (
                    <View style={styles.rowDivider} />
                  )}
                </View>
              ))}
            </View>
          </View>
        ))}

        <TouchableOpacity
          style={styles.logoutBtn}
          onPress={handleLogout}
          activeOpacity={0.85}
        >
          <Feather name="log-out" size={18} color={C.error} />
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>

        <Text style={styles.version}>NEXUS v1.0.0 · Premium</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.background },
  scroll: { flex: 1 },
  content: { paddingHorizontal: 20, gap: 16 },
  pageTitle: {
    color: C.text,
    fontFamily: "Inter_700Bold",
    fontSize: 24,
    letterSpacing: -0.5,
  },
  profileCard: {
    backgroundColor: C.card,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: C.cardBorder,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  bigAvatar: {
    width: 60,
    height: 60,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  bigAvatarText: {
    color: "#FFF",
    fontFamily: "Inter_700Bold",
    fontSize: 24,
  },
  profileInfo: {
    flex: 1,
    gap: 3,
  },
  profileName: {
    color: C.text,
    fontFamily: "Inter_700Bold",
    fontSize: 17,
  },
  profileEmail: {
    color: C.textSecondary,
    fontFamily: "Inter_400Regular",
    fontSize: 13,
  },
  verifiedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },
  verifiedText: {
    color: C.success,
    fontFamily: "Inter_500Medium",
    fontSize: 12,
  },
  editBtn: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: C.backgroundTertiary,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: C.border,
    flexShrink: 0,
  },
  balanceSummary: {
    backgroundColor: C.card,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: C.cardBorder,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
  },
  summaryItem: {
    alignItems: "center",
    gap: 4,
    flex: 1,
  },
  summaryDivider: {
    width: 1,
    height: 36,
    backgroundColor: C.divider,
  },
  summaryLabel: {
    color: C.textSecondary,
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    textAlign: "center",
  },
  summaryValue: {
    color: C.text,
    fontFamily: "Inter_700Bold",
    fontSize: 14,
    textAlign: "center",
  },
  sectionTitle: {
    color: C.textSecondary,
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    letterSpacing: 0.5,
    textTransform: "uppercase",
    marginBottom: 4,
    marginTop: 4,
  },
  settingsCard: {
    backgroundColor: C.card,
    borderRadius: 20,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: C.cardBorder,
  },
  settingsRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
  },
  settingsIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  settingsLabel: {
    flex: 1,
    color: C.text,
    fontFamily: "Inter_400Regular",
    fontSize: 15,
  },
  settingsRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 11,
  },
  detailText: {
    color: C.textMuted,
    fontFamily: "Inter_400Regular",
    fontSize: 13,
  },
  rowDivider: {
    height: 1,
    backgroundColor: C.divider,
    marginHorizontal: 16,
  },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.errorTransparent,
    backgroundColor: C.errorTransparent,
    marginTop: 4,
  },
  logoutText: {
    color: C.error,
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
  },
  version: {
    color: C.textMuted,
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    textAlign: "center",
    paddingBottom: 8,
  },
});
