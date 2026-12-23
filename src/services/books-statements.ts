import { round2 } from "@/lib/utils";
import { ledgerRows } from "@/services/books";

export function profitAndLoss() {
  const rows = ledgerRows();
  const income = rows.filter((row) => row.group === "Sales Accounts" || row.group === "Indirect Incomes").map((row) => ({ name: row.name, amount: round2(row.credit - row.debit) }));
  const expense = rows.filter((row) => row.group === "Purchase Accounts" || row.group === "Indirect Expenses" || row.group === "Direct Expenses").map((row) => ({ name: row.name, amount: round2(row.debit - row.credit) }));
  const incomeTotal = round2(income.reduce((sum, row) => sum + row.amount, 0));
  const expenseTotal = round2(expense.reduce((sum, row) => sum + row.amount, 0));
  return { income, expense, incomeTotal, expenseTotal, profit: round2(incomeTotal - expenseTotal) };
}

export function balanceSheet() {
  const profit = profitAndLoss().profit;
  const rows = ledgerRows();
  const assets = rows.filter((row) => ["Stock-in-hand", "Cash-in-hand", "Bank Accounts", "Sundry Debtors", "Loans & Advances (Asset)"].includes(row.group) || (row.group === "Duties & Taxes" && row.name.startsWith("Input"))).map((row) => ({ name: row.name, amount: row.balance }));
  const liabilities = rows.filter((row) => ["Capital Account", "Sundry Creditors"].includes(row.group) || (row.group === "Duties & Taxes" && !row.name.startsWith("Input"))).map((row) => ({ name: row.name, amount: round2(-row.balance) }));
  const assetTotal = round2(assets.reduce((sum, row) => sum + row.amount, 0));
  const liabilityTotal = round2(liabilities.reduce((sum, row) => sum + row.amount, 0) + profit);
  return { assets, liabilities, profit, assetTotal, liabilityTotal };
}
