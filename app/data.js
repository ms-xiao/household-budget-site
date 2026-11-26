// Hearth & Ledger — the Alvarez household's own figures.
// Every number on the site comes from this file (or from what the
// household adds through the site itself). Nothing is fetched from
// anywhere else: the site works with no network at all.

export const HOUSEHOLD = {
  name: "The Alvarez Household",
  members: "2 adults · 1 child",
  home: "Maple Street",
  currency: "$",
};

export const MONTHS = [
  { id: "2026-09", label: "September 2026", short: "Sep" },
  { id: "2026-10", label: "October 2026", short: "Oct" },
  { id: "2026-11", label: "November 2026", short: "Nov" },
];

// One colour per category, used by the charts, the budget bars and
// the transaction list so a category is recognisable everywhere.
export const CATEGORIES = [
  { id: "housing", name: "Housing", color: "#2f6f4f" },
  { id: "groceries", name: "Groceries", color: "#4a9e6d" },
  { id: "transport", name: "Transport", color: "#3e7ca8" },
  { id: "utilities", name: "Utilities", color: "#d9a441" },
  { id: "dining", name: "Dining Out", color: "#c96a4a" },
  { id: "entertainment", name: "Entertainment", color: "#8a6fb8" },
  { id: "health", name: "Health", color: "#4fa8a0" },
  { id: "clothing", name: "Clothing", color: "#b07a9e" },
  { id: "household", name: "Household", color: "#7a8a99" },
  { id: "kids", name: "Kids", color: "#e07856" },
  { id: "savings", name: "Savings", color: "#2f6f4f" },
];

export const INCOME_LABEL = "income";

// Monthly plan: what the household decided to spend per category.
// November is the live month; September and October are kept so the
// month switcher and the trend charts have real history to show.
export const BUDGETS = {
  "2026-09": { housing: 1450, groceries: 620, transport: 310, utilities: 240, dining: 180, entertainment: 120, health: 150, clothing: 90, household: 140, kids: 160, savings: 600 },
  "2026-10": { housing: 1450, groceries: 620, transport: 310, utilities: 240, dining: 180, entertainment: 120, health: 150, clothing: 90, household: 140, kids: 160, savings: 600 },
  "2026-11": { housing: 1450, groceries: 620, transport: 310, utilities: 240, dining: 180, entertainment: 120, health: 150, clothing: 90, household: 140, kids: 160, savings: 600 },
};

// [day, description, category, amount, type] — type is "expense",
// "income" or "saving" (a transfer into savings, not spending).
export const TRANSACTIONS = {
  "2026-11": [
    [1, "Paycheck — Maya R.", "income", 2900.0, "income"],
    [1, "Paycheck — Jordan R.", "income", 1950.0, "income"],
    [1, "Rent — Maple Street", "housing", 1450.0, "expense"],
    [1, "Transfer to savings", "savings", 600.0, "saving"],
    [2, "FreshMart weekly shop", "groceries", 142.3, "expense"],
    [3, "Electric bill — City Power", "utilities", 86.4, "expense"],
    [3, "Noodle House — family dinner", "dining", 34.5, "expense"],
    [4, "Bus pass — Maya", "transport", 78.0, "expense"],
    [5, "Pharmacy — cold medicine", "health", 22.4, "expense"],
    [6, "Petrol — Shell Maple St", "transport", 45.0, "expense"],
    [7, "FreshMart weekly shop", "groceries", 98.45, "expense"],
    [8, "Cinema — Saturday film", "entertainment", 32.0, "expense"],
    [9, "Water bill", "utilities", 41.75, "expense"],
    [10, "School lunches — November", "kids", 60.0, "expense"],
    [11, "Internet — Fiber 200", "utilities", 65.0, "expense"],
    [12, "FreshMart weekly shop", "groceries", 167.2, "expense"],
    [12, "Pizza Friday", "dining", 28.75, "expense"],
    [13, "Gym membership", "health", 35.0, "expense"],
    [14, "Kids' swimming lessons", "kids", 45.0, "expense"],
    [15, "Netflix", "entertainment", 15.49, "expense"],
    [15, "FreshMart weekly shop", "groceries", 85.6, "expense"],
    [16, "Petrol — Shell Maple St", "transport", 52.0, "expense"],
    [17, "New school shoes", "clothing", 46.99, "expense"],
    [18, "Hardware store — light bulbs", "household", 28.9, "expense"],
    [19, "Lunch out — work", "dining", 19.8, "expense"],
    [20, "FreshMart weekly shop", "groceries", 121.75, "expense"],
    [21, "Bookshop — two novels", "entertainment", 24.99, "expense"],
    [21, "Takeaway — Thai", "dining", 42.0, "expense"],
    [22, "Dentist check-up — Jordan", "health", 80.0, "expense"],
    [23, "Phone bill — two lines", "utilities", 48.0, "expense"],
    [24, "FreshMart weekly shop", "groceries", 64.2, "expense"],
    [24, "Parking — city centre", "transport", 18.0, "expense"],
    [25, "Winter coat — Maya", "clothing", 32.5, "expense"],
    [25, "Cleaning supplies", "household", 54.3, "expense"],
    [26, "Toy — birthday gift", "kids", 27.99, "expense"],
    [26, "Coffee with friends", "dining", 56.4, "expense"],
    [26, "Batteries and tape", "household", 19.99, "expense"],
  ],
  "2026-10": [
    [1, "Paycheck — Maya R.", "income", 2900.0, "income"],
    [1, "Paycheck — Jordan R.", "income", 1950.0, "income"],
    [1, "Rent — Maple Street", "housing", 1450.0, "expense"],
    [1, "Transfer to savings", "savings", 600.0, "saving"],
    [3, "FreshMart weekly shop", "groceries", 138.2, "expense"],
    [6, "Electric bill — City Power", "utilities", 79.5, "expense"],
    [8, "Petrol — Shell Maple St", "transport", 48.0, "expense"],
    [10, "School lunches — October", "kids", 60.0, "expense"],
    [12, "FreshMart weekly shop", "groceries", 154.6, "expense"],
    [15, "Dinner out — anniversary", "dining", 86.0, "expense"],
    [18, "FreshMart weekly shop", "groceries", 141.3, "expense"],
    [20, "Gym membership", "health", 35.0, "expense"],
    [22, "Winter boots — child", "clothing", 64.0, "expense"],
    [25, "FreshMart weekly shop", "groceries", 163.9, "expense"],
    [27, "Cinema — family film", "entertainment", 28.0, "expense"],
    [29, "Takeaway — pizza", "dining", 31.5, "expense"],
  ],
  "2026-09": [
    [1, "Paycheck — Maya R.", "income", 2900.0, "income"],
    [1, "Paycheck — Jordan R.", "income", 1950.0, "income"],
    [1, "Rent — Maple Street", "housing", 1450.0, "expense"],
    [1, "Transfer to savings", "savings", 600.0, "saving"],
    [4, "FreshMart weekly shop", "groceries", 149.8, "expense"],
    [7, "Electric bill — City Power", "utilities", 91.2, "expense"],
    [9, "Petrol — Shell Maple St", "transport", 51.0, "expense"],
    [11, "School lunches — September", "kids", 60.0, "expense"],
    [13, "FreshMart weekly shop", "groceries", 172.4, "expense"],
    [16, "Dinner out — friends", "dining", 58.0, "expense"],
    [19, "FreshMart weekly shop", "groceries", 144.1, "expense"],
    [21, "Pharmacy — vitamins", "health", 18.6, "expense"],
    [24, "FreshMart weekly shop", "groceries", 173.7, "expense"],
    [26, "New rain jackets", "clothing", 120.0, "expense"],
    [28, "Takeaway — burgers", "dining", 34.2, "expense"],
  ],
};

// Six-month spending trend (expenses only, savings transfers excluded).
// November is the live month, counted to the 26th.
export const TREND = [
  { month: "Jun", spent: 3720, income: 4850 },
  { month: "Jul", spent: 3910, income: 4850 },
  { month: "Aug", spent: 3845, income: 4850 },
  { month: "Sep", spent: 3356, income: 4850 },
  { month: "Oct", spent: 3252, income: 4850 },
  { month: "Nov", spent: 3271, income: 4850, note: "to the 26th" },
];

export const GOALS = [
  { id: "emergency", name: "Emergency fund", target: 6000, saved: 4250, note: "Six months of essentials, for the unexpected." },
  { id: "holiday", name: "Family holiday — seaside", target: 2400, saved: 1180, note: "Two weeks by the sea next summer." },
  { id: "sofa", name: "New sofa", target: 900, saved: 640, note: "The old one has earned its retirement." },
  { id: "college", name: "Kids' college fund", target: 10000, saved: 1500, note: "A little every month, for a long time." },
];

export function money(n) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function monthLabel(id) {
  const found = MONTHS.find((m) => m.id === id);
  return found ? found.label : id;
}
