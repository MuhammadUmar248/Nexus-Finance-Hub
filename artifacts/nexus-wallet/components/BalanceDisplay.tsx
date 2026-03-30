import React, { useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import Colors from "@/constants/colors";

const C = Colors.dark;

interface Props {
  balance: number;
  label?: string;
  showToggle?: boolean;
}

export default function BalanceDisplay({
  balance,
  label = "Total Balance",
  showToggle = true,
}: Props) {
  const [hidden, setHidden] = useState(false);

  const formatted = balance.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.row}>
        <Text style={styles.currency}>$</Text>
        <Text style={styles.amount}>{hidden ? "••••••" : formatted}</Text>
        {showToggle && (
          <TouchableOpacity
            onPress={() => setHidden((h) => !h)}
            style={styles.eye}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Feather
              name={hidden ? "eye-off" : "eye"}
              size={18}
              color={C.textSecondary}
            />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 4,
  },
  label: {
    color: C.textSecondary,
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    letterSpacing: 0.3,
  },
  row: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 2,
  },
  currency: {
    color: C.textSecondary,
    fontFamily: "Inter_500Medium",
    fontSize: 22,
    marginBottom: 4,
  },
  amount: {
    color: C.text,
    fontFamily: "Inter_700Bold",
    fontSize: 38,
    lineHeight: 44,
    letterSpacing: -1,
  },
  eye: {
    marginBottom: 6,
    marginLeft: 6,
  },
});
