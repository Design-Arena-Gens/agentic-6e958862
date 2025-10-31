import { Inngest } from "inngest";
import { serve } from "inngest/next";

export const inngest = new Inngest({ id: "splitwise-ai" });

const checkBudgetAlerts = inngest.createFunction(
  { id: "check-budget-alerts" },
  { cron: "0 0 * * *" }, // Daily at midnight
  async ({ step }) => {
    await step.run("check-budgets", async () => {
      console.log("Checking budget alerts...");
      // Budget checking logic would go here
      return { checked: true };
    });
  }
);

const sendMonthlyReport = inngest.createFunction(
  { id: "send-monthly-report" },
  { cron: "0 9 1 * *" }, // 1st of every month at 9 AM
  async ({ step }) => {
    await step.run("generate-report", async () => {
      console.log("Generating monthly reports...");
      // Report generation logic would go here
      return { sent: true };
    });
  }
);

export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [checkBudgetAlerts, sendMonthlyReport],
});
