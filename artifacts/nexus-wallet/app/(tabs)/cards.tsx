import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import {
  Alert,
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
import { useWallet } from "@/context/WalletContext";
import GradientCard from "@/components/GradientCard";

const C = Colors.dark;

export default function CardsScreen() {
  const { cards, toggleFreezeCard, setDefaultCard, removeCard } = useWallet();
  const insets = useSafeAreaInsets();
  const [selectedCard, setSelectedCard] = useState(cards[0]?.id);

  const selected = cards.find((c) => c.id === selectedCard) ?? cards[0];

  const handleFreeze = () => {
    if (!selected) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert(
      selected.frozen ? "Unfreeze Card?" : "Freeze Card?",
      selected.frozen
        ? "Your card will be reactivated immediately."
        : "Your card will be temporarily blocked.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: selected.frozen ? "Unfreeze" : "Freeze",
          style: selected.frozen ? "default" : "destructive",
          onPress: () => {
            toggleFreezeCard(selected.id);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          },
        },
      ]
    );
  };

  const handleSetDefault = () => {
    if (!selected || selected.isDefault) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setDefaultCard(selected.id);
  };

  const handleRemove = () => {
    if (!selected) return;
    Alert.alert(
      "Remove Card",
      `Are you sure you want to remove the card ending in ${selected.last4}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: () => {
            removeCard(selected.id);
            if (cards.length > 1) {
              setSelectedCard(cards.find((c) => c.id !== selected.id)?.id ?? "");
            }
          },
        },
      ]
    );
  };

  const cardActions = [
    {
      icon: "credit-card" as const,
      label: "Details",
      color: C.primary,
      onPress: () =>
        Alert.alert(
          "Card Details",
          `Card: •••• •••• •••• ${selected?.last4}\nExpires: ${selected?.expiry}\nType: ${selected?.type.toUpperCase()}`
        ),
    },
    {
      icon: selected?.frozen ? "unlock" as const : "lock" as const,
      label: selected?.frozen ? "Unfreeze" : "Freeze",
      color: selected?.frozen ? C.success : C.error,
      onPress: handleFreeze,
    },
    {
      icon: "star" as const,
      label: "Set Default",
      color: selected?.isDefault ? C.warning : C.textSecondary,
      onPress: handleSetDefault,
    },
    {
      icon: "settings" as const,
      label: "Settings",
      color: C.textSecondary,
      onPress: () => Alert.alert("Card Settings", "Card settings coming soon!"),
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
        <View style={styles.header}>
          <Text style={styles.pageTitle}>My Cards</Text>
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() =>
              Alert.alert("Add Card", "Add a new card feature coming soon!")
            }
          >
            <LinearGradient
              colors={["#00D4FF", "#0070FF"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.addBtnGrad}
            >
              <Feather name="plus" size={18} color="#FFF" />
              <Text style={styles.addBtnText}>Add Card</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {selected && (
          <GradientCard card={selected} style={styles.mainCard} />
        )}

        <View style={styles.cardPicker}>
          {cards.map((card) => (
            <TouchableOpacity
              key={card.id}
              onPress={() => {
                setSelectedCard(card.id);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
              style={[
                styles.cardThumb,
                card.id === selectedCard && styles.cardThumbActive,
              ]}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={card.color as [string, string]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.cardThumbGrad}
              >
                <Text style={styles.cardThumbLabel}>•••{card.last4}</Text>
              </LinearGradient>
              {card.isDefault && (
                <View style={styles.defaultBadge}>
                  <Feather name="star" size={8} color="#FFF" />
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>

        {selected && (
          <View style={styles.actionsGrid}>
            {cardActions.map((action) => (
              <TouchableOpacity
                key={action.label}
                style={styles.actionBtn}
                onPress={action.onPress}
                activeOpacity={0.8}
              >
                <View
                  style={[
                    styles.actionIcon,
                    { backgroundColor: action.color + "22" },
                  ]}
                >
                  <Feather name={action.icon} size={20} color={action.color} />
                </View>
                <Text style={styles.actionLabel}>{action.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {selected && (
          <View style={styles.cardInfoCard}>
            <Text style={styles.cardInfoTitle}>Card Information</Text>
            <View style={styles.infoRows}>
              {[
                { label: "Card Name", value: selected.name },
                { label: "Card Type", value: selected.type.toUpperCase() },
                { label: "Last 4 Digits", value: selected.last4 },
                { label: "Expiry Date", value: selected.expiry },
                {
                  label: "Status",
                  value: selected.frozen ? "Frozen" : "Active",
                },
                {
                  label: "Default Card",
                  value: selected.isDefault ? "Yes" : "No",
                },
              ].map((row) => (
                <View key={row.label} style={styles.infoRow}>
                  <Text style={styles.infoLabel}>{row.label}</Text>
                  <Text style={styles.infoValue}>{row.value}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {selected && (
          <TouchableOpacity
            style={styles.removeBtn}
            onPress={handleRemove}
            activeOpacity={0.8}
          >
            <Feather name="trash-2" size={16} color={C.error} />
            <Text style={styles.removeBtnText}>Remove Card</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.background },
  scroll: { flex: 1 },
  content: { paddingHorizontal: 20, gap: 20 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  pageTitle: {
    color: C.text,
    fontFamily: "Inter_700Bold",
    fontSize: 24,
    letterSpacing: -0.5,
  },
  addBtn: {
    borderRadius: 12,
    overflow: "hidden",
  },
  addBtnGrad: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  addBtnText: {
    color: "#FFF",
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
  },
  mainCard: {
    marginTop: 4,
  },
  cardPicker: {
    flexDirection: "row",
    gap: 10,
    flexWrap: "wrap",
    marginTop: -4,
  },
  cardThumb: {
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "transparent",
    overflow: "visible",
  },
  cardThumbActive: {
    borderColor: C.primary,
  },
  cardThumbGrad: {
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  cardThumbLabel: {
    color: "rgba(255,255,255,0.85)",
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    letterSpacing: 1,
  },
  defaultBadge: {
    position: "absolute",
    top: -4,
    right: -4,
    backgroundColor: C.warning,
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: C.background,
  },
  actionsGrid: {
    flexDirection: "row",
    gap: 12,
    marginTop: -4,
  },
  actionBtn: {
    flex: 1,
    backgroundColor: C.card,
    borderRadius: 16,
    padding: 14,
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: C.cardBorder,
  },
  actionIcon: {
    width: 44,
    height: 44,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  actionLabel: {
    color: C.textSecondary,
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    textAlign: "center",
  },
  cardInfoCard: {
    backgroundColor: C.card,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: C.cardBorder,
    gap: 16,
  },
  cardInfoTitle: {
    color: C.text,
    fontFamily: "Inter_700Bold",
    fontSize: 16,
  },
  infoRows: {
    gap: 12,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  infoLabel: {
    color: C.textSecondary,
    fontFamily: "Inter_400Regular",
    fontSize: 14,
  },
  infoValue: {
    color: C.text,
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
  },
  removeBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.errorTransparent,
    backgroundColor: C.errorTransparent,
  },
  removeBtnText: {
    color: C.error,
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
  },
});
