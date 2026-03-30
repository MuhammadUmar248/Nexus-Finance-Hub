import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useRef } from "react";
import {
  Alert,
  Dimensions,
  FlatList,
  Platform,
  ScrollView,
  StyleSheet,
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
import GradientCard from "@/components/GradientCard";
import TransactionItem from "@/components/TransactionItem";
import QuickAction from "@/components/QuickAction";
import BalanceDisplay from "@/components/BalanceDisplay";

const C = Colors.dark;
const { width } = Dimensions.get("window");

export default function HomeScreen() {
  const { user } = useAuth();
  const { cards, transactions, totalBalance, monthlySpending, monthlyIncome } = useWallet();
  const insets = useSafeAreaInsets();
  const recentTxs = transactions.slice(0, 5);

  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 18) return "Good afternoon";
    return "Good evening";
  };

  const quickActions = [
    { icon: "send" as const, label: "Send", color: C.primary },
    { icon: "download" as const, label: "Receive", color: C.secondary },
    { icon: "plus-circle" as const, label: "Top Up", color: C.success },
    { icon: "repeat" as const, label: "Exchange", color: C.warning },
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
          styles.scrollContent,
          {
            paddingTop: insets.top + (Platform.OS === "web" ? 67 : 16),
            paddingBottom: insets.bottom + 100,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topBar}>
          <View>
            <Text style={styles.greeting}>{getGreeting()},</Text>
            <Text style={styles.userName}>
              {user?.name?.split(" ")[0] ?? "User"}
            </Text>
          </View>
          <View style={styles.topBarRight}>
            <TouchableOpacity
              style={styles.notifBtn}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                Alert.alert("Notifications", "No new notifications.");
              }}
            >
              <Feather name="bell" size={20} color={C.textSecondary} />
              <View style={styles.notifDot} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.avatarBtn}
              onPress={() => router.push("/(tabs)/profile")}
            >
              <LinearGradient
                colors={["#00D4FF", "#0070FF"]}
                style={styles.avatar}
              >
                <Text style={styles.avatarText}>
                  {(user?.name ?? "U").charAt(0).toUpperCase()}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.balanceSection}>
          <BalanceDisplay balance={totalBalance} />
          <View style={styles.changeRow}>
            <Feather name="trending-up" size={14} color={C.success} />
            <Text style={styles.changeText}>+2.4% this month</Text>
          </View>
        </View>

        <View style={styles.quickActions}>
          {quickActions.map((qa) => (
            <QuickAction
              key={qa.label}
              icon={qa.icon}
              label={qa.label}
              color={qa.color}
              onPress={() =>
                Alert.alert(qa.label, `${qa.label} feature coming soon!`)
              }
            />
          ))}
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>My Cards</Text>
          <TouchableOpacity onPress={() => router.push("/(tabs)/cards")}>
            <Text style={styles.seeAll}>See all</Text>
          </TouchableOpacity>
        </View>

        <FlatList
          data={cards}
          horizontal
          pagingEnabled={false}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.cardsList}
          keyExtractor={(c) => c.id}
          renderItem={({ item }) => (
            <GradientCard
              card={item}
              style={{ width: width - 80 }}
              onPress={() => router.push("/(tabs)/cards")}
            />
          )}
          snapToInterval={width - 80 + 16}
          decelerationRate="fast"
        />

        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <View style={styles.statTop}>
              <View
                style={[
                  styles.statIcon,
                  { backgroundColor: C.errorTransparent },
                ]}
              >
                <Feather name="trending-down" size={14} color={C.error} />
              </View>
              <Text style={styles.statLabel}>Spent</Text>
            </View>
            <Text style={[styles.statValue, { color: C.error }]}>
              ${monthlySpending.toFixed(0)}
            </Text>
            <Text style={styles.statSub}>This month</Text>
          </View>
          <View style={[styles.statBox, styles.statBoxMiddle]}>
            <View style={styles.statTop}>
              <View
                style={[
                  styles.statIcon,
                  { backgroundColor: C.successTransparent },
                ]}
              >
                <Feather name="trending-up" size={14} color={C.success} />
              </View>
              <Text style={styles.statLabel}>Earned</Text>
            </View>
            <Text style={[styles.statValue, { color: C.success }]}>
              ${monthlyIncome.toFixed(0)}
            </Text>
            <Text style={styles.statSub}>This month</Text>
          </View>
          <View style={styles.statBox}>
            <View style={styles.statTop}>
              <View
                style={[
                  styles.statIcon,
                  { backgroundColor: C.primaryTransparent },
                ]}
              >
                <Feather name="bar-chart-2" size={14} color={C.primary} />
              </View>
              <Text style={styles.statLabel}>Savings</Text>
            </View>
            <Text style={[styles.statValue, { color: C.primary }]}>
              ${(monthlyIncome - monthlySpending).toFixed(0)}
            </Text>
            <Text style={styles.statSub}>This month</Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Transactions</Text>
          <TouchableOpacity onPress={() => router.push("/(tabs)/transactions")}>
            <Text style={styles.seeAll}>See all</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.txCard}>
          {recentTxs.map((tx, i) => (
            <View key={tx.id}>
              <TransactionItem
                transaction={tx}
                onPress={() =>
                  Alert.alert(tx.title, `Amount: $${Math.abs(tx.amount).toFixed(2)}\nStatus: ${tx.status}`)
                }
              />
              {i < recentTxs.length - 1 && <View style={styles.divider} />}
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: C.background,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    gap: 24,
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  greeting: {
    color: C.textSecondary,
    fontFamily: "Inter_400Regular",
    fontSize: 14,
  },
  userName: {
    color: C.text,
    fontFamily: "Inter_700Bold",
    fontSize: 22,
    letterSpacing: -0.3,
  },
  topBarRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  notifBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.cardBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  notifDot: {
    position: "absolute",
    top: 9,
    right: 9,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: C.error,
    borderWidth: 1,
    borderColor: C.background,
  },
  avatarBtn: {
    borderRadius: 20,
    overflow: "hidden",
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: "#FFF",
    fontFamily: "Inter_700Bold",
    fontSize: 16,
  },
  balanceSection: {
    gap: 6,
  },
  changeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  changeText: {
    color: C.success,
    fontFamily: "Inter_500Medium",
    fontSize: 13,
  },
  quickActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: C.card,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: C.cardBorder,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: -8,
  },
  sectionTitle: {
    color: C.text,
    fontFamily: "Inter_700Bold",
    fontSize: 17,
  },
  seeAll: {
    color: C.primary,
    fontFamily: "Inter_500Medium",
    fontSize: 13,
  },
  cardsList: {
    gap: 16,
    paddingRight: 20,
  },
  statsRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: -8,
  },
  statBox: {
    flex: 1,
    backgroundColor: C.card,
    borderRadius: 16,
    padding: 14,
    gap: 4,
    borderWidth: 1,
    borderColor: C.cardBorder,
  },
  statBoxMiddle: {
    borderColor: C.cardBorder,
  },
  statTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  statIcon: {
    width: 26,
    height: 26,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  statLabel: {
    color: C.textSecondary,
    fontFamily: "Inter_400Regular",
    fontSize: 11,
  },
  statValue: {
    fontFamily: "Inter_700Bold",
    fontSize: 18,
    letterSpacing: -0.3,
  },
  statSub: {
    color: C.textMuted,
    fontFamily: "Inter_400Regular",
    fontSize: 10,
  },
  txCard: {
    backgroundColor: C.card,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: C.cardBorder,
    marginBottom: 8,
  },
  divider: {
    height: 1,
    backgroundColor: C.divider,
    marginVertical: 2,
  },
});
