import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  Users,
  Receipt,
  TrendingUp,
  Bot,
  Zap,
} from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <nav className="container mx-auto px-4 py-6 flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <Receipt className="h-8 w-8 text-blue-600" />
          <span className="text-2xl font-bold">Splitwise AI</span>
        </div>
        <div className="flex gap-4">
          <Link href="/sign-in">
            <Button variant="ghost">Sign In</Button>
          </Link>
          <Link href="/sign-up">
            <Button>Get Started</Button>
          </Link>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-20">
        <div className="text-center max-w-4xl mx-auto">
          <h1 className="text-6xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">
            Smart Expense Splitting
            <br />
            Powered by AI
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Split expenses with friends, get AI-powered insights, and settle
            debts efficiently. The modern way to manage shared expenses.
          </p>
          <div className="flex gap-4 justify-center">
            <Link href="/sign-up">
              <Button size="lg" className="text-lg">
                Start Free <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button size="lg" variant="outline" className="text-lg">
                View Demo
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mt-24">
          <div className="bg-white p-8 rounded-xl shadow-lg hover:shadow-xl transition-shadow">
            <Users className="h-12 w-12 text-blue-600 mb-4" />
            <h3 className="text-2xl font-bold mb-3">Group Expenses</h3>
            <p className="text-gray-600">
              Create groups for trips, roommates, or events. Split expenses
              equally, by percentage, or exact amounts.
            </p>
          </div>

          <div className="bg-white p-8 rounded-xl shadow-lg hover:shadow-xl transition-shadow">
            <Bot className="h-12 w-12 text-purple-600 mb-4" />
            <h3 className="text-2xl font-bold mb-3">AI Insights</h3>
            <p className="text-gray-600">
              Get smart spending analysis, budget recommendations, and
              personalized financial advice from Gemini AI.
            </p>
          </div>

          <div className="bg-white p-8 rounded-xl shadow-lg hover:shadow-xl transition-shadow">
            <Zap className="h-12 w-12 text-yellow-600 mb-4" />
            <h3 className="text-2xl font-bold mb-3">Smart Features</h3>
            <p className="text-gray-600">
              Receipt scanning with OCR, optimal debt settlement, AI chatbot
              assistant, and automated budget alerts.
            </p>
          </div>
        </div>

        <div className="mt-24 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-12 text-white text-center">
          <TrendingUp className="h-16 w-16 mx-auto mb-6" />
          <h2 className="text-4xl font-bold mb-4">
            Real-time Updates & Analytics
          </h2>
          <p className="text-xl mb-8 opacity-90">
            See balances update instantly with Convex. Track monthly spending
            with beautiful charts and get actionable insights.
          </p>
          <Link href="/sign-up">
            <Button size="lg" variant="secondary" className="text-lg">
              Start Tracking Now
            </Button>
          </Link>
        </div>
      </main>

      <footer className="container mx-auto px-4 py-12 mt-24 border-t">
        <div className="text-center text-gray-600">
          <p>
            © 2025 Splitwise AI. Built with Next.js, Convex, Clerk & Gemini AI.
          </p>
        </div>
      </footer>
    </div>
  );
}
