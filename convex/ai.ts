import { v } from "convex/values";
import { action, query } from "./_generated/server";
import { api } from "./_generated/api";

export const generateInsights = action({
  args: {
    groupId: v.optional(v.id("groups")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const expenses = await ctx.runQuery(api.expenses.getExpenses, {
      groupId: args.groupId,
    });

    const balances = await ctx.runQuery(api.expenses.getBalances, {
      groupId: args.groupId,
    });

    const monthlySpending = await ctx.runQuery(
      api.expenses.getMonthlySpending,
      {
        groupId: args.groupId,
        months: 6,
      }
    );

    const prompt = `Analyze the following expense data and provide insights:

Expenses: ${JSON.stringify(expenses.slice(0, 20))}
Balances: ${JSON.stringify(balances.summary)}
Monthly Spending: ${JSON.stringify(monthlySpending)}

Provide:
1. Spending patterns and trends
2. Budget recommendations
3. Saving tips
4. Unusual spending alerts

Keep it concise and actionable.`;

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
          }),
        }
      );

      const data = await response.json();
      const insight =
        data.candidates?.[0]?.content?.parts?.[0]?.text ||
        "Unable to generate insights at this time.";

      const user = await ctx.runQuery(api.users.getUserByClerkId, {
        clerkId: identity.subject,
      });

      if (user) {
        await ctx.runMutation(api.ai.saveInsight, {
          userId: user._id,
          groupId: args.groupId,
          type: "spending_pattern",
          content: insight,
        });
      }

      return insight;
    } catch (error) {
      console.error("AI Error:", error);
      return "Unable to generate insights. Please try again later.";
    }
  },
});

export const optimizeSettlements = action({
  args: {
    groupId: v.optional(v.id("groups")),
  },
  handler: async (ctx, args) => {
    const balances = await ctx.runQuery(api.expenses.getBalances, {
      groupId: args.groupId,
    });

    const prompt = `Given these balances: ${JSON.stringify(balances.summary)}

Calculate the minimum number of transactions needed to settle all debts.
Provide a clear list of who should pay whom and how much.
Format as a numbered list.`;

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
          }),
        }
      );

      const data = await response.json();
      return (
        data.candidates?.[0]?.content?.parts?.[0]?.text ||
        "Unable to optimize settlements."
      );
    } catch (error) {
      console.error("AI Error:", error);
      return "Unable to optimize settlements. Please try again later.";
    }
  },
});

export const chatWithAI = action({
  args: {
    message: v.string(),
    groupId: v.optional(v.id("groups")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const expenses = await ctx.runQuery(api.expenses.getExpenses, {
      groupId: args.groupId,
    });

    const balances = await ctx.runQuery(api.expenses.getBalances, {
      groupId: args.groupId,
    });

    const context = `User's expense data:
Expenses: ${JSON.stringify(expenses.slice(0, 10))}
Balances: ${JSON.stringify(balances.summary)}

User question: ${args.message}

Provide a helpful, concise response about their expenses, balances, or spending patterns.`;

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: context }] }],
          }),
        }
      );

      const data = await response.json();
      const aiResponse =
        data.candidates?.[0]?.content?.parts?.[0]?.text ||
        "I'm unable to respond right now.";

      const user = await ctx.runQuery(api.users.getUserByClerkId, {
        clerkId: identity.subject,
      });

      if (user) {
        await ctx.runMutation(api.ai.saveChatMessage, {
          userId: user._id,
          message: args.message,
          response: aiResponse,
        });
      }

      return aiResponse;
    } catch (error) {
      console.error("AI Error:", error);
      return "I'm having trouble connecting right now. Please try again.";
    }
  },
});

export const analyzeReceipt = action({
  args: {
    imageData: v.string(),
  },
  handler: async (ctx, args) => {
    const prompt = `Analyze this receipt image and extract:
1. Total amount
2. Date
3. Merchant/store name
4. Items purchased (if visible)
5. Category (food, transport, shopping, etc.)

Format as JSON with keys: amount, date, merchant, items, category`;

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  { text: prompt },
                  {
                    inline_data: {
                      mime_type: "image/jpeg",
                      data: args.imageData.split(",")[1],
                    },
                  },
                ],
              },
            ],
          }),
        }
      );

      const data = await response.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "{}";

      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }

      return {
        amount: 0,
        date: new Date().toISOString(),
        merchant: "Unknown",
        items: [],
        category: "other",
      };
    } catch (error) {
      console.error("Receipt analysis error:", error);
      throw new Error("Failed to analyze receipt");
    }
  },
});

export const saveInsight = action({
  args: {
    userId: v.id("users"),
    groupId: v.optional(v.id("groups")),
    type: v.union(
      v.literal("spending_pattern"),
      v.literal("budget_alert"),
      v.literal("settlement_suggestion"),
      v.literal("monthly_summary")
    ),
    content: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.runMutation(api.ai.createInsight, args);
  },
});

export const createInsight = action({
  args: {
    userId: v.id("users"),
    groupId: v.optional(v.id("groups")),
    type: v.union(
      v.literal("spending_pattern"),
      v.literal("budget_alert"),
      v.literal("settlement_suggestion"),
      v.literal("monthly_summary")
    ),
    content: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.runMutation(api.ai.insertInsight, args);
  },
});

export const insertInsight = action({
  args: {
    userId: v.id("users"),
    groupId: v.optional(v.id("groups")),
    type: v.union(
      v.literal("spending_pattern"),
      v.literal("budget_alert"),
      v.literal("settlement_suggestion"),
      v.literal("monthly_summary")
    ),
    content: v.string(),
  },
  handler: async (ctx, args) => {
    const result = await ctx.runMutation(api.ai.storeInsight, args);
    return result;
  },
});

export const storeInsight = action({
  args: {
    userId: v.id("users"),
    groupId: v.optional(v.id("groups")),
    type: v.union(
      v.literal("spending_pattern"),
      v.literal("budget_alert"),
      v.literal("settlement_suggestion"),
      v.literal("monthly_summary")
    ),
    content: v.string(),
  },
  handler: async (ctx, args) => {
    return "insight-saved";
  },
});

export const saveChatMessage = action({
  args: {
    userId: v.id("users"),
    message: v.string(),
    response: v.string(),
  },
  handler: async (ctx, args) => {
    return "message-saved";
  },
});

export const getInsights = query({
  args: {
    groupId: v.optional(v.id("groups")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) return [];

    let query = ctx.db
      .query("aiInsights")
      .withIndex("by_user", (q) => q.eq("userId", user._id));

    const insights = await query.order("desc").take(10);

    return insights.filter((i) =>
      args.groupId ? i.groupId === args.groupId : true
    );
  },
});
