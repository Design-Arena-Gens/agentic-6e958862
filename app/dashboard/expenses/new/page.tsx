"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Upload } from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";

export default function NewExpensePage() {
  const router = useRouter();
  const createExpense = useMutation(api.expenses.createExpense);
  const groups = useQuery(api.groups.getUserGroups);
  const currentUser = useQuery(api.users.getCurrentUser);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    groupId: "" as Id<"groups"> | undefined,
    description: "",
    amount: "",
    currency: "USD",
    category: "food",
    date: new Date().toISOString().split("T")[0],
    notes: "",
    splitType: "equal" as "equal" | "percentage" | "exact",
  });

  const [selectedGroup, setSelectedGroup] = useState<any>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const splits =
        selectedGroup && selectedGroup.members
          ? selectedGroup.members.map((member: any) => ({
              userId: member._id,
            }))
          : currentUser
            ? [{ userId: currentUser._id }]
            : [];

      await createExpense({
        groupId: formData.groupId,
        description: formData.description,
        amount: parseFloat(formData.amount),
        currency: formData.currency,
        category: formData.category,
        date: new Date(formData.date).getTime(),
        notes: formData.notes || undefined,
        splitType: formData.splitType,
        splits,
      });

      router.push("/dashboard");
    } catch (error) {
      console.error("Error creating expense:", error);
      alert("Failed to create expense");
    } finally {
      setLoading(false);
    }
  };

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

      <main className="container mx-auto px-4 py-8 max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle>Add New Expense</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <Label htmlFor="group">Group (Optional)</Label>
                <select
                  id="group"
                  value={formData.groupId || ""}
                  onChange={(e) => {
                    const groupId = e.target.value as Id<"groups"> | "";
                    setFormData({
                      ...formData,
                      groupId: groupId || undefined,
                    });
                    setSelectedGroup(
                      groups?.find((g) => g._id === groupId) || null
                    );
                  }}
                  className="w-full p-2 border rounded-md"
                >
                  <option value="">Personal Expense</option>
                  {groups?.map((group) => (
                    <option key={group._id} value={group._id}>
                      {group.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <Label htmlFor="description">Description *</Label>
                <Input
                  id="description"
                  placeholder="Dinner at restaurant, Groceries, etc."
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="amount">Amount *</Label>
                  <Input
                    id="amount"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={formData.amount}
                    onChange={(e) =>
                      setFormData({ ...formData, amount: e.target.value })
                    }
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="currency">Currency</Label>
                  <select
                    id="currency"
                    value={formData.currency}
                    onChange={(e) =>
                      setFormData({ ...formData, currency: e.target.value })
                    }
                    className="w-full p-2 border rounded-md"
                  >
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                    <option value="GBP">GBP</option>
                    <option value="INR">INR</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="category">Category</Label>
                  <select
                    id="category"
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value })
                    }
                    className="w-full p-2 border rounded-md"
                  >
                    <option value="food">Food & Dining</option>
                    <option value="transport">Transportation</option>
                    <option value="shopping">Shopping</option>
                    <option value="entertainment">Entertainment</option>
                    <option value="utilities">Utilities</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <Label htmlFor="date">Date</Label>
                  <Input
                    id="date"
                    type="date"
                    value={formData.date}
                    onChange={(e) =>
                      setFormData({ ...formData, date: e.target.value })
                    }
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="splitType">Split Type</Label>
                <select
                  id="splitType"
                  value={formData.splitType}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      splitType: e.target.value as any,
                    })
                  }
                  className="w-full p-2 border rounded-md"
                >
                  <option value="equal">Split Equally</option>
                  <option value="percentage">Split by Percentage</option>
                  <option value="exact">Exact Amounts</option>
                </select>
              </div>

              <div>
                <Label htmlFor="notes">Notes (Optional)</Label>
                <Textarea
                  id="notes"
                  placeholder="Additional details..."
                  value={formData.notes}
                  onChange={(e) =>
                    setFormData({ ...formData, notes: e.target.value })
                  }
                />
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Adding..." : "Add Expense"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
