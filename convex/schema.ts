import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    clerkId: v.string(),
    email: v.string(),
    name: v.string(),
    imageUrl: v.optional(v.string()),
  }).index("by_clerk_id", ["clerkId"]),

  groups: defineTable({
    name: v.string(),
    description: v.optional(v.string()),
    createdBy: v.id("users"),
    imageUrl: v.optional(v.string()),
    currency: v.string(),
    createdAt: v.number(),
  }),

  groupMembers: defineTable({
    groupId: v.id("groups"),
    userId: v.id("users"),
    joinedAt: v.number(),
  })
    .index("by_group", ["groupId"])
    .index("by_user", ["userId"])
    .index("by_group_and_user", ["groupId", "userId"]),

  expenses: defineTable({
    groupId: v.optional(v.id("groups")),
    description: v.string(),
    amount: v.number(),
    currency: v.string(),
    paidBy: v.id("users"),
    category: v.string(),
    date: v.number(),
    receiptUrl: v.optional(v.string()),
    notes: v.optional(v.string()),
    splitType: v.union(
      v.literal("equal"),
      v.literal("percentage"),
      v.literal("exact")
    ),
    createdAt: v.number(),
  })
    .index("by_group", ["groupId"])
    .index("by_paidBy", ["paidBy"])
    .index("by_date", ["date"]),

  expenseSplits: defineTable({
    expenseId: v.id("expenses"),
    userId: v.id("users"),
    amount: v.number(),
    percentage: v.optional(v.number()),
    settled: v.boolean(),
  })
    .index("by_expense", ["expenseId"])
    .index("by_user", ["userId"])
    .index("by_expense_and_user", ["expenseId", "userId"]),

  settlements: defineTable({
    groupId: v.optional(v.id("groups")),
    fromUserId: v.id("users"),
    toUserId: v.id("users"),
    amount: v.number(),
    currency: v.string(),
    settledAt: v.number(),
    notes: v.optional(v.string()),
  })
    .index("by_group", ["groupId"])
    .index("by_from_user", ["fromUserId"])
    .index("by_to_user", ["toUserId"]),

  budgets: defineTable({
    userId: v.id("users"),
    groupId: v.optional(v.id("groups")),
    category: v.string(),
    amount: v.number(),
    period: v.union(v.literal("monthly"), v.literal("weekly")),
    startDate: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_group", ["groupId"]),

  aiInsights: defineTable({
    userId: v.id("users"),
    groupId: v.optional(v.id("groups")),
    type: v.union(
      v.literal("spending_pattern"),
      v.literal("budget_alert"),
      v.literal("settlement_suggestion"),
      v.literal("monthly_summary")
    ),
    content: v.string(),
    metadata: v.optional(v.any()),
    createdAt: v.number(),
    read: v.boolean(),
  })
    .index("by_user", ["userId"])
    .index("by_group", ["groupId"])
    .index("by_type", ["type"]),

  chatMessages: defineTable({
    userId: v.id("users"),
    message: v.string(),
    response: v.string(),
    createdAt: v.number(),
  }).index("by_user", ["userId"]),
});
