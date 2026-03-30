import React from "react";
import { Dimensions, StyleSheet, Text, View } from "react-native";
import Colors from "@/constants/colors";
import { SpendingCategory } from "@/context/WalletContext";

const C = Colors.dark;
const { width } = Dimensions.get("window");

interface Props {
  categories: SpendingCategory[];
  total: number;
}

export default function SpendingChart({ categories, total }: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.barContainer}>
        {categories.map((cat, i) => (
          <View
            key={cat.name}
            style={[
              styles.barSegment,
              {
                flex: cat.percentage,
                backgroundColor: cat.color,
                borderTopLeftRadius: i === 0 ? 6 : 0,
                borderBottomLeftRadius: i === 0 ? 6 : 0,
                borderTopRightRadius: i === categories.length - 1 ? 6 : 0,
                borderBottomRightRadius: i === categories.length - 1 ? 6 : 0,
              },
            ]}
          />
        ))}
      </View>
      <View style={styles.legend}>
        {categories.map((cat) => (
          <View key={cat.name} style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: cat.color }]} />
            <View style={styles.legendInfo}>
              <Text style={styles.legendName}>{cat.name}</Text>
              <Text style={styles.legendAmount}>
                ${cat.amount.toFixed(0)}
              </Text>
            </View>
            <Text style={styles.legendPct}>{cat.percentage}%</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  barContainer: {
    height: 10,
    flexDirection: "row",
    borderRadius: 6,
    overflow: "hidden",
    gap: 2,
  },
  barSegment: {
    height: "100%",
  },
  legend: {
    gap: 10,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    flexShrink: 0,
  },
  legendInfo: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  legendName: {
    color: C.textSecondary,
    fontFamily: "Inter_400Regular",
    fontSize: 13,
  },
  legendAmount: {
    color: C.text,
    fontFamily: "Inter_500Medium",
    fontSize: 13,
  },
  legendPct: {
    color: C.textMuted,
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    width: 36,
    textAlign: "right",
  },
});
