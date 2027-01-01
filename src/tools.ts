/** Every calculator on /tools, in page order. The home page lists these too. */
export const TOOL_SECTIONS = [
  {
    id: 'budget-cash-flow',
    title: 'Budgeting',
    tools: ['50/30/20 budget', 'Emergency fund', 'Rent affordability', 'Cost of a habit'],
  },
  {
    id: 'saving-investing',
    title: 'Saving and investing',
    tools: ['Compound interest', 'Roth vs traditional IRA', 'Rule of 72', '401(k) match'],
  },
  {
    id: 'debt-loans',
    title: 'Debt and loans',
    tools: ['Debt payoff', 'Mortgage affordability', 'Car affordability', 'Refinance break-even'],
  },
  { id: 'income-benefits', title: 'Paychecks', tools: ['Take-home pay', 'HSA savings'] },
  {
    id: 'advanced-planning',
    title: 'Longer-term',
    tools: ['FIRE number', 'Rent vs buy', 'Student loan payoff'],
  },
  {
    id: 'more-calculators',
    title: 'Taxes, college and the rest',
    tools: [
      'Credit card payoff',
      'Retirement withdrawals',
      'Federal income tax',
      'Capital gains tax',
      'College savings (529)',
    ],
  },
  {
    id: 'everyday-tools',
    title: 'Everyday',
    tools: [
      'Net worth',
      'Savings goal',
      'Tip and bill split',
      'Unit price comparison',
      'Finance it or save up',
    ],
  },
  {
    id: 'investment-analysis',
    title: 'Checking an investment',
    tools: [
      'Dividend income',
      'Dollar cost averaging',
      'CAGR',
      'Inflation',
      'Expense ratio drag',
      'Return after inflation',
    ],
  },
  {
    id: 'business-salary',
    title: 'Work and business',
    tools: ['Salary converter', 'Break-even', 'Loan comparison', 'Freelance hourly rate'],
  },
] as const;

export type ToolName = (typeof TOOL_SECTIONS)[number]['tools'][number];

/** "401(k) match" -> "401-k-match". Used as the anchor on /tools. */
export const toolId = (name: ToolName) =>
  name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
