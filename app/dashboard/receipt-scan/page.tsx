"use client";

import { useState } from "react";
import { useAction, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Upload, Camera } from "lucide-react";

export default function ReceiptScanPage() {
  const router = useRouter();
  const analyzeReceipt = useAction(api.ai.analyzeReceipt);
  const createExpense = useMutation(api.expenses.createExpense);
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [extractedData, setExtractedData] = useState<any>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = reader.result as string;
      setPreview(base64);
      setLoading(true);

      try {
        const data = await analyzeReceipt({ imageData: base64 });
        setExtractedData(data);
      } catch (error) {
        console.error("Receipt analysis error:", error);
        alert("Failed to analyze receipt. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    reader.readAsDataURL(file);
  };

  const handleCreateExpense = async () => {
    if (!extractedData) return;

    setLoading(true);
    try {
      await createExpense({
        description: extractedData.merchant || "Receipt Expense",
        amount: extractedData.amount || 0,
        currency: "USD",
        category: extractedData.category || "other",
        date: new Date(extractedData.date || Date.now()).getTime(),
        notes: extractedData.items?.join(", ") || undefined,
        splitType: "equal",
        splits: [],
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

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Camera className="mr-2 h-5 w-5" />
                Upload Receipt
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                  {preview ? (
                    <img
                      src={preview}
                      alt="Receipt preview"
                      className="max-w-full h-auto mx-auto rounded"
                    />
                  ) : (
                    <div className="space-y-4">
                      <Upload className="h-12 w-12 mx-auto text-gray-400" />
                      <p className="text-gray-600">
                        Upload a receipt image to extract data automatically
                      </p>
                    </div>
                  )}
                </div>

                <Label htmlFor="receipt-upload">
                  <div className="cursor-pointer">
                    <Input
                      id="receipt-upload"
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      disabled={loading}
                      className="cursor-pointer"
                    />
                  </div>
                </Label>

                {loading && (
                  <p className="text-center text-gray-600 animate-pulse">
                    Analyzing receipt with AI...
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Extracted Data</CardTitle>
            </CardHeader>
            <CardContent>
              {extractedData ? (
                <div className="space-y-4">
                  <div>
                    <Label>Merchant</Label>
                    <p className="font-medium">{extractedData.merchant}</p>
                  </div>

                  <div>
                    <Label>Amount</Label>
                    <p className="font-medium text-2xl text-blue-600">
                      ${extractedData.amount.toFixed(2)}
                    </p>
                  </div>

                  <div>
                    <Label>Date</Label>
                    <p className="font-medium">
                      {new Date(extractedData.date).toLocaleDateString()}
                    </p>
                  </div>

                  <div>
                    <Label>Category</Label>
                    <p className="font-medium capitalize">
                      {extractedData.category}
                    </p>
                  </div>

                  {extractedData.items && extractedData.items.length > 0 && (
                    <div>
                      <Label>Items</Label>
                      <ul className="list-disc list-inside space-y-1">
                        {extractedData.items.map((item: string, idx: number) => (
                          <li key={idx} className="text-sm">
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <Button
                    className="w-full"
                    onClick={handleCreateExpense}
                    disabled={loading}
                  >
                    Create Expense from Receipt
                  </Button>
                </div>
              ) : (
                <p className="text-gray-500 text-center py-12">
                  Upload a receipt to see extracted data
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
