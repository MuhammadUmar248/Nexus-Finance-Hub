import React from "react";
import { StyleSheet, Text, View, TouchableOpacity } from "react-native";
import { Feather } from "@expo/vector-icons";
import Colors from "@/constants/colors";
import { Transaction } from "@/context/WalletContext";

const C = Colors.dark;

interface Props {
  transaction: Transaction;
  onPress?: () => void;
}

const CATEGORY_COLORS: Record<string, string> = {
  Entertainment: "#7B2FFF",
  Income: "#00E5A0",
  Grocery: "#00D4FF",
  Travel: "#FF6B35",
  "Food & Drinks": "#FFB830",
  Transfer: "#00D4FF",
  Shopping: "#7B2FFF",
  Transport: "#FF6B35",
  Health: "#00E5A0",
  Bills: "#FFB830",
};

export default function TransactionItem({ transaction, onPress }: Props) {
  const isCredit = transaction.type === "credit";
  const color = CATEGORY_COLORS[transaction.category] || C.primary;
  const amountColor = isCredit ? C.success : C.text;

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={styles.container}
    >
      <View style={[styles.iconContainer, { backgroundColor: color + "22" }]}>
        <Feather
          name={transaction.icon as keyof typeof Feather.glyphMap}
          size={18}
          color={color}
        />
      </View>
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={1}>
          {transaction.title}
        </Text>
        <View style={styles.subtitleRow}>
          <Text style={styles.subtitle} numberOfLines={1}>
            {transaction.subtitle}
          </Text>
          {transaction.status === "pending" && (
            <View style={styles.pendingBadge}>
              <Text style={styles.pendingText}>Pending</Text>
            </View>
          )}
        </View>
      </View>
      <View style={styles.right}>
        <Text style={[styles.amount, { color: amountColor }]}>
          {isCredit ? "+" : ""}
          {transaction.amount < 0 ? "-" : ""}$
          {Math.abs(transaction.amount).toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </Text>
        <Text style={styles.date}>
          {formatDate(transaction.date)}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return "Today";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    gap: 12,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  info: {
    flex: 1,
    gap: 3,
  },
  title: {
    color: C.text,
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
  },
  subtitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  subtitle: {
    color: C.textSecondary,
    fontFamily: "Inter_400Regular",
    fontSize: 12,
  },
  pendingBadge: {
    backgroundColor: C.warningTransparent,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  pendingText: {
    color: C.warning,
    fontFamily: "Inter_500Medium",
    fontSize: 10,
  },
  right: {
    alignItems: "flex-end",
    gap: 3,
    flexShrink: 0,
  },
  amount: {
    fontFamily: "Inter_700Bold",
    fontSize: 14,
  },
  date: {
    color: C.textMuted,
    fontFamily: "Inter_400Regular",
    fontSize: 11,
  },
});
