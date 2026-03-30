import { Router, type IRouter } from "express";

const router: IRouter = Router();

router.post("/chat", async (req, res) => {
  const { message, context, history = [] } = req.body as {
    message: string;
    context: string;
    history: { role: string; content: string }[];
  };

  if (!message) {
    res.status(400).json({ error: "message is required" });
    return;
  }

  const baseUrl = process.env["AI_INTEGRATIONS_OPENAI_BASE_URL"];
  const apiKey = process.env["AI_INTEGRATIONS_OPENAI_API_KEY"];

  if (!baseUrl || !apiKey) {
    const fallback = getFallback(message, context);
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    const words = fallback.split(" ");
    let i = 0;
    const interval = setInterval(() => {
      if (i < words.length) {
        const chunk = (i === 0 ? "" : " ") + words[i];
        res.write(`data: ${JSON.stringify({ content: chunk })}\n\n`);
        i++;
      } else {
        clearInterval(interval);
        res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
        res.end();
      }
    }, 30);
    return;
  }

  const systemPrompt = `You are NEXUS AI, a smart and friendly financial assistant built into the NEXUS Digital Wallet app. You help users understand their finances, spending patterns, and offer personalized advice.

User's financial context: ${context}

Be concise (2-4 sentences), helpful, and use specific numbers from their data. Don't use markdown formatting. Be conversational and encouraging.`;

  const messages = [
    { role: "system", content: systemPrompt },
    ...history.slice(-6),
    { role: "user", content: message },
  ];

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  try {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-5-mini",
        messages,
        stream: true,
        max_completion_tokens: 300,
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI error: ${response.status}`);
    }

    const reader = response.body?.getReader();
    if (!reader) throw new Error("No reader");

    const decoder = new TextDecoder();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const chunk = decoder.decode(value);
      const lines = chunk.split("\n");
      for (const line of lines) {
        if (line.startsWith("data: ")) {
          const data = line.slice(6).trim();
          if (data === "[DONE]") continue;
          try {
            const parsed = JSON.parse(data);
            const content = parsed.choices?.[0]?.delta?.content;
            if (content) {
              res.write(`data: ${JSON.stringify({ content })}\n\n`);
            }
          } catch {
            // ignore
          }
        }
      }
    }

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err) {
    const fallback = getFallback(message, context);
    res.write(`data: ${JSON.stringify({ content: fallback })}\n\n`);
    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  }
});

function getFallback(question: string, context: string): string {
  const q = question.toLowerCase();

  const spendingMatch = context.match(/Monthly spending: \$([\d.]+)/);
  const incomeMatch = context.match(/Monthly income: \$([\d.]+)/);
  const spending = spendingMatch ? parseFloat(spendingMatch[1]) : 750;
  const income = incomeMatch ? parseFloat(incomeMatch[1]) : 5750;

  if (q.includes("spend")) {
    return `Your total spending this month is $${spending.toFixed(2)}. To improve your savings rate, try setting spending limits by category.`;
  }
  if (q.includes("save") || q.includes("saving")) {
    const savings = income - spending;
    return `You've saved $${savings.toFixed(2)} this month, which is a ${((savings / income) * 100).toFixed(1)}% savings rate. Financial experts recommend saving at least 20% of your income.`;
  }
  if (q.includes("budget")) {
    return `Using the 50/30/20 rule on your income: $${(income * 0.5).toFixed(0)} for needs, $${(income * 0.3).toFixed(0)} for wants, $${(income * 0.2).toFixed(0)} for savings.`;
  }
  return `Based on your data, you've spent $${spending.toFixed(2)} this month against $${income.toFixed(2)} in income. Your financial health looks good! Would you like specific tips on any category?`;
}

export default router;
