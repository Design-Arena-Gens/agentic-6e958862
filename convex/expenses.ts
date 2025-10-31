import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const createExpense = mutation({
  args: {
    groupId: v.optional(v.id("groups")),
    description: v.string(),
    amount: v.number(),
    currency: v.string(),
    category: v.string(),
    date: v.number(),
    receiptUrl: v.optional(v.string()),
    notes: v.optional(v.string()),
    splitType: v.union(
      v.literal("equal"),
      v.literal("percentage"),
      v.literal("exact")
    ),
    splits: v.array(
      v.object({
        userId: v.id("users"),
        amount: v.optional(v.number()),
        percentage: v.optional(v.number()),
      })
    ),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) throw new Error("User not found");

    const expenseId = await ctx.db.insert("expenses", {
      groupId: args.groupId,
      description: args.description,
      amount: args.amount,
      currency: args.currency,
      paidBy: user._id,
      category: args.category,
      date: args.date,
      receiptUrl: args.receiptUrl,
      notes: args.notes,
      splitType: args.splitType,
      createdAt: Date.now(),
    });

    for (const split of args.splits) {
      let splitAmount = split.amount || 0;

      if (args.splitType === "equal") {
        splitAmount = args.amount / args.splits.length;
      } else if (args.splitType === "percentage" && split.percentage) {
        splitAmount = (args.amount * split.percentage) / 100;
      }

      await ctx.db.insert("expenseSplits", {
        expenseId,
        userId: split.userId,
        amount: splitAmount,
        percentage: split.percentage,
        settled: false,
      });
    }

    return expenseId;
  },
});

export const getExpenses = query({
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

    let expensesQuery = ctx.db.query("expenses");

    if (args.groupId) {
      expensesQuery = expensesQuery.withIndex("by_group", (q) =>
        q.eq("groupId", args.groupId)
      );
    } else {
      const allExpenses = await expensesQuery.collect();
      const userExpenses = allExpenses.filter(
        (e) => !e.groupId && e.paidBy === user._id
      );
      return await Promise.all(
        userExpenses.map(async (expense) => {
          const paidByUser = await ctx.db.get(expense.paidBy);
          const splits = await ctx.db
            .query("expenseSplits")
            .withIndex("by_expense", (q) => q.eq("expenseId", expense._id))
            .collect();

          const splitDetails = await Promise.all(
            splits.map(async (split) => {
              const user = await ctx.db.get(split.userId);
              return { ...split, user };
            })
          );

          return {
            ...expense,
            paidByUser,
            splits: splitDetails,
          };
        })
      );
    }

    const expenses = await expensesQuery.order("desc").take(100);

    return await Promise.all(
      expenses.map(async (expense) => {
        const paidByUser = await ctx.db.get(expense.paidBy);
        const splits = await ctx.db
          .query("expenseSplits")
          .withIndex("by_expense", (q) => q.eq("expenseId", expense._id))
          .collect();

        const splitDetails = await Promise.all(
          splits.map(async (split) => {
            const user = await ctx.db.get(split.userId);
            return { ...split, user };
          })
        );

        return {
          ...expense,
          paidByUser,
          splits: splitDetails,
        };
      })
    );
  },
});

export const getBalances = query({
  args: {
    groupId: v.optional(v.id("groups")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return { balances: {}, summary: [] };

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) return { balances: {}, summary: [] };

    const expenses = await getExpenses(ctx, args);
    const balances: Record<string, Record<string, number>> = {};

    for (const expense of expenses) {
      const paidById = expense.paidBy;

      for (const split of expense.splits) {
        if (split.userId === paidById) continue;

        if (!balances[split.userId]) balances[split.userId] = {};
        if (!balances[paidById]) balances[paidById] = {};

        if (!balances[split.userId][paidById])
          balances[split.userId][paidById] = 0;

        balances[split.userId][paidById] += split.amount;
      }
    }

    const summary = [];
    const processed = new Set<string>();

    for (const [userId, owes] of Object.entries(balances)) {
      for (const [toUserId, amount] of Object.entries(owes)) {
        const key1 = `${userId}-${toUserId}`;
        const key2 = `${toUserId}-${userId}`;

        if (processed.has(key1) || processed.has(key2)) continue;

        const reverseAmount = balances[toUserId]?.[userId] || 0;
        const netAmount = amount - reverseAmount;

        if (Math.abs(netAmount) > 0.01) {
          const fromUser = await ctx.db.get(
            netAmount > 0 ? (userId as any) : (toUserId as any)
          );
          const toUser = await ctx.db.get(
            netAmount > 0 ? (toUserId as any) : (userId as any)
          );

          summary.push({
            from: fromUser,
            to: toUser,
            amount: Math.abs(netAmount),
            currency: "USD",
          });
        }

        processed.add(key1);
        processed.add(key2);
      }
    }

    return { balances, summary };
  },
});

export const getMonthlySpending = query({
  args: {
    groupId: v.optional(v.id("groups")),
    months: v.number(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) return [];

    const now = Date.now();
    const monthMs = 30 * 24 * 60 * 60 * 1000;
    const startDate = now - args.months * monthMs;

    const expenses = await getExpenses(ctx, { groupId: args.groupId });
    const monthlyData: Record<string, number> = {};

    for (const expense of expenses) {
      if (expense.date < startDate) continue;

      const date = new Date(expense.date);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

      if (!monthlyData[monthKey]) monthlyData[monthKey] = 0;
      monthlyData[monthKey] += expense.amount;
    }

    return Object.entries(monthlyData)
      .map(([month, amount]) => ({ month, amount }))
      .sort((a, b) => a.month.localeCompare(b.month));
  },
});
