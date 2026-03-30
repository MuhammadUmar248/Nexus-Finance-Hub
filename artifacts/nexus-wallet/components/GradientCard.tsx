import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ViewStyle,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import Colors from "@/constants/colors";
import { Card } from "@/context/WalletContext";

const C = Colors.dark;

interface Props {
  card: Card;
  onPress?: () => void;
  compact?: boolean;
  style?: ViewStyle;
}

function getNetworkLogo(type: Card["type"]) {
  switch (type) {
    case "visa":
      return "VISA";
    case "mastercard":
      return "MC";
    case "amex":
      return "AMEX";
  }
}

export default function GradientCard({ card, onPress, compact, style }: Props) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.9}
      style={[compact ? styles.containerCompact : styles.container, style]}
    >
      <LinearGradient
        colors={card.color as [string, string]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.gradient, compact && styles.gradientCompact]}
      >
        {card.frozen && (
          <View style={styles.frozenOverlay}>
            <Feather name="lock" size={16} color="rgba(255,255,255,0.7)" />
            <Text style={styles.frozenText}>FROZEN</Text>
          </View>
        )}
        <View style={styles.topRow}>
          <View style={styles.chipIcon}>
            <View style={styles.chipLeft} />
            <View style={styles.chipRight} />
          </View>
          <Text style={styles.networkType}>{getNetworkLogo(card.type)}</Text>
        </View>

        {!compact && (
          <Text style={styles.cardNumber}>
            •••• •••• •••• {card.last4}
          </Text>
        )}
        {compact && (
          <Text style={styles.cardNumberCompact}>•••• {card.last4}</Text>
        )}

        <View style={styles.bottomRow}>
          <View>
            <Text style={styles.labelText}>{compact ? card.name : "Card Holder"}</Text>
            {!compact && <Text style={styles.holderName}>{card.name}</Text>}
          </View>
          <View style={styles.rightInfo}>
            <Text style={styles.labelText}>EXPIRES</Text>
            <Text style={styles.expiryText}>{card.expiry}</Text>
          </View>
        </View>

        {!compact && (
          <View style={styles.balanceRow}>
            <Text style={styles.balanceLabel}>Balance</Text>
            <Text style={styles.balance}>
              ${card.balance.toLocaleString("en-US", { minimumFractionDigits: 2 })}
            </Text>
          </View>
        )}
      </LinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 10,
  },
  containerCompact: {
    borderRadius: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  gradient: {
    borderRadius: 20,
    padding: 24,
    height: 200,
    justifyContent: "space-between",
    overflow: "hidden",
  },
  gradientCompact: {
    borderRadius: 14,
    padding: 16,
    height: 120,
  },
  frozenOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.45)",
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    zIndex: 10,
    flexDirection: "row",
  },
  frozenText: {
    color: "rgba(255,255,255,0.7)",
    fontFamily: "Inter_700Bold",
    fontSize: 14,
    letterSpacing: 3,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  chipIcon: {
    width: 36,
    height: 28,
    borderRadius: 4,
    backgroundColor: "rgba(255,255,255,0.25)",
    flexDirection: "row",
    overflow: "hidden",
  },
  chipLeft: {
    flex: 1,
    borderRightWidth: 1,
    borderRightColor: "rgba(255,255,255,0.3)",
  },
  chipRight: {
    flex: 1,
  },
  networkType: {
    color: "rgba(255,255,255,0.9)",
    fontFamily: "Inter_700Bold",
    fontSize: 16,
    letterSpacing: 1,
  },
  cardNumber: {
    color: "rgba(255,255,255,0.85)",
    fontFamily: "Inter_500Medium",
    fontSize: 18,
    letterSpacing: 3,
    marginTop: 8,
  },
  cardNumberCompact: {
    color: "rgba(255,255,255,0.8)",
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    letterSpacing: 2,
    marginTop: 4,
  },
  bottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  labelText: {
    color: "rgba(255,255,255,0.55)",
    fontFamily: "Inter_400Regular",
    fontSize: 9,
    letterSpacing: 1.5,
    textTransform: "uppercase",
    marginBottom: 2,
  },
  holderName: {
    color: "#FFFFFF",
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
  },
  expiryText: {
    color: "#FFFFFF",
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
  },
  rightInfo: {
    alignItems: "flex-end",
  },
  balanceRow: {
    marginTop: -4,
  },
  balanceLabel: {
    color: "rgba(255,255,255,0.55)",
    fontFamily: "Inter_400Regular",
    fontSize: 10,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  balance: {
    color: "#FFFFFF",
    fontFamily: "Inter_700Bold",
    fontSize: 22,
    letterSpacing: -0.5,
  },
});
