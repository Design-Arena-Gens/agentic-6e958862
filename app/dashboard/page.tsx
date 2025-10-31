"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useUser } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Users,
  Receipt,
  TrendingUp,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  Bot,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Id } from "@/convex/_generated/dataModel";
import Link from "next/link";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function DashboardPage() {
  const { user } = useUser();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const createUser = useMutation(api.users.createUser);
  const currentUser = useQuery(api.users.getCurrentUser);
  const groups = useQuery(api.groups.getUserGroups);
  const expenses = useQuery(api.expenses.getExpenses, {});
  const balances = useQuery(api.expenses.getBalances, {});
  const monthlySpending = useQuery(api.expenses.getMonthlySpending, {
    months: 6,
  });

  useEffect(() => {
    if (user && !currentUser) {
      createUser({
        clerkId: user.id,
        email: user.emailAddresses[0].emailAddress,
        name: user.fullName || user.username || "User",
        imageUrl: user.imageUrl,
      });
    }
  }, [user, currentUser, createUser]);

  if (!mounted) return null;

  const totalOwed =
    balances?.summary
      ?.filter((b) => b.from?._id === currentUser?._id)
      .reduce((sum, b) => sum + b.amount, 0) || 0;

  const totalOwedToYou =
    balances?.summary
      ?.filter((b) => b.to?._id === currentUser?._id)
      .reduce((sum, b) => sum + b.amount, 0) || 0;

  const netBalance = totalOwedToYou - totalOwed;

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <Receipt className="h-6 w-6 text-blue-600" />
            <span className="text-xl font-bold">Splitwise AI</span>
          </div>
          <div className="flex gap-4 items-center">
            <Link href="/dashboard/groups/new">
              <Button>
                <Plus className="mr-2 h-4 w-4" /> New Group
              </Button>
            </Link>
            <Link href="/dashboard/expenses/new">
              <Button variant="outline">
                <Plus className="mr-2 h-4 w-4" /> Add Expense
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">
            Welcome back, {user?.firstName || "User"}!
          </h1>
          <p className="text-gray-600">
            Here's your expense overview and insights.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">
                Total Balance
              </CardTitle>
              <TrendingUp className="h-4 w-4 text-gray-500" />
            </CardHeader>
            <CardContent>
              <div
                className={`text-2xl font-bold ${netBalance >= 0 ? "text-green-600" : "text-red-600"}`}
              >
                ${Math.abs(netBalance).toFixed(2)}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {netBalance >= 0
                  ? "You are owed"
                  : "You owe"}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">You Owe</CardTitle>
              <ArrowUpRight className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                ${totalOwed.toFixed(2)}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {balances?.summary?.filter((b) => b.from?._id === currentUser?._id)
                  .length || 0}{" "}
                people
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Owed to You</CardTitle>
              <ArrowDownRight className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                ${totalOwedToYou.toFixed(2)}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {balances?.summary?.filter((b) => b.to?._id === currentUser?._id)
                  .length || 0}{" "}
                people
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Monthly Spending</CardTitle>
            </CardHeader>
            <CardContent>
              {monthlySpending && monthlySpending.length > 0 ? (
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={monthlySpending}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="amount" fill="#3b82f6" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-gray-500 text-center py-12">
                  No spending data yet
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Bot className="mr-2 h-5 w-5" /> AI Insights
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <p className="text-sm text-blue-900">
                    💡 Your spending is{" "}
                    {monthlySpending && monthlySpending.length >= 2
                      ? monthlySpending[monthlySpending.length - 1].amount >
                        monthlySpending[monthlySpending.length - 2].amount
                        ? "increasing"
                        : "decreasing"
                      : "being tracked"}
                    . Check your budget alerts!
                  </p>
                </div>
                <Link href="/dashboard/ai-chat">
                  <Button variant="outline" className="w-full">
                    Chat with AI Assistant
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="balances" className="space-y-4">
          <TabsList>
            <TabsTrigger value="balances">Balances</TabsTrigger>
            <TabsTrigger value="expenses">Recent Expenses</TabsTrigger>
            <TabsTrigger value="groups">Groups</TabsTrigger>
          </TabsList>

          <TabsContent value="balances">
            <Card>
              <CardHeader>
                <CardTitle>Your Balances</CardTitle>
              </CardHeader>
              <CardContent>
                {balances?.summary && balances.summary.length > 0 ? (
                  <div className="space-y-4">
                    {balances.summary.map((balance, idx) => (
                      <div
                        key={idx}
                        className="flex justify-between items-center p-4 bg-gray-50 rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center ${
                              balance.from?._id === currentUser?._id
                                ? "bg-red-100 text-red-600"
                                : "bg-green-100 text-green-600"
                            }`}
                          >
                            {balance.from?._id === currentUser?._id ? "↑" : "↓"}
                          </div>
                          <div>
                            <p className="font-medium">
                              {balance.from?.name} → {balance.to?.name}
                            </p>
                            <p className="text-sm text-gray-500">
                              {balance.from?._id === currentUser?._id
                                ? "You owe"
                                : "Owes you"}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p
                            className={`font-bold ${
                              balance.from?._id === currentUser?._id
                                ? "text-red-600"
                                : "text-green-600"
                            }`}
                          >
                            ${balance.amount.toFixed(2)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-8">
                    No balances to show. Add expenses to get started!
                  </p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="expenses">
            <Card>
              <CardHeader>
                <CardTitle>Recent Expenses</CardTitle>
              </CardHeader>
              <CardContent>
                {expenses && expenses.length > 0 ? (
                  <div className="space-y-4">
                    {expenses.slice(0, 10).map((expense) => (
                      <div
                        key={expense._id}
                        className="flex justify-between items-center p-4 bg-gray-50 rounded-lg"
                      >
                        <div>
                          <p className="font-medium">{expense.description}</p>
                          <p className="text-sm text-gray-500">
                            Paid by {expense.paidByUser?.name} •{" "}
                            {new Date(expense.date).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold">${expense.amount.toFixed(2)}</p>
                          <p className="text-xs text-gray-500">
                            {expense.category}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-8">
                    No expenses yet. Create your first expense!
                  </p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="groups">
            <Card>
              <CardHeader>
                <CardTitle>Your Groups</CardTitle>
              </CardHeader>
              <CardContent>
                {groups && groups.length > 0 ? (
                  <div className="grid md:grid-cols-2 gap-4">
                    {groups.map((group) => (
                      <Link
                        key={group._id}
                        href={`/dashboard/groups/${group._id}`}
                      >
                        <div className="p-4 bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg hover:shadow-md transition-shadow cursor-pointer">
                          <div className="flex items-center gap-3 mb-2">
                            <Users className="h-5 w-5 text-blue-600" />
                            <h3 className="font-bold">{group.name}</h3>
                          </div>
                          <p className="text-sm text-gray-600 mb-2">
                            {group.description || "No description"}
                          </p>
                          <p className="text-xs text-gray-500">
                            {group.memberCount} members
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-gray-500 mb-4">
                      No groups yet. Create one to start splitting expenses!
                    </p>
                    <Link href="/dashboard/groups/new">
                      <Button>
                        <Plus className="mr-2 h-4 w-4" /> Create First Group
                      </Button>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
