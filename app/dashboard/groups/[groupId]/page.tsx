"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { ArrowLeft, Plus, Users } from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";
import { useState } from "react";

export default function GroupPage({
  params,
}: {
  params: { groupId: string };
}) {
  const groupId = params.groupId as Id<"groups">;
  const group = useQuery(api.groups.getGroup, { groupId });
  const expenses = useQuery(api.expenses.getExpenses, { groupId });
  const balances = useQuery(api.expenses.getBalances, { groupId });
  const addMember = useMutation(api.groups.addGroupMember);

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await addMember({ groupId, userEmail: email });
      setEmail("");
      alert("Member added successfully!");
    } catch (error) {
      console.error("Error adding member:", error);
      alert("Failed to add member. Make sure they have an account.");
    } finally {
      setLoading(false);
    }
  };

  if (!group) return <div>Loading...</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <Link
            href="/dashboard"
            className="flex items-center text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Link>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">{group.name}</h1>
          <p className="text-gray-600">{group.description}</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Users className="mr-2 h-5 w-5" />
                Members
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {group.members?.map((member) => (
                  <div key={member._id} className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold">
                      {member.name[0]}
                    </div>
                    <span>{member.name}</span>
                  </div>
                ))}
              </div>

              <form onSubmit={handleAddMember} className="mt-4 space-y-2">
                <Input
                  type="email"
                  placeholder="Add member by email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                />
                <Button type="submit" className="w-full" disabled={loading}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Member
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="md:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Group Expenses</CardTitle>
              <Link href="/dashboard/expenses/new">
                <Button size="sm">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Expense
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              {expenses && expenses.length > 0 ? (
                <div className="space-y-4">
                  {expenses.map((expense) => (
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
                        <p className="text-xs text-gray-500">{expense.category}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">
                  No expenses yet. Add your first expense!
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Group Balances</CardTitle>
          </CardHeader>
          <CardContent>
            {balances?.summary && balances.summary.length > 0 ? (
              <div className="space-y-4">
                {balances.summary.map((balance, idx) => (
                  <div
                    key={idx}
                    className="flex justify-between items-center p-4 bg-gray-50 rounded-lg"
                  >
                    <div>
                      <p className="font-medium">
                        {balance.from?.name} owes {balance.to?.name}
                      </p>
                    </div>
                    <p className="font-bold text-blue-600">
                      ${balance.amount.toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">
                No outstanding balances!
              </p>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
