import React from "react";
import { StyleSheet, Text, View, ViewStyle } from "react-native";
import { Feather } from "@expo/vector-icons";
import Colors from "@/constants/colors";

const C = Colors.dark;

interface Props {
  label: string;
  value: string;
  icon: keyof typeof Feather.glyphMap;
  color: string;
  trend?: string;
  trendUp?: boolean;
  style?: ViewStyle;
}

export default function StatCard({ label, value, icon, color, trend, trendUp, style }: Props) {
  return (
    <View style={[styles.container, style]}>
      <View style={[styles.iconWrap, { backgroundColor: color + "22" }]}>
        <Feather name={icon} size={18} color={color} />
      </View>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, { color }]}>{value}</Text>
      {trend && (
        <View style={styles.trendRow}>
          <Feather
            name={trendUp ? "trending-up" : "trending-down"}
            size={12}
            color={trendUp ? C.success : C.error}
          />
          <Text
            style={[
              styles.trendText,
              { color: trendUp ? C.success : C.error },
            ]}
          >
            {trend}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.card,
    borderRadius: 16,
    padding: 16,
    gap: 6,
    borderWidth: 1,
    borderColor: C.cardBorder,
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  label: {
    color: C.textSecondary,
    fontFamily: "Inter_400Regular",
    fontSize: 12,
  },
  value: {
    fontFamily: "Inter_700Bold",
    fontSize: 18,
    letterSpacing: -0.3,
  },
  trendRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    marginTop: 2,
  },
  trendText: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
  },
});
