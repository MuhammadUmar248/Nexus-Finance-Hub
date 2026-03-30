import { LinearGradient } from "expo-linear-gradient";
import { fetch } from "expo/fetch";
import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { useWallet } from "@/context/WalletContext";
import { useAuth } from "@/context/AuthContext";

const C = Colors.dark;

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

const QUICK_PROMPTS = [
  "How much did I spend this month?",
  "What's my largest expense category?",
  "How can I save more money?",
  "Analyze my spending patterns",
];

export default function AIScreen() {
  const { user } = useAuth();
  const { transactions, monthlySpending, monthlyIncome, spendingCategories } = useWallet();
  const insets = useSafeAreaInsets();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content: `Hi ${user?.name?.split(" ")[0] ?? "there"}! I'm your NEXUS AI financial assistant. I can help you analyze your spending, plan budgets, and give personalized financial advice. What would you like to know?`,
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  const buildContext = () => {
    const topCategories = spendingCategories
      .slice(0, 3)
      .map((c) => `${c.name}: $${c.amount.toFixed(2)}`)
      .join(", ");
    return `User: ${user?.name}. Balance: $${user?.balance?.toFixed(2) ?? "N/A"}. Monthly spending: $${monthlySpending.toFixed(2)}. Monthly income: $${monthlyIncome.toFixed(2)}. Top categories: ${topCategories}. Recent transactions: ${transactions.slice(0, 5).map((t) => `${t.title} ($${Math.abs(t.amount).toFixed(2)})`).join(", ")}.`;
  };

  const sendMessage = async (text: string) => {
    const msgText = text.trim();
    if (!msgText || isLoading) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content: msgText,
      timestamp: new Date(),
    };

    const assistantId = (Date.now() + 1).toString();
    const assistantMsg: Message = {
      id: assistantId,
      role: "assistant",
      content: "",
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg, assistantMsg]);
    setInput("");
    setIsLoading(true);

    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);

    try {
      const domain = process.env.EXPO_PUBLIC_DOMAIN;
      const base = domain ? `https://${domain}` : "";
      const response = await fetch(`${base}/api/ai/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: msgText,
          context: buildContext(),
          history: messages.slice(-6).map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      if (!response.ok) throw new Error("Server error");

      const reader = response.body?.getReader();
      if (!reader) throw new Error("No stream");

      const decoder = new TextDecoder();
      let full = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value);
        const lines = chunk.split("\n");
        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.content) {
                full += data.content;
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantId ? { ...m, content: full } : m
                  )
                );
                flatListRef.current?.scrollToEnd({ animated: false });
              }
            } catch {
              // ignore parse errors
            }
          }
        }
      }

      if (!full) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? {
                  ...m,
                  content: getFallbackResponse(msgText, monthlySpending, monthlyIncome, spendingCategories),
                }
              : m
          )
        );
      }
    } catch {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                content: getFallbackResponse(msgText, monthlySpending, monthlyIncome, spendingCategories),
              }
            : m
        )
      );
    } finally {
      setIsLoading(false);
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  };

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={["#080C14", "#0D1421", "#080C14"]}
        style={StyleSheet.absoluteFill}
      />
      <KeyboardAvoidingView
        behavior="padding"
        style={styles.kav}
        keyboardVerticalOffset={0}
      >
        <View
          style={[
            styles.headerArea,
            {
              paddingTop: insets.top + (Platform.OS === "web" ? 67 : 16),
            },
          ]}
        >
          <View style={styles.aiLogoWrap}>
            <LinearGradient
              colors={["#7B2FFF", "#0070FF"]}
              style={styles.aiLogo}
            >
              <Feather name="cpu" size={20} color="#FFF" />
            </LinearGradient>
          </View>
          <View>
            <Text style={styles.aiTitle}>NEXUS AI</Text>
            <Text style={styles.aiSub}>Financial Assistant</Text>
          </View>
          <View style={styles.onlineDot} />
        </View>

        <FlatList
          ref={flatListRef}
          data={messages}
          inverted={false}
          keyExtractor={(m) => m.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.messagesContent}
          renderItem={({ item }) => (
            <View
              style={[
                styles.bubble,
                item.role === "user" ? styles.userBubble : styles.assistantBubble,
              ]}
            >
              {item.role === "assistant" && (
                <View style={styles.assistantAvatar}>
                  <Feather name="cpu" size={12} color="#FFF" />
                </View>
              )}
              <View
                style={[
                  styles.bubbleContent,
                  item.role === "user"
                    ? styles.userBubbleContent
                    : styles.assistantBubbleContent,
                ]}
              >
                {item.content ? (
                  <Text
                    style={[
                      styles.bubbleText,
                      item.role === "user"
                        ? styles.userText
                        : styles.assistantText,
                    ]}
                  >
                    {item.content}
                  </Text>
                ) : (
                  <View style={styles.typingDots}>
                    <View style={[styles.dot, { opacity: 1 }]} />
                    <View style={[styles.dot, { opacity: 0.6 }]} />
                    <View style={[styles.dot, { opacity: 0.3 }]} />
                  </View>
                )}
                <Text style={styles.bubbleTime}>
                  {formatTime(item.timestamp)}
                </Text>
              </View>
            </View>
          )}
          ListFooterComponent={
            messages.length <= 1 ? (
              <View style={styles.quickPrompts}>
                {QUICK_PROMPTS.map((p) => (
                  <TouchableOpacity
                    key={p}
                    style={styles.quickChip}
                    onPress={() => sendMessage(p)}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.quickChipText}>{p}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            ) : null
          }
        />

        <View
          style={[
            styles.inputArea,
            { paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 0) + 8 },
          ]}
        >
          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              value={input}
              onChangeText={setInput}
              placeholder="Ask about your finances..."
              placeholderTextColor={C.textMuted}
              multiline
              maxLength={500}
              returnKeyType="send"
              onSubmitEditing={() => sendMessage(input)}
            />
            <TouchableOpacity
              onPress={() => sendMessage(input)}
              disabled={!input.trim() || isLoading}
              style={[
                styles.sendBtn,
                (!input.trim() || isLoading) && styles.sendBtnDisabled,
              ]}
              activeOpacity={0.85}
            >
              {isLoading ? (
                <ActivityIndicator size="small" color="#FFF" />
              ) : (
                <LinearGradient
                  colors={["#7B2FFF", "#0070FF"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.sendBtnGrad}
                >
                  <Feather name="send" size={16} color="#FFF" />
                </LinearGradient>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function getFallbackResponse(
  question: string,
  spending: number,
  income: number,
  categories: { name: string; amount: number; percentage: number }[]
): string {
  const q = question.toLowerCase();
  const topCat = categories[0];

  if (q.includes("spend") || q.includes("spending")) {
    return `Your total spending this month is $${spending.toFixed(2)}. Your biggest expense category is ${topCat?.name ?? "Shopping"} at $${topCat?.amount.toFixed(2) ?? "0"} (${topCat?.percentage ?? 0}% of total spending).`;
  }
  if (q.includes("save") || q.includes("saving")) {
    const savings = income - spending;
    if (savings > 0) {
      return `Great news! You've saved $${savings.toFixed(2)} this month. To boost your savings further, consider reducing your ${topCat?.name ?? "top"} expenses by 10-15%. This could add up to $${((topCat?.amount ?? 0) * 0.12).toFixed(2)} extra per month.`;
    }
    return `You've spent more than you earned this month. Focus on cutting discretionary spending in ${topCat?.name ?? "entertainment"} first. Set a budget and track your progress daily.`;
  }
  if (q.includes("income") || q.includes("earn")) {
    return `Your total income this month is $${income.toFixed(2)}. With expenses of $${spending.toFixed(2)}, your net position is ${income > spending ? "+" : ""}$${(income - spending).toFixed(2)}.`;
  }
  if (q.includes("budget")) {
    return `Based on your spending patterns, I recommend the 50/30/20 rule: 50% needs ($${(income * 0.5).toFixed(2)}), 30% wants ($${(income * 0.3).toFixed(2)}), 20% savings ($${(income * 0.2).toFixed(2)}).`;
  }
  return `Based on your financial data, your spending is $${spending.toFixed(2)} this month against $${income.toFixed(2)} in income. Your savings rate is ${income > 0 ? (((income - spending) / income) * 100).toFixed(1) : "0"}%. Would you like specific advice on improving your financial health?`;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.background },
  kav: { flex: 1 },
  headerArea: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 16,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: C.divider,
  },
  aiLogoWrap: {
    borderRadius: 14,
    overflow: "hidden",
  },
  aiLogo: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  aiTitle: {
    color: C.text,
    fontFamily: "Inter_700Bold",
    fontSize: 16,
    letterSpacing: 0.5,
  },
  aiSub: {
    color: C.textSecondary,
    fontFamily: "Inter_400Regular",
    fontSize: 12,
  },
  onlineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: C.success,
    marginLeft: "auto",
  },
  messagesContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
    gap: 12,
  },
  bubble: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
  },
  userBubble: {
    justifyContent: "flex-end",
  },
  assistantBubble: {
    justifyContent: "flex-start",
  },
  assistantAvatar: {
    width: 28,
    height: 28,
    borderRadius: 9,
    backgroundColor: "#4B0FBF",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  bubbleContent: {
    maxWidth: "75%",
    borderRadius: 18,
    padding: 12,
    gap: 4,
  },
  userBubbleContent: {
    backgroundColor: "#0070FF",
    borderBottomRightRadius: 4,
  },
  assistantBubbleContent: {
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.cardBorder,
    borderBottomLeftRadius: 4,
  },
  bubbleText: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    lineHeight: 20,
  },
  userText: {
    color: "#FFF",
  },
  assistantText: {
    color: C.text,
  },
  bubbleTime: {
    color: "rgba(255,255,255,0.5)",
    fontFamily: "Inter_400Regular",
    fontSize: 10,
    alignSelf: "flex-end",
  },
  typingDots: {
    flexDirection: "row",
    gap: 4,
    paddingVertical: 4,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: C.textSecondary,
  },
  quickPrompts: {
    marginTop: 8,
    gap: 8,
  },
  quickChip: {
    backgroundColor: C.card,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: C.cardBorder,
  },
  quickChipText: {
    color: C.textSecondary,
    fontFamily: "Inter_400Regular",
    fontSize: 13,
  },
  inputArea: {
    paddingHorizontal: 16,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: C.divider,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 10,
  },
  input: {
    flex: 1,
    backgroundColor: C.card,
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: C.text,
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    maxHeight: 100,
    borderWidth: 1,
    borderColor: C.cardBorder,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    overflow: "hidden",
  },
  sendBtnDisabled: {
    opacity: 0.5,
  },
  sendBtnGrad: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
});
