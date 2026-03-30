import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import Colors from "@/constants/colors";
import { useWallet } from "@/context/WalletContext";
import TransactionItem from "@/components/TransactionItem";
import SpendingChart from "@/components/SpendingChart";

const C = Colors.dark;

const FILTERS = ["All", "Income", "Expense"];
const CATEGORIES = ["All", "Shopping", "Food", "Travel", "Bills", "Income"];

export default function TransactionsScreen() {
  const { transactions, spendingCategories, monthlySpending } = useWallet();
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);

  const filtered = transactions.filter((tx) => {
    if (filter === "Income" && tx.type !== "credit") return false;
    if (filter === "Expense" && tx.type !== "debit") return false;
    if (
      search.trim() &&
      !tx.title.toLowerCase().includes(search.toLowerCase()) &&
      !tx.subtitle.toLowerCase().includes(search.toLowerCase())
    )
      return false;
    return true;
  });

  const grouped = groupByDate(filtered);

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
        <Text style={styles.pageTitle}>Transactions</Text>

        <View style={styles.analyticsCard}>
          <View style={styles.analyticsHeader}>
            <Text style={styles.analyticsTitle}>March Spending</Text>
            <Text style={styles.analyticsTotal}>
              ${monthlySpending.toFixed(2)}
            </Text>
          </View>
          <SpendingChart
            categories={spendingCategories}
            total={monthlySpending}
          />
        </View>

        <View
          style={[
            styles.searchBar,
            searchFocused && styles.searchBarFocused,
          ]}
        >
          <Feather name="search" size={18} color={C.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search transactions..."
            placeholderTextColor={C.textMuted}
            value={search}
            onChangeText={setSearch}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch("")}>
              <Feather name="x" size={16} color={C.textMuted} />
            </TouchableOpacity>
          )}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filters}
        >
          {FILTERS.map((f) => (
            <TouchableOpacity
              key={f}
              onPress={() => setFilter(f)}
              style={[
                styles.filterChip,
                filter === f && styles.filterChipActive,
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  filter === f && styles.filterTextActive,
                ]}
              >
                {f}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {Object.entries(grouped).map(([date, txs]) => (
          <View key={date}>
            <Text style={styles.dateLabel}>{date}</Text>
            <View style={styles.txGroup}>
              {txs.map((tx, i) => (
                <View key={tx.id}>
                  <TransactionItem
                    transaction={tx}
                    onPress={() =>
                      Alert.alert(
                        tx.title,
                        `Amount: $${Math.abs(tx.amount).toFixed(2)}\nCategory: ${tx.category}\nStatus: ${tx.status}\nDate: ${tx.date}`
                      )
                    }
                  />
                  {i < txs.length - 1 && <View style={styles.divider} />}
                </View>
              ))}
            </View>
          </View>
        ))}

        {filtered.length === 0 && (
          <View style={styles.emptyState}>
            <Feather name="inbox" size={36} color={C.textMuted} />
            <Text style={styles.emptyText}>No transactions found</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function groupByDate(txs: typeof txs): Record<string, typeof txs> {
  const result: Record<string, typeof txs> = {};
  for (const tx of txs) {
    const d = formatGroupDate(tx.date);
    if (!result[d]) result[d] = [];
    result[d].push(tx);
  }
  return result;
}

function formatGroupDate(dateStr: string): string {
  const date = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return "Today";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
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
  analyticsCard: {
    backgroundColor: C.card,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: C.cardBorder,
    gap: 16,
  },
  analyticsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  analyticsTitle: {
    color: C.textSecondary,
    fontFamily: "Inter_500Medium",
    fontSize: 14,
  },
  analyticsTotal: {
    color: C.text,
    fontFamily: "Inter_700Bold",
    fontSize: 20,
    letterSpacing: -0.3,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.card,
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 46,
    gap: 10,
    borderWidth: 1,
    borderColor: C.cardBorder,
  },
  searchBarFocused: {
    borderColor: C.primary,
    backgroundColor: C.primaryTransparent,
  },
  searchInput: {
    flex: 1,
    color: C.text,
    fontFamily: "Inter_400Regular",
    fontSize: 14,
  },
  filters: {
    gap: 8,
    paddingRight: 20,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.cardBorder,
  },
  filterChipActive: {
    backgroundColor: C.primaryTransparent,
    borderColor: C.primary,
  },
  filterText: {
    color: C.textSecondary,
    fontFamily: "Inter_500Medium",
    fontSize: 13,
  },
  filterTextActive: {
    color: C.primary,
  },
  dateLabel: {
    color: C.textSecondary,
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    marginBottom: 8,
    marginTop: 4,
  },
  txGroup: {
    backgroundColor: C.card,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: C.cardBorder,
  },
  divider: {
    height: 1,
    backgroundColor: C.divider,
    marginVertical: 2,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 48,
    gap: 12,
  },
  emptyText: {
    color: C.textMuted,
    fontFamily: "Inter_500Medium",
    fontSize: 15,
  },
});
