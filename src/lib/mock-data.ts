// Mock banking data for IDBI Sakhi AI demo (Rajesh Kumar)
export const customer = {
  name: "Rajesh Kumar",
  age: 32,
  city: "Mumbai",
  accountNo: "IDBI **** 4821",
  monthlyIncome: 80000,
  monthlySavings: 15000,
};

export const holdings = {
  savings: 245000,
  fd: 150000,
  mutualFunds: 80000,
  rd: 60000,
  bonds: 25000,
  insurance: 40000,
  loans: 300000,
};

export const totalWealth =
  holdings.savings +
  holdings.fd +
  holdings.mutualFunds +
  holdings.rd +
  holdings.bonds +
  holdings.insurance -
  holdings.loans;

export const spending = [
  { category: "Food & Dining", amount: 12500, prev: 10600, color: "#00843D" },
  { category: "Travel", amount: 6800, prev: 7200, color: "#0f766e" },
  { category: "Entertainment", amount: 3400, prev: 2800, color: "#ca8a04" },
  { category: "Utilities", amount: 4200, prev: 4100, color: "#7c3aed" },
  { category: "Shopping", amount: 8900, prev: 6200, color: "#db2777" },
  { category: "Others", amount: 4200, prev: 5000, color: "#64748b" },
];

export const monthlySpending = spending.reduce((s, c) => s + c.amount, 0);

export const wealthGrowth = [
  { month: "Jun", value: 240000 },
  { month: "Jul", value: 258000 },
  { month: "Aug", value: 270000 },
  { month: "Sep", value: 285000 },
  { month: "Oct", value: 292000 },
  { month: "Nov", value: 300000 },
];

export const allocation = [
  { name: "Savings", value: holdings.savings, color: "#00843D" },
  { name: "FD", value: holdings.fd, color: "#0f766e" },
  { name: "Mutual Funds", value: holdings.mutualFunds, color: "#ca8a04" },
  { name: "RD", value: holdings.rd, color: "#7c3aed" },
  { name: "Bonds", value: holdings.bonds, color: "#db2777" },
  { name: "Insurance", value: holdings.insurance, color: "#0284c7" },
];

// Financial Wellness formula
export function computeWellnessScore() {
  const savingsRate = customer.monthlySavings / customer.monthlyIncome; // 0.19
  const emergencyMonths = holdings.savings / (customer.monthlyIncome - customer.monthlySavings); // ~3.8
  const debtRatio = holdings.loans / (totalWealth + holdings.loans); // debt vs assets
  const diversification =
    allocation.filter((a) => a.value > 20000).length / allocation.length;
  const invRatio =
    (holdings.mutualFunds + holdings.fd + holdings.bonds + holdings.rd) /
    Math.max(1, holdings.savings + holdings.fd + holdings.mutualFunds + holdings.rd + holdings.bonds);

  const parts = {
    savings: Math.min(100, savingsRate * 400), // 25% savings = 100
    emergency: Math.min(100, (emergencyMonths / 6) * 100),
    debt: Math.max(0, 100 - debtRatio * 150),
    diversification: diversification * 100,
    investment: Math.min(100, invRatio * 130),
  };
  const score = Math.round(
    parts.savings * 0.25 +
      parts.emergency * 0.2 +
      parts.debt * 0.2 +
      parts.diversification * 0.15 +
      parts.investment * 0.2,
  );
  return { score, parts, savingsRate, emergencyMonths, debtRatio };
}

export const languages = [
  { code: "en", label: "English", greeting: "Hello", bcp47: "en-IN" },
  { code: "hi", label: "हिन्दी", greeting: "नमस्ते", bcp47: "hi-IN" },
  { code: "ta", label: "தமிழ்", greeting: "வணக்கம்", bcp47: "ta-IN" },
  { code: "te", label: "తెలుగు", greeting: "నమస్కారం", bcp47: "te-IN" },
  { code: "kn", label: "ಕನ್ನಡ", greeting: "ನಮಸ್ಕಾರ", bcp47: "kn-IN" },
  { code: "ml", label: "മലയാളം", greeting: "നമസ്കാരം", bcp47: "ml-IN" },
] as const;

export type LanguageCode = (typeof languages)[number]["code"];

export function formatINR(n: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);
}
