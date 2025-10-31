# Splitwise AI Clone

A modern AI-powered expense manager built with Next.js 15, shadcn/ui, Convex, Clerk, Inngest, Gemini AI, and Resend.

## Features

### Core Functionality
- 🔐 **User Authentication** - Secure auth with Clerk
- 👥 **Group Management** - Create groups for trips, roommates, or events
- 💰 **Expense Tracking** - Add personal or shared expenses
- 🔀 **Smart Splitting** - Split expenses equally, by percentage, or exact amounts
- ⚡ **Real-time Updates** - Instant sync across all users with Convex
- 📊 **Analytics Dashboard** - View balances, monthly spending charts, and trends

### AI-Powered Features
- 🤖 **Smart Insights** - Gemini AI analyzes spending patterns and provides recommendations
- 💬 **Chatbot Assistant** - Conversational interface for balance queries and financial advice
- 🧾 **Receipt Scanner** - OCR + Gemini Vision extracts data from uploaded bills
- 🎯 **Settlement Optimization** - AI calculates the most efficient way to settle debts
- 📧 **Budget Alerts** - Inngest triggers Gemini alerts and Resend email notifications
- 📈 **Monthly Reports** - AI-generated summaries with insights and saving tips

## Tech Stack

- **Framework**: Next.js 15 with App Router
- **UI**: shadcn/ui + Tailwind CSS
- **Database**: Convex (real-time)
- **Authentication**: Clerk
- **AI**: Google Gemini API
- **Background Jobs**: Inngest
- **Email**: Resend
- **Charts**: Recharts
- **TypeScript**: Full type safety

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables in `.env.local`:
```env
# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_key
CLERK_SECRET_KEY=your_secret

# Convex
CONVEX_DEPLOYMENT=your_deployment
NEXT_PUBLIC_CONVEX_URL=your_url

# Gemini AI
GEMINI_API_KEY=your_api_key

# Inngest
INNGEST_EVENT_KEY=your_key
INNGEST_SIGNING_KEY=your_key

# Resend
RESEND_API_KEY=your_key
```

3. Initialize Convex:
```bash
npx convex dev
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
├── app/                    # Next.js app router pages
│   ├── dashboard/         # Main dashboard and features
│   ├── sign-in/           # Auth pages
│   └── api/               # API routes (Inngest)
├── components/            # React components
│   └── ui/                # shadcn/ui components
├── convex/                # Convex backend
│   ├── schema.ts          # Database schema
│   ├── users.ts           # User queries/mutations
│   ├── groups.ts          # Group management
│   ├── expenses.ts        # Expense logic
│   └── ai.ts              # AI integration
└── lib/                   # Utilities
```

## Key Features

### Smart Settlement Optimization
Uses Gemini AI to calculate the minimum number of transactions needed to settle all debts within a group.

### AI Chatbot
Ask questions like:
- "How much do I owe?"
- "What are my spending patterns?"
- "Give me budget recommendations"

### Receipt Scanner
Upload a receipt photo, and Gemini Vision automatically extracts:
- Amount, Merchant, Date, Items, Category

### Budget Alerts
Inngest runs daily checks and sends Resend emails when spending exceeds budget thresholds.

## License

MIT