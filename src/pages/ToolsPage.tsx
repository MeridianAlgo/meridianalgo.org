import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import CollapsibleTool from '../components/CollapsibleTool';

function formatCurrency(n: number) {
  if (!isFinite(n)) return '-';
  return n.toLocaleString(undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
}

function formatCents(n: number) {
  if (!isFinite(n)) return '-';
  return n.toLocaleString(undefined, { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

const parseNumericInput = (value: string): number => {
  if (value.trim() === '') return NaN;
  const parsed = parseFloat(value);
  return Number.isFinite(parsed) ? parsed : NaN;
};

// Tax year 2026, single filer: [taxable income above, rate]. Update every January with the
// standard deduction, capital gains thresholds and IRA/HSA limits below.
// https://www.irs.gov/newsroom (search "tax inflation adjustments")
const TAX_BRACKETS = [
  [0, 0.10], [12400, 0.12], [50400, 0.22], [105700, 0.24],
  [201775, 0.32], [256225, 0.35], [640600, 0.37],
];

const ToolsPage: React.FC = () => {
  useEffect(() => {
    document.title = 'Calculators | MeridianAlgo';
  }, []);

  // 50/30/20 Budget
  const [income, setIncome] = useState('4000');
  const [needs, setNeeds] = useState('50');
  const [wants, setWants] = useState('30');
  const [savings, setSavings] = useState('20');
  const budgetCalc = useMemo(() => {
    const inc = parseNumericInput(income) || 0;
    const n = parseNumericInput(needs) || 0;
    const w = parseNumericInput(wants) || 0;
    const s = parseNumericInput(savings) || 0;
    const total = n + w + s;
    return {
      needsAmt: (inc * n) / 100,
      wantsAmt: (inc * w) / 100,
      savingsAmt: (inc * s) / 100,
      balanced: Math.round(total) === 100
    };
  }, [income, needs, wants, savings]);

  // Emergency Fund
  const [monthlyExpenses, setMonthlyExpenses] = useState('3200');
  const [coverageMonths, setCoverageMonths] = useState('6');
  const [emergencySavings, setEmergencySavings] = useState('5000');
  const emergencyCalc = useMemo(() => {
    const expenses = parseNumericInput(monthlyExpenses) || 0;
    const months = parseNumericInput(coverageMonths) || 0;
    const current = parseNumericInput(emergencySavings) || 0;
    const target = expenses * months;
    return {
      target,
      gap: Math.max(0, target - current),
      monthsCovered: expenses > 0 ? current / expenses : 0
    };
  }, [monthlyExpenses, coverageMonths, emergencySavings]);

  // Compound Interest
  const [compoundInitial, setCompoundInitial] = useState('5000');
  const [compoundMonthly, setCompoundMonthly] = useState('200');
  const [compoundYears, setCompoundYears] = useState('10');
  const [compoundRate, setCompoundRate] = useState('7');
  const compoundCalc = useMemo(() => {
    const P = parseNumericInput(compoundInitial) || 0;
    const PMT = parseNumericInput(compoundMonthly) || 0;
    const years = parseNumericInput(compoundYears) || 0;
    const rate = parseNumericInput(compoundRate) || 0;
    const n = years * 12;
    const r = rate / 100 / 12;
    let futureValue = P * Math.pow(1 + r, n);
    if (r > 0) {
      futureValue += PMT * ((Math.pow(1 + r, n) - 1) / r);
    } else {
      futureValue += PMT * n;
    }
    const totalContributions = P + PMT * n;
    return { futureValue, totalContributions, earnings: futureValue - totalContributions };
  }, [compoundInitial, compoundMonthly, compoundYears, compoundRate]);

  // Debt Payoff
  const [debtBalance, setDebtBalance] = useState('5000');
  const [debtAPR, setDebtAPR] = useState('19.99');
  const [debtMinPay, setDebtMinPay] = useState('150');
  const [debtExtra, setDebtExtra] = useState('100');
  const debtCalc = useMemo(() => {
    const bal = parseNumericInput(debtBalance) || 0;
    const apr = parseNumericInput(debtAPR) || 0;
    const minPay = parseNumericInput(debtMinPay) || 0;
    const extra = parseNumericInput(debtExtra) || 0;
    const monthlyRate = apr / 100 / 12;
    const payment = minPay + extra;
    let remaining = bal;
    let months = 0;
    let totalInterest = 0;
    while (remaining > 0 && months < 600) {
      const interest = remaining * monthlyRate;
      const principal = Math.min(payment - interest, remaining);
      if (principal <= 0) break;
      remaining -= principal;
      totalInterest += interest;
      months++;
    }
    return { months, totalInterest, totalPaid: bal + totalInterest };
  }, [debtBalance, debtAPR, debtMinPay, debtExtra]);

  // Mortgage Affordability
  const [annualIncome, setAnnualIncome] = useState('85000');
  const [monthlyDebt, setMonthlyDebt] = useState('500');
  const [mortgageRate, setMortgageRate] = useState('6.5');
  const [downPayment, setDownPayment] = useState('40000');
  const mortgageCalc = useMemo(() => {
    const income = parseNumericInput(annualIncome) || 0;
    const debt = parseNumericInput(monthlyDebt) || 0;
    const rate = parseNumericInput(mortgageRate) || 0;
    const down = parseNumericInput(downPayment) || 0;
    const monthlyIncomeValue = income / 12;
    const front = monthlyIncomeValue * 0.28;
    const back = monthlyIncomeValue * 0.36 - debt;
    const maxPayment = Math.min(front, back);
    const r = rate / 100 / 12;
    const n = 30 * 12;
    const principal = r > 0 ? maxPayment * (1 - Math.pow(1 + r, -n)) / r : maxPayment * n;
    return { maxPayment, homePrice: principal + down };
  }, [annualIncome, monthlyDebt, mortgageRate, downPayment]);

  // Rent vs Buy
  const [rentMonthly, setRentMonthly] = useState('2000');
  const [homePrice, setHomePrice] = useState('350000');
  const [rentVsBuyYears, setRentVsBuyYears] = useState('5');
  const rentVsBuyCalc = useMemo(() => {
    const rent = parseNumericInput(rentMonthly) || 0;
    const price = parseNumericInput(homePrice) || 0;
    const years = parseNumericInput(rentVsBuyYears) || 0;
    const totalRent = rent * 12 * years;
    const downPay = price * 0.2;
    const loanAmount = price * 0.8;
    const monthlyMortgage = loanAmount * 0.005; // Simplified
    const totalMortgage = monthlyMortgage * 12 * years;
    const maintenance = price * 0.01 * years;
    const totalBuy = downPay + totalMortgage + maintenance;
    return { totalRent, totalBuy, difference: totalBuy - totalRent };
  }, [rentMonthly, homePrice, rentVsBuyYears]);

  // FIRE Calculator
  const [fireAnnualExpenses, setFireAnnualExpenses] = useState('50000');
  const [fireCurrentSavings, setFireCurrentSavings] = useState('100000');
  const [fireMonthlySavings, setFireMonthlySavings] = useState('3000');
  const [fireReturnRate, setFireReturnRate] = useState('7');
  const fireCalc = useMemo(() => {
    const expenses = parseNumericInput(fireAnnualExpenses) || 0;
    const current = parseNumericInput(fireCurrentSavings) || 0;
    const monthly = parseNumericInput(fireMonthlySavings) || 0;
    const rate = parseNumericInput(fireReturnRate) || 0;
    const fireNumber = expenses * 25; // 4% rule
    const gap = Math.max(0, fireNumber - current);
    const r = rate / 100 / 12;
    let balance = current;
    let months = 0;
    while (balance < fireNumber && months < 600) {
      balance = balance * (1 + r) + monthly;
      months++;
    }
    return { fireNumber, gap, yearsToFire: months / 12 };
  }, [fireAnnualExpenses, fireCurrentSavings, fireMonthlySavings, fireReturnRate]);

  // Roth vs Traditional IRA
  const [iraContribution, setIraContribution] = useState('7500');
  const [iraTaxRate, setIraTaxRate] = useState('24');
  const [iraYears, setIraYears] = useState('30');
  const [iraReturn, setIraReturn] = useState('7');
  const iraCalc = useMemo(() => {
    const contrib = parseNumericInput(iraContribution) || 0;
    const taxRate = parseNumericInput(iraTaxRate) / 100 || 0;
    const years = parseNumericInput(iraYears) || 0;
    const returnRate = parseNumericInput(iraReturn) / 100 || 0;
    const rothAfterTax = contrib * (1 - taxRate);
    const rothFuture = rothAfterTax * Math.pow(1 + returnRate, years);
    const tradFuture = contrib * Math.pow(1 + returnRate, years);
    const tradAfterTax = tradFuture * (1 - taxRate);
    return { rothFuture, tradAfterTax, difference: rothFuture - tradAfterTax };
  }, [iraContribution, iraTaxRate, iraYears, iraReturn]);

  // Student Loan Payoff
  const [studentLoanBalance, setStudentLoanBalance] = useState('35000');
  const [studentLoanRate, setStudentLoanRate] = useState('5.5');
  const [studentLoanPayment, setStudentLoanPayment] = useState('400');
  const studentLoanCalc = useMemo(() => {
    const bal = parseNumericInput(studentLoanBalance) || 0;
    const rate = parseNumericInput(studentLoanRate) / 100 / 12 || 0;
    const pmt = parseNumericInput(studentLoanPayment) || 0;
    let remaining = bal;
    let months = 0;
    let totalInterest = 0;
    while (remaining > 0 && months < 600) {
      const interest = remaining * rate;
      const principal = Math.min(pmt - interest, remaining);
      if (principal <= 0) break;
      remaining -= principal;
      totalInterest += interest;
      months++;
    }
    return { months, years: months / 12, totalInterest };
  }, [studentLoanBalance, studentLoanRate, studentLoanPayment]);

  // 401k Calculator
  const [k401Salary, setK401Salary] = useState('75000');
  const [k401Contribution, setK401Contribution] = useState('10');
  const [k401Match, setK401Match] = useState('50');
  const [k401Years, setK401Years] = useState('25');
  const [k401Return, setK401Return] = useState('7');
  const k401Calc = useMemo(() => {
    const salary = parseNumericInput(k401Salary) || 0;
    const contribPct = parseNumericInput(k401Contribution) / 100 || 0;
    const matchPct = parseNumericInput(k401Match) / 100 || 0;
    const years = parseNumericInput(k401Years) || 0;
    const returnRate = parseNumericInput(k401Return) / 100 || 0;
    const annualContrib = salary * contribPct;
    const annualMatch = annualContrib * matchPct;
    const totalAnnual = annualContrib + annualMatch;
    const futureValue = totalAnnual * ((Math.pow(1 + returnRate, years) - 1) / returnRate);
    return { annualContrib, annualMatch, futureValue };
  }, [k401Salary, k401Contribution, k401Match, k401Years, k401Return]);

  // Car Affordability
  const [carIncome, setCarIncome] = useState('60000');
  const [carDownPayment, setCarDownPayment] = useState('5000');
  const [carLoanRate, setCarLoanRate] = useState('5.5');
  const [carLoanTerm, setCarLoanTerm] = useState('60');
  const carCalc = useMemo(() => {
    const income = parseNumericInput(carIncome) || 0;
    const down = parseNumericInput(carDownPayment) || 0;
    const rate = parseNumericInput(carLoanRate) / 100 / 12 || 0;
    const months = parseNumericInput(carLoanTerm) || 0;
    const maxMonthly = (income / 12) * 0.15; // 15% rule
    const loanAmountValue = rate > 0 ? (maxMonthly * (1 - Math.pow(1 + rate, -months))) / rate : maxMonthly * months;
    return { maxMonthly, maxCarPrice: loanAmountValue + down };
  }, [carIncome, carDownPayment, carLoanRate, carLoanTerm]);

  // Credit Card Payoff
  const [ccBalance, setCcBalance] = useState('8000');
  const [ccAPR, setCcAPR] = useState('21.99');
  const [ccPayment, setCcPayment] = useState('300');
  const ccCalc = useMemo(() => {
    const bal = parseNumericInput(ccBalance) || 0;
    const apr = parseNumericInput(ccAPR) / 100 / 12 || 0;
    const pmt = parseNumericInput(ccPayment) || 0;
    let remaining = bal;
    let months = 0;
    let totalInterest = 0;
    while (remaining > 0 && months < 600) {
      const interest = remaining * apr;
      const principal = Math.min(pmt - interest, remaining);
      if (principal <= 0) break;
      remaining -= principal;
      totalInterest += interest;
      months++;
    }
    return { months, totalInterest, totalPaid: bal + totalInterest };
  }, [ccBalance, ccAPR, ccPayment]);

  // Tax Calculator
  const [taxIncome, setTaxIncome] = useState('85000');
  const [taxDeductions, setTaxDeductions] = useState('16100');
  const taxCalc = useMemo(() => {
    const income = parseNumericInput(taxIncome) || 0;
    const deductions = parseNumericInput(taxDeductions) || 0;
    const taxable = Math.max(0, income - deductions);
    const tax = TAX_BRACKETS.reduce((sum, [from, rate], i) => {
      const upTo = TAX_BRACKETS[i + 1]?.[0] ?? Infinity;
      return sum + Math.max(0, Math.min(taxable, upTo) - from) * rate;
    }, 0);
    return { tax, effectiveRate: taxable > 0 ? (tax / taxable) * 100 : 0, afterTax: income - tax };
  }, [taxIncome, taxDeductions]);

  // Retirement Withdrawal
  const [retirementBalance, setRetirementBalance] = useState('1000000');
  const [retirementWithdrawal, setRetirementWithdrawal] = useState('4');
  const retirementCalc = useMemo(() => {
    const balance = parseNumericInput(retirementBalance) || 0;
    const rate = parseNumericInput(retirementWithdrawal) / 100 || 0;
    const annualIncomeValue = balance * rate;
    return { annualIncome: annualIncomeValue, monthlyIncome: annualIncomeValue / 12 };
  }, [retirementBalance, retirementWithdrawal]);

  // HSA Calculator
  const [hsaContribution, setHsaContribution] = useState('4400');
  const [hsaTaxRate, setHsaTaxRate] = useState('24');
  const [hsaYears, setHsaYears] = useState('20');
  const [hsaReturn, setHsaReturn] = useState('6');
  const hsaCalc = useMemo(() => {
    const contrib = parseNumericInput(hsaContribution) || 0;
    const taxRate = parseNumericInput(hsaTaxRate) / 100 || 0;
    const years = parseNumericInput(hsaYears) || 0;
    const returnRate = parseNumericInput(hsaReturn) / 100 || 0;
    const taxSavingsValue = contrib * taxRate;
    const futureValue = contrib * ((Math.pow(1 + returnRate, years) - 1) / returnRate);
    return { taxSavings: taxSavingsValue, futureValue, totalSavings: taxSavingsValue * years };
  }, [hsaContribution, hsaTaxRate, hsaYears, hsaReturn]);

  // College Savings (529)
  const [collegeCost, setCollegeCost] = useState('120000');
  const [collegeYears, setCollegeYears] = useState('15');
  const [collegeSavings, setCollegeSavings] = useState('10000');
  const [collegeMonthly, setCollegeMonthly] = useState('400');
  const [collegeReturn, setCollegeReturn] = useState('6');
  const collegeCalc = useMemo(() => {
    const cost = parseNumericInput(collegeCost) || 0;
    const years = parseNumericInput(collegeYears) || 0;
    const current = parseNumericInput(collegeSavings) || 0;
    const monthly = parseNumericInput(collegeMonthly) || 0;
    const returnRateValue = parseNumericInput(collegeReturn) / 100 || 0;
    const futureCostValue = cost * Math.pow(1.04, years); // 4% inflation
    const r = returnRateValue / 12;
    const n = years * 12;
    let futureValue = current * Math.pow(1 + r, n);
    if (r > 0) {
      futureValue += (monthly * (Math.pow(1 + r, n) - 1)) / r;
    } else {
      futureValue += monthly * n;
    }
    return { futureCost: futureCostValue, future: futureValue, gap: Math.max(0, futureCostValue - futureValue) };
  }, [collegeCost, collegeYears, collegeSavings, collegeMonthly, collegeReturn]);

  // Paycheck Calculator
  const [paycheckGross, setPaycheckGross] = useState('5000');
  const [paycheckFederal, setPaycheckFederal] = useState('12');
  const [paycheckState, setPaycheckState] = useState('5');
  const [paycheck401k, setPaycheck401k] = useState('6');
  const paycheckCalc = useMemo(() => {
    const gross = parseNumericInput(paycheckGross) || 0;
    const federal = parseNumericInput(paycheckFederal) / 100 || 0;
    const state = parseNumericInput(paycheckState) / 100 || 0;
    const k401 = parseNumericInput(paycheck401k) / 100 || 0;
    const fica = 0.0765; // Social Security + Medicare
    const federalTaxValue = gross * federal;
    const stateTaxValue = gross * state;
    const ficaTaxValue = gross * fica;
    const retirementValue = gross * k401;
    const totalDeductionsValue = federalTaxValue + stateTaxValue + ficaTaxValue + retirementValue;
    const netPayValue = gross - totalDeductionsValue;
    return { federalTax: federalTaxValue, stateTax: stateTaxValue, ficaTax: ficaTaxValue, retirement: retirementValue, totalDeductions: totalDeductionsValue, netPay: netPayValue };
  }, [paycheckGross, paycheckFederal, paycheckState, paycheck401k]);

  // Net Worth
  const [totalAssets, setTotalAssets] = useState('150000');
  const [totalLiabilities, setTotalLiabilities] = useState('80000');
  const netWorthCalc = useMemo(() => {
    const assets = parseNumericInput(totalAssets) || 0;
    const liab = parseNumericInput(totalLiabilities) || 0;
    return { netWorth: assets - liab, ratio: liab > 0 ? (assets / liab).toFixed(2) : '∞' };
  }, [totalAssets, totalLiabilities]);

  // Savings Goal
  const [goalTarget, setGoalTarget] = useState('20000');
  const [goalCurrent, setGoalCurrent] = useState('5000');
  const [goalMonthly, setGoalMonthly] = useState('500');
  const [goalRate, setGoalRate] = useState('4');
  const goalCalc = useMemo(() => {
    const target = parseNumericInput(goalTarget) || 0;
    const current = parseNumericInput(goalCurrent) || 0;
    const monthly = parseNumericInput(goalMonthly) || 0;
    const r = (parseNumericInput(goalRate) || 0) / 100 / 12;
    let balance = current;
    let months = 0;
    while (balance < target && months < 600) {
      balance = balance * (1 + r) + monthly;
      months++;
    }
    return { months, years: (months / 12).toFixed(1) };
  }, [goalTarget, goalCurrent, goalMonthly, goalRate]);

  // Inflation Calculator
  const [inflationAmount, setInflationAmount] = useState('100000');
  const [inflationYears, setInflationYears] = useState('20');
  const [inflationRate, setInflationRate] = useState('3');
  const inflationCalc = useMemo(() => {
    const amount = parseNumericInput(inflationAmount) || 0;
    const years = parseNumericInput(inflationYears) || 0;
    const rate = (parseNumericInput(inflationRate) || 0) / 100;
    return {
      futureNeeded: amount * Math.pow(1 + rate, years),
      todayPower: amount / Math.pow(1 + rate, years),
    };
  }, [inflationAmount, inflationYears, inflationRate]);

  // Dividend Income
  const [divInvested, setDivInvested] = useState('50000');
  const [divYield, setDivYield] = useState('3.5');
  const [divYears, setDivYears] = useState('10');
  const divCalc = useMemo(() => {
    const invested = parseNumericInput(divInvested) || 0;
    const yieldPct = (parseNumericInput(divYield) || 0) / 100;
    const years = parseNumericInput(divYears) || 0;
    const annualDiv = invested * yieldPct;
    let balance = invested;
    for (let i = 0; i < years; i++) balance += balance * yieldPct;
    return { annualDiv, monthlyDiv: annualDiv / 12, dripValue: balance };
  }, [divInvested, divYield, divYears]);

  // Rule of 72
  const [ruleRate, setRuleRate] = useState('7');
  const ruleCalc = useMemo(() => {
    const rate = parseNumericInput(ruleRate) || 0;
    return { years: rate > 0 ? (72 / rate).toFixed(1) : '∞', months: rate > 0 ? Math.round(864 / rate) : Infinity };
  }, [ruleRate]);

  // CAGR
  const [cagrInitial, setCagrInitial] = useState('10000');
  const [cagrFinal, setCagrFinal] = useState('25000');
  const [cagrYears, setCagrYears] = useState('8');
  const cagrCalc = useMemo(() => {
    const initial = parseNumericInput(cagrInitial) || 0;
    const final = parseNumericInput(cagrFinal) || 0;
    const years = parseNumericInput(cagrYears) || 0;
    const cagr = initial > 0 && years > 0 ? (Math.pow(final / initial, 1 / years) - 1) * 100 : 0;
    return { cagr, gain: final - initial };
  }, [cagrInitial, cagrFinal, cagrYears]);

  // Capital Gains Tax
  const [cgBuy, setCgBuy] = useState('10000');
  const [cgSell, setCgSell] = useState('25000');
  const [cgIncome, setCgIncome] = useState('85000');
  const cgCalc = useMemo(() => {
    const gain = Math.max(0, (parseNumericInput(cgSell) || 0) - (parseNumericInput(cgBuy) || 0));
    const income = parseNumericInput(cgIncome) || 0;
    const ltRate = income > 545500 ? 0.20 : income > 49450 ? 0.15 : 0;
    const stRate = TAX_BRACKETS.reduce((top, [from, rate]) => (income > from ? rate : top), 0.10);
    return { gain, ltTax: gain * ltRate, stTax: gain * stRate, ltRate: ltRate * 100, stRate: stRate * 100, savings: gain * (stRate - ltRate) };
  }, [cgBuy, cgSell, cgIncome]);

  // Dollar Cost Averaging
  const [dcaMonthly, setDcaMonthly] = useState('500');
  const [dcaYears, setDcaYears] = useState('10');
  const [dcaReturn, setDcaReturn] = useState('8');
  const [dcaInitial, setDcaInitial] = useState('1000');
  const dcaCalc = useMemo(() => {
    const monthly = parseNumericInput(dcaMonthly) || 0;
    const years = parseNumericInput(dcaYears) || 0;
    const r = (parseNumericInput(dcaReturn) || 0) / 100 / 12;
    const initial = parseNumericInput(dcaInitial) || 0;
    const n = years * 12;
    let fv = initial * Math.pow(1 + r, n);
    fv += r > 0 ? monthly * ((Math.pow(1 + r, n) - 1) / r) : monthly * n;
    const totalContrib = initial + monthly * n;
    return { futureValue: fv, totalContrib, gain: fv - totalContrib };
  }, [dcaMonthly, dcaYears, dcaReturn, dcaInitial]);

  // Salary Converter
  const [salaryAnnual, setSalaryAnnual] = useState('75000');
  const [salaryHours, setSalaryHours] = useState('40');
  const salaryCalc = useMemo(() => {
    const annual = parseNumericInput(salaryAnnual) || 0;
    const hours = parseNumericInput(salaryHours) || 40;
    return {
      monthly: annual / 12,
      biweekly: annual / 26,
      weekly: annual / 52,
      hourly: annual / (hours * 52),
    };
  }, [salaryAnnual, salaryHours]);

  // Break-Even
  const [beFixed, setBeFixed] = useState('50000');
  const [bePrice, setBePrice] = useState('100');
  const [beVariable, setBeVariable] = useState('60');
  const beCalc = useMemo(() => {
    const fixed = parseNumericInput(beFixed) || 0;
    const price = parseNumericInput(bePrice) || 0;
    const variable = parseNumericInput(beVariable) || 0;
    const margin = price - variable;
    const units = margin > 0 ? Math.ceil(fixed / margin) : Infinity;
    return { units, revenue: isFinite(units) ? units * price : Infinity, margin };
  }, [beFixed, bePrice, beVariable]);

  // Tip Calculator
  const [tipBill, setTipBill] = useState('85');
  const [tipPct, setTipPct] = useState('20');
  const [tipPeople, setTipPeople] = useState('4');
  const tipCalc = useMemo(() => {
    const bill = parseNumericInput(tipBill) || 0;
    const pct = (parseNumericInput(tipPct) || 0) / 100;
    const people = Math.max(1, parseNumericInput(tipPeople) || 1);
    const tip = bill * pct;
    const total = bill + tip;
    return { tip, total, perPerson: total / people, tipPerPerson: tip / people };
  }, [tipBill, tipPct, tipPeople]);

  // Loan Comparison
  const [loanAmt, setLoanAmt] = useState('25000');
  const [loanRate1, setLoanRate1] = useState('5.5');
  const [loanTerm1, setLoanTerm1] = useState('60');
  const [loanRate2, setLoanRate2] = useState('7.5');
  const [loanTerm2, setLoanTerm2] = useState('72');
  const loanCompCalc = useMemo(() => {
    const p = parseNumericInput(loanAmt) || 0;
    const calcLoan = (ratePct: string, termMonths: string) => {
      const r = (parseNumericInput(ratePct) || 0) / 100 / 12;
      const n = parseNumericInput(termMonths) || 0;
      const pmt = r > 0 ? (p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1) : p / n;
      return { pmt, total: pmt * n, interest: pmt * n - p };
    };
    return { a: calcLoan(loanRate1, loanTerm1), b: calcLoan(loanRate2, loanTerm2) };
  }, [loanAmt, loanRate1, loanTerm1, loanRate2, loanTerm2]);

  // Rent Affordability
  const [rentIncome, setRentIncome] = useState('3800');
  const [rentDebts, setRentDebts] = useState('300');
  const [rentPct, setRentPct] = useState('30');
  const rentAffordCalc = useMemo(() => {
    const income = parseNumericInput(rentIncome) || 0;
    const debts = parseNumericInput(rentDebts) || 0;
    const pct = (parseNumericInput(rentPct) || 0) / 100;
    const maxRent = income * pct;
    return { maxRent, annual: maxRent * 12, leftOver: income - maxRent - debts };
  }, [rentIncome, rentDebts, rentPct]);

  // Cost of a Habit
  const [habitSpend, setHabitSpend] = useState('6');
  const [habitPerWeek, setHabitPerWeek] = useState('5');
  const [habitYears, setHabitYears] = useState('10');
  const [habitReturn, setHabitReturn] = useState('7');
  const habitCalc = useMemo(() => {
    const spend = parseNumericInput(habitSpend) || 0;
    const perWeek = parseNumericInput(habitPerWeek) || 0;
    const years = parseNumericInput(habitYears) || 0;
    const r = (parseNumericInput(habitReturn) || 0) / 100 / 12;
    const monthly = (spend * perWeek * 52) / 12;
    const n = years * 12;
    const invested = r > 0 ? monthly * ((Math.pow(1 + r, n) - 1) / r) : monthly * n;
    return { yearly: monthly * 12, spent: monthly * n, invested };
  }, [habitSpend, habitPerWeek, habitYears, habitReturn]);

  // Refinance Break-Even
  const [refiOld, setRefiOld] = useState('1850');
  const [refiNew, setRefiNew] = useState('1640');
  const [refiCosts, setRefiCosts] = useState('4500');
  const refiCalc = useMemo(() => {
    const saved = (parseNumericInput(refiOld) || 0) - (parseNumericInput(refiNew) || 0);
    const costs = parseNumericInput(refiCosts) || 0;
    const months = saved > 0 ? Math.ceil(costs / saved) : Infinity;
    return { saved, months, fiveYear: saved * 60 - costs };
  }, [refiOld, refiNew, refiCosts]);

  // Expense Ratio Drag
  const [erAmount, setErAmount] = useState('25000');
  const [erYears, setErYears] = useState('30');
  const [erReturn, setErReturn] = useState('7');
  const [erRatio, setErRatio] = useState('0.75');
  const erCalc = useMemo(() => {
    const amount = parseNumericInput(erAmount) || 0;
    const years = parseNumericInput(erYears) || 0;
    const ret = (parseNumericInput(erReturn) || 0) / 100;
    const ratio = (parseNumericInput(erRatio) || 0) / 100;
    const gross = amount * Math.pow(1 + ret, years);
    const net = amount * Math.pow(1 + Math.max(-0.99, ret - ratio), years);
    return { gross, net, cost: gross - net };
  }, [erAmount, erYears, erReturn, erRatio]);

  // Real Return After Inflation
  const [realAmount, setRealAmount] = useState('10000');
  const [realNominal, setRealNominal] = useState('7');
  const [realInflation, setRealInflation] = useState('3');
  const [realYears, setRealYears] = useState('20');
  const realCalc = useMemo(() => {
    const amount = parseNumericInput(realAmount) || 0;
    const nominal = (parseNumericInput(realNominal) || 0) / 100;
    const inflation = (parseNumericInput(realInflation) || 0) / 100;
    const years = parseNumericInput(realYears) || 0;
    const realRate = (1 + nominal) / (1 + inflation) - 1;
    return {
      realRate: realRate * 100,
      onPaper: amount * Math.pow(1 + nominal, years),
      inTodaysMoney: amount * Math.pow(1 + realRate, years),
    };
  }, [realAmount, realNominal, realInflation, realYears]);

  // Unit Price Compare
  const [unitPriceA, setUnitPriceA] = useState('4.99');
  const [unitSizeA, setUnitSizeA] = useState('12');
  const [unitPriceB, setUnitPriceB] = useState('7.49');
  const [unitSizeB, setUnitSizeB] = useState('20');
  const unitCalc = useMemo(() => {
    const sizeA = parseNumericInput(unitSizeA) || 0;
    const sizeB = parseNumericInput(unitSizeB) || 0;
    const a = sizeA > 0 ? (parseNumericInput(unitPriceA) || 0) / sizeA : Infinity;
    const b = sizeB > 0 ? (parseNumericInput(unitPriceB) || 0) / sizeB : Infinity;
    const cheaper = a === b ? 'Same price' : a < b ? 'Option A' : 'Option B';
    const gap = Math.abs(a - b) / Math.max(a, b);
    return { a, b, cheaper, gap: isFinite(gap) ? gap * 100 : 0 };
  }, [unitPriceA, unitSizeA, unitPriceB, unitSizeB]);

  // Finance It or Save Up
  const [buyPrice, setBuyPrice] = useState('1200');
  const [buyAPR, setBuyAPR] = useState('19.99');
  const [buyTerm, setBuyTerm] = useState('12');
  const [buySave, setBuySave] = useState('150');
  const buyCalc = useMemo(() => {
    const price = parseNumericInput(buyPrice) || 0;
    const r = (parseNumericInput(buyAPR) || 0) / 100 / 12;
    const n = parseNumericInput(buyTerm) || 0;
    const save = parseNumericInput(buySave) || 0;
    const payment = n > 0 ? (r > 0 ? (price * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1) : price / n) : 0;
    const total = payment * n;
    return {
      payment,
      interest: total - price,
      total,
      monthsToSave: save > 0 ? Math.ceil(price / save) : Infinity,
    };
  }, [buyPrice, buyAPR, buyTerm, buySave]);

  // Freelance Hourly Rate
  const [flTarget, setFlTarget] = useState('60000');
  const [flExpenses, setFlExpenses] = useState('6000');
  const [flTaxRate, setFlTaxRate] = useState('25');
  const [flWeeks, setFlWeeks] = useState('46');
  const [flHours, setFlHours] = useState('25');
  const flCalc = useMemo(() => {
    const target = parseNumericInput(flTarget) || 0;
    const expenses = parseNumericInput(flExpenses) || 0;
    const tax = Math.min(0.9, (parseNumericInput(flTaxRate) || 0) / 100);
    const weeks = parseNumericInput(flWeeks) || 0;
    const hours = parseNumericInput(flHours) || 0;
    const grossNeeded = (target + expenses) / (1 - tax);
    const billable = weeks * hours;
    return { grossNeeded, billable, rate: billable > 0 ? grossNeeded / billable : 0 };
  }, [flTarget, flExpenses, flTaxRate, flWeeks, flHours]);

  return (
    <div>
      <section className="page pb-12 pt-10 sm:pt-14">
        <h1>Calculators</h1>
        <p className="mt-4 max-w-text">
          Click one to open it. They come filled in with example numbers, so type
          over those with yours. The math runs in your browser and what you type
          isn't sent to us. If an answer looks off,{' '}
          <a
            href="https://github.com/MeridianAlgo/meridianalgo.org/blob/main/src/pages/ToolsPage.tsx"
            target="_blank"
            rel="noopener noreferrer"
            className="link"
          >
            here's the code
          </a>
          , and please <Link to="/contact" className="link">tell us</Link>.
        </p>
        <p className="mt-4 max-w-text text-quiet">
          These are estimates for learning with. They aren't financial advice.
        </p>
      </section>

      <div className="page pb-20">
        <div className="space-y-14">
          <section id="budget-cash-flow" className="row scroll-mt-6">
            <h2>Budgeting</h2>
            <div className="grid items-start gap-x-12 md:grid-cols-2 2xl:grid-cols-3">
              <CollapsibleTool
                title="50/30/20 budget"
                description="Half on needs, 30% on wants, 20% saved. Change the split if yours is different."
              >
                <div className="space-y-4">
                  <div>
                    <label htmlFor="income" className="lbl mb-1 block">Monthly income</label>
                    <input id="income" type="number" value={income} onChange={e => setIncome(e.target.value)}
                      className="field" />
                  </div>
                  <div className="grid grid-cols-3 items-end gap-4">
                    <div>
                      <label htmlFor="needs" className="lbl mb-1 block">Needs %</label>
                      <input id="needs" type="number" value={needs} onChange={e => setNeeds(e.target.value)}
                        className="field" />
                    </div>
                    <div>
                      <label htmlFor="wants" className="lbl mb-1 block">Wants %</label>
                      <input id="wants" type="number" value={wants} onChange={e => setWants(e.target.value)}
                        className="field" />
                    </div>
                    <div>
                      <label htmlFor="savings" className="lbl mb-1 block">Savings %</label>
                      <input id="savings" type="number" value={savings} onChange={e => setSavings(e.target.value)}
                        className="field" />
                    </div>
                  </div>
                  <p className={`lbl ${budgetCalc.balanced ? '' : 'text-cost'}`}>
                    {budgetCalc.balanced ? 'Adds up to 100%.' : 'These need to add up to 100%.'}
                  </p>
                  <div className="mt-4 grid grid-cols-3 items-end gap-3">
                    <div className="result">
                      <p className="lbl mb-1">Needs</p>
                      <p className="fig font-semibold">{formatCurrency(budgetCalc.needsAmt)}</p>
                    </div>
                    <div className="result">
                      <p className="lbl mb-1">Wants</p>
                      <p className="fig font-semibold">{formatCurrency(budgetCalc.wantsAmt)}</p>
                    </div>
                    <div className="result">
                      <p className="lbl mb-1">Savings</p>
                      <p className="fig font-semibold">{formatCurrency(budgetCalc.savingsAmt)}</p>
                    </div>
                  </div>
                </div>
              </CollapsibleTool>

              <CollapsibleTool
                title="Emergency fund"
                description="How big it should be, and how far off you are."
              >
                <div className="space-y-4">
                  <div>
                    <label htmlFor="monthlyExpenses" className="lbl mb-1 block">Monthly expenses</label>
                    <input id="monthlyExpenses" type="number" value={monthlyExpenses} onChange={e => setMonthlyExpenses(e.target.value)}
                      className="field" />
                  </div>
                  <div>
                    <label htmlFor="coverageMonths" className="lbl mb-1 block">Months of coverage</label>
                    <input id="coverageMonths" type="number" value={coverageMonths} onChange={e => setCoverageMonths(e.target.value)}
                      className="field" />
                  </div>
                  <div>
                    <label htmlFor="emergencySavings" className="lbl mb-1 block">Current savings</label>
                    <input id="emergencySavings" type="number" value={emergencySavings} onChange={e => setEmergencySavings(e.target.value)}
                      className="field" />
                  </div>
                  <div className="result">
                    <p className="lbl mb-2">Target fund</p>
                    <p className="fig mb-2 text-3xl font-semibold">{formatCurrency(emergencyCalc.target)}</p>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-cost">Gap: {formatCurrency(emergencyCalc.gap)}</span>
                      <span className="text-quiet">{emergencyCalc.monthsCovered.toFixed(1)} months ready</span>
                    </div>
                  </div>
                </div>
              </CollapsibleTool>

              <CollapsibleTool
                title="Rent affordability"
                description="The most rent your income supports. Landlords often use 30%."
              >
                <div className="space-y-4">
                  <div>
                    <label htmlFor="rentIncome" className="lbl mb-1 block">Gross monthly income</label>
                    <input id="rentIncome" type="number" value={rentIncome} onChange={e => setRentIncome(e.target.value)}
                      className="field" />
                  </div>
                  <div className="grid grid-cols-2 items-end gap-4">
                    <div>
                      <label htmlFor="rentDebts" className="lbl mb-1 block">Other monthly debts</label>
                      <input id="rentDebts" type="number" value={rentDebts} onChange={e => setRentDebts(e.target.value)}
                        className="field" />
                    </div>
                    <div>
                      <label htmlFor="rentPct" className="lbl mb-1 block">Rent share %</label>
                      <input id="rentPct" type="number" value={rentPct} onChange={e => setRentPct(e.target.value)}
                        className="field" />
                    </div>
                  </div>
                  <div className="result">
                    <p className="lbl mb-2">Max rent</p>
                    <p className="fig text-2xl font-semibold">{formatCurrency(rentAffordCalc.maxRent)}</p>
                    <p className="lbl mt-1">{formatCurrency(rentAffordCalc.annual)} a year</p>
                  </div>
                  <div className="result">
                    <p className="lbl mb-1">Left for everything else</p>
                    <p className={`fig text-lg font-semibold ${rentAffordCalc.leftOver >= 0 ? '' : 'text-cost'}`}>
                      {formatCurrency(rentAffordCalc.leftOver)}
                    </p>
                  </div>
                </div>
              </CollapsibleTool>

              <CollapsibleTool
                title="Cost of a habit"
                description="What a small regular spend adds up to over the years."
              >
                <div className="space-y-4">
                  <div className="grid grid-cols-2 items-end gap-4">
                    <div>
                      <label htmlFor="habitSpend" className="lbl mb-1 block">Cost each time</label>
                      <input id="habitSpend" type="number" value={habitSpend} onChange={e => setHabitSpend(e.target.value)}
                        className="field" />
                    </div>
                    <div>
                      <label htmlFor="habitPerWeek" className="lbl mb-1 block">Times per week</label>
                      <input id="habitPerWeek" type="number" value={habitPerWeek} onChange={e => setHabitPerWeek(e.target.value)}
                        className="field" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 items-end gap-4">
                    <div>
                      <label htmlFor="habitYears" className="lbl mb-1 block">Years</label>
                      <input id="habitYears" type="number" value={habitYears} onChange={e => setHabitYears(e.target.value)}
                        className="field" />
                    </div>
                    <div>
                      <label htmlFor="habitReturn" className="lbl mb-1 block">If invested %</label>
                      <input id="habitReturn" type="number" value={habitReturn} onChange={e => setHabitReturn(e.target.value)}
                        className="field" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 items-end gap-3">
                    <div className="result">
                      <p className="lbl mb-1">Per year</p>
                      <p className="fig text-lg font-semibold">{formatCurrency(habitCalc.yearly)}</p>
                    </div>
                    <div className="result">
                      <p className="lbl mb-1">Total spent</p>
                      <p className="fig text-lg font-semibold text-cost">{formatCurrency(habitCalc.spent)}</p>
                    </div>
                  </div>
                  <div className="result">
                    <p className="lbl mb-2">If invested instead</p>
                    <p className="fig text-2xl font-semibold">{formatCurrency(habitCalc.invested)}</p>
                  </div>
                </div>
              </CollapsibleTool>

            </div>
          </section>

          <section id="saving-investing" className="row scroll-mt-6">
            <h2>Saving and investing</h2>
            <div className="grid items-start gap-x-12 md:grid-cols-2 2xl:grid-cols-3">
              <CollapsibleTool
                title="Compound interest"
                description="A starting amount plus a monthly deposit, compounded monthly."
              >
                <div className="space-y-4">
                  <div>
                    <label htmlFor="compoundInitial" className="lbl mb-1 block">Starting amount</label>
                    <input id="compoundInitial" type="number" value={compoundInitial} onChange={e => setCompoundInitial(e.target.value)}
                      className="field" />
                  </div>
                  <div className="grid grid-cols-2 items-end gap-4">
                    <div>
                      <label htmlFor="compoundMonthly" className="lbl mb-1 block">Monthly deposit</label>
                      <input id="compoundMonthly" type="number" value={compoundMonthly} onChange={e => setCompoundMonthly(e.target.value)}
                        className="field" />
                    </div>
                    <div>
                      <label htmlFor="compoundYears" className="lbl mb-1 block">Years</label>
                      <input id="compoundYears" type="number" value={compoundYears} onChange={e => setCompoundYears(e.target.value)}
                        className="field" />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="compoundRate" className="lbl mb-1 block">Return %</label>
                    <input id="compoundRate" type="number" value={compoundRate} onChange={e => setCompoundRate(e.target.value)}
                      className="field" />
                  </div>
                  <div className="result">
                    <p className="lbl mb-2">Future value</p>
                    <p className="fig text-2xl font-semibold">{formatCurrency(compoundCalc.futureValue)}</p>
                  </div>
                </div>
              </CollapsibleTool>

              <CollapsibleTool
                title="Roth vs traditional IRA"
                description="Assumes the same tax rate now and in retirement, which is why they come out level."
              >
                <div className="space-y-4">
                  <div>
                    <label htmlFor="iraContribution" className="lbl mb-1 block">Annual contribution</label>
                    <input id="iraContribution" type="number" value={iraContribution} onChange={e => setIraContribution(e.target.value)}
                      className="field" />
                  </div>
                  <div className="grid grid-cols-3 items-end gap-3">
                    <div>
                      <label htmlFor="iraTaxRate" className="lbl mb-1 block">Tax rate %</label>
                      <input id="iraTaxRate" type="number" value={iraTaxRate} onChange={e => setIraTaxRate(e.target.value)}
                        className="field" />
                    </div>
                    <div>
                      <label htmlFor="iraYears" className="lbl mb-1 block">Years</label>
                      <input id="iraYears" type="number" value={iraYears} onChange={e => setIraYears(e.target.value)}
                        className="field" />
                    </div>
                    <div>
                      <label htmlFor="iraReturn" className="lbl mb-1 block">Return %</label>
                      <input id="iraReturn" type="number" value={iraReturn} onChange={e => setIraReturn(e.target.value)}
                        className="field" />
                    </div>
                  </div>
                  <div className="result">
                    <p className="lbl mb-2">Roth advantage</p>
                    <p className="fig text-2xl font-semibold">{formatCurrency(Math.abs(iraCalc.difference))}</p>
                  </div>
                </div>
              </CollapsibleTool>

              <CollapsibleTool
                title="Rule of 72"
                description="Roughly how long money takes to double."
              >
                <div className="space-y-4">
                  <div>
                    <label htmlFor="ruleRate" className="lbl mb-1 block">Annual return %</label>
                    <input id="ruleRate" type="number" value={ruleRate} onChange={e => setRuleRate(e.target.value)}
                      className="field" />
                  </div>
                  <div className="result">
                    <p className="lbl mb-2">Years to double</p>
                    <p className="fig text-3xl font-semibold">{ruleCalc.years}</p>
                    <p className="lbl mt-2">{ruleCalc.months !== Infinity ? `About ${ruleCalc.months} months` : 'Never, at that rate'}</p>
                  </div>
                </div>
              </CollapsibleTool>

              <CollapsibleTool
                title="401(k) match"
                description="Match % means the share of your own contribution your employer adds."
              >
                <div className="space-y-4">
                  <div>
                    <label htmlFor="k401Salary" className="lbl mb-1 block">Annual salary</label>
                    <input id="k401Salary" type="number" value={k401Salary} onChange={e => setK401Salary(e.target.value)}
                      className="field" />
                  </div>
                  <div className="grid grid-cols-2 items-end gap-4">
                    <div>
                      <label htmlFor="k401Contribution" className="lbl mb-1 block">Your contribution %</label>
                      <input id="k401Contribution" type="number" value={k401Contribution} onChange={e => setK401Contribution(e.target.value)}
                        className="field" />
                    </div>
                    <div>
                      <label htmlFor="k401Match" className="lbl mb-1 block">Match %</label>
                      <input id="k401Match" type="number" value={k401Match} onChange={e => setK401Match(e.target.value)}
                        className="field" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 items-end gap-4">
                    <div>
                      <label htmlFor="k401Years" className="lbl mb-1 block">Years</label>
                      <input id="k401Years" type="number" value={k401Years} onChange={e => setK401Years(e.target.value)}
                        className="field" />
                    </div>
                    <div>
                      <label htmlFor="k401Return" className="lbl mb-1 block">Return %</label>
                      <input id="k401Return" type="number" value={k401Return} onChange={e => setK401Return(e.target.value)}
                        className="field" />
                    </div>
                  </div>
                  <div className="result">
                    <p className="lbl mb-2">Value at retirement</p>
                    <p className="fig text-2xl font-semibold text-quiet">{formatCurrency(k401Calc.futureValue)}</p>
                    <p className="lbl mt-1">based on {formatCurrency(k401Calc.annualMatch)}/yr match</p>
                  </div>
                </div>
              </CollapsibleTool>
            </div>
          </section>

          <section id="debt-loans" className="row scroll-mt-6">
            <h2>Debt and loans</h2>
            <div className="grid items-start gap-x-12 md:grid-cols-2 2xl:grid-cols-3">
              <CollapsibleTool
                title="Debt payoff"
                description="How long it takes, and what paying extra each month does."
              >
                <div className="space-y-4">
                  <div className="grid grid-cols-2 items-end gap-4">
                    <div>
                      <label htmlFor="debtBalance" className="lbl mb-1 block">Balance</label>
                      <input id="debtBalance" type="number" value={debtBalance} onChange={e => setDebtBalance(e.target.value)}
                        className="field" />
                    </div>
                    <div>
                      <label htmlFor="debtAPR" className="lbl mb-1 block">APR %</label>
                      <input id="debtAPR" type="number" value={debtAPR} onChange={e => setDebtAPR(e.target.value)}
                        className="field" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 items-end gap-4">
                    <div>
                      <label htmlFor="debtMinPay" className="lbl mb-1 block">Minimum payment</label>
                      <input id="debtMinPay" type="number" value={debtMinPay} onChange={e => setDebtMinPay(e.target.value)}
                        className="field" />
                    </div>
                    <div>
                      <label htmlFor="debtExtra" className="lbl mb-1 block">Extra payment</label>
                      <input id="debtExtra" type="number" value={debtExtra} onChange={e => setDebtExtra(e.target.value)}
                        className="field" />
                    </div>
                  </div>
                  <div className="result">
                    <p className="lbl mb-2">Time to payoff</p>
                    <p className="fig text-2xl font-semibold">{debtCalc.months} months</p>
                    <p className="lbl mt-1">Total paid: {formatCurrency(debtCalc.totalPaid)}</p>
                  </div>
                </div>
              </CollapsibleTool>

              <CollapsibleTool
                title="Mortgage affordability"
                description="30-year loan, using the 28/36 rule lenders start from. Leaves out property tax and insurance."
              >
                <div className="space-y-4">
                  <div>
                    <label htmlFor="annualIncome" className="lbl mb-1 block">Annual income</label>
                    <input id="annualIncome" type="number" value={annualIncome} onChange={e => setAnnualIncome(e.target.value)}
                      className="field" />
                  </div>
                  <div className="grid grid-cols-2 items-end gap-4">
                    <div>
                      <label htmlFor="monthlyDebt" className="lbl mb-1 block">Monthly debt payments</label>
                      <input id="monthlyDebt" type="number" value={monthlyDebt} onChange={e => setMonthlyDebt(e.target.value)}
                        className="field" />
                    </div>
                    <div>
                      <label htmlFor="downPayment" className="lbl mb-1 block">Down payment</label>
                      <input id="downPayment" type="number" value={downPayment} onChange={e => setDownPayment(e.target.value)}
                        className="field" />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="mortgageRate" className="lbl mb-1 block">Interest rate %</label>
                    <input id="mortgageRate" type="number" value={mortgageRate} onChange={e => setMortgageRate(e.target.value)}
                      className="field" />
                  </div>
                  <div className="result">
                    <p className="lbl mb-2">Max home price</p>
                    <p className="fig text-2xl font-semibold">{formatCurrency(mortgageCalc.homePrice)}</p>
                  </div>
                </div>
              </CollapsibleTool>

              <CollapsibleTool
                title="Car affordability"
                description="Keeps the payment under 15% of your income before tax."
              >
                <div className="space-y-4">
                  <div>
                    <label htmlFor="carIncome" className="lbl mb-1 block">Yearly income</label>
                    <input id="carIncome" type="number" value={carIncome} onChange={e => setCarIncome(e.target.value)}
                      className="field" />
                  </div>
                  <div className="grid grid-cols-2 items-end gap-4">
                    <div>
                      <label htmlFor="carDownPayment" className="lbl mb-1 block">Down payment</label>
                      <input id="carDownPayment" type="number" value={carDownPayment} onChange={e => setCarDownPayment(e.target.value)}
                        className="field" />
                    </div>
                    <div>
                      <label htmlFor="carLoanRate" className="lbl mb-1 block">Loan rate %</label>
                      <input id="carLoanRate" type="number" value={carLoanRate} onChange={e => setCarLoanRate(e.target.value)}
                        className="field" />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="carLoanTerm" className="lbl mb-1 block">Loan term (months)</label>
                    <input id="carLoanTerm" type="number" value={carLoanTerm} onChange={e => setCarLoanTerm(e.target.value)}
                      className="field" />
                  </div>
                  <div className="result">
                    <p className="lbl mb-2">Max car price</p>
                    <p className="fig text-2xl font-semibold">{formatCurrency(carCalc.maxCarPrice)}</p>
                  </div>
                </div>
              </CollapsibleTool>

              <CollapsibleTool
                title="Refinance break-even"
                description="How long until the lower payment covers the closing costs."
              >
                <div className="space-y-4">
                  <div className="grid grid-cols-2 items-end gap-4">
                    <div>
                      <label htmlFor="refiOld" className="lbl mb-1 block">Current payment</label>
                      <input id="refiOld" type="number" value={refiOld} onChange={e => setRefiOld(e.target.value)}
                        className="field" />
                    </div>
                    <div>
                      <label htmlFor="refiNew" className="lbl mb-1 block">New payment</label>
                      <input id="refiNew" type="number" value={refiNew} onChange={e => setRefiNew(e.target.value)}
                        className="field" />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="refiCosts" className="lbl mb-1 block">Closing costs</label>
                    <input id="refiCosts" type="number" value={refiCosts} onChange={e => setRefiCosts(e.target.value)}
                      className="field" />
                  </div>
                  <div className="result">
                    <p className="lbl mb-2">Break-even</p>
                    <p className="fig text-2xl font-semibold">
                      {isFinite(refiCalc.months) ? `${refiCalc.months} months` : 'Never'}
                    </p>
                    <p className="lbl mt-1">{formatCurrency(refiCalc.saved)} saved each month</p>
                  </div>
                  <div className="result">
                    <p className="lbl mb-1">Net after 5 years</p>
                    <p className={`fig text-lg font-semibold ${refiCalc.fiveYear >= 0 ? '' : 'text-cost'}`}>
                      {formatCurrency(refiCalc.fiveYear)}
                    </p>
                  </div>
                </div>
              </CollapsibleTool>

            </div>
          </section>

          <section id="income-benefits" className="row scroll-mt-6">
            <h2>Paychecks</h2>
            <div className="grid items-start gap-x-12 md:grid-cols-2 2xl:grid-cols-3">
              <CollapsibleTool
                title="Take-home pay"
                description="Federal, state, FICA at 7.65%, and your 401(k)."
              >
                <div className="space-y-4">
                  <div>
                    <label htmlFor="paycheckGross" className="lbl mb-1 block">Gross pay (monthly)</label>
                    <input id="paycheckGross" type="number" value={paycheckGross} onChange={e => setPaycheckGross(e.target.value)}
                      className="field" />
                  </div>
                  <div className="grid grid-cols-3 items-end gap-3">
                    <div>
                      <label htmlFor="paycheckFederal" className="lbl mb-1 block">Federal tax %</label>
                      <input id="paycheckFederal" type="number" value={paycheckFederal} onChange={e => setPaycheckFederal(e.target.value)}
                        className="field" />
                    </div>
                    <div>
                      <label htmlFor="paycheckState" className="lbl mb-1 block">State %</label>
                      <input id="paycheckState" type="number" value={paycheckState} onChange={e => setPaycheckState(e.target.value)}
                        className="field" />
                    </div>
                    <div>
                      <label htmlFor="paycheck401k" className="lbl mb-1 block">401(k) %</label>
                      <input id="paycheck401k" type="number" value={paycheck401k} onChange={e => setPaycheck401k(e.target.value)}
                        className="field" />
                    </div>
                  </div>
                  <div className="result">
                    <p className="lbl mb-2">Take-home pay</p>
                    <p className="fig text-2xl font-semibold">{formatCurrency(paycheckCalc.netPay)}</p>
                  </div>
                </div>
              </CollapsibleTool>

              <CollapsibleTool
                title="HSA savings"
                description="Growth on a health savings account, and the tax you skip."
              >
                <div className="space-y-4">
                  <div>
                    <label htmlFor="hsaContribution" className="lbl mb-1 block">Annual contribution</label>
                    <input id="hsaContribution" type="number" value={hsaContribution} onChange={e => setHsaContribution(e.target.value)}
                      className="field" />
                  </div>
                  <div className="grid grid-cols-3 items-end gap-3">
                    <div>
                      <label htmlFor="hsaTaxRate" className="lbl mb-1 block">Tax rate %</label>
                      <input id="hsaTaxRate" type="number" value={hsaTaxRate} onChange={e => setHsaTaxRate(e.target.value)}
                        className="field" />
                    </div>
                    <div>
                      <label htmlFor="hsaYears" className="lbl mb-1 block">Years</label>
                      <input id="hsaYears" type="number" value={hsaYears} onChange={e => setHsaYears(e.target.value)}
                        className="field" />
                    </div>
                    <div>
                      <label htmlFor="hsaReturn" className="lbl mb-1 block">Return %</label>
                      <input id="hsaReturn" type="number" value={hsaReturn} onChange={e => setHsaReturn(e.target.value)}
                        className="field" />
                    </div>
                  </div>
                  <div className="result">
                    <p className="lbl mb-2">HSA value</p>
                    <p className="fig text-2xl font-semibold">{formatCurrency(hsaCalc.futureValue)}</p>
                    <p className="lbl mt-1">Tax savings: {formatCurrency(hsaCalc.taxSavings)}/yr</p>
                  </div>
                </div>
              </CollapsibleTool>
            </div>
          </section>

          {/* More tools section */}


          <section id="advanced-planning" className="row scroll-mt-6">
            <h2>Longer-term</h2>
            <div className="grid items-start gap-x-12 md:grid-cols-2 2xl:grid-cols-3">
              <CollapsibleTool
                title="FIRE number"
                description="Financial independence, retire early: 25 times what you spend in a year."
              >
                <div className="space-y-4">
                  <div>
                    <label htmlFor="fireAnnualExpenses" className="lbl mb-1 block">Annual expenses in retirement</label>
                    <input id="fireAnnualExpenses" type="number" value={fireAnnualExpenses} onChange={e => setFireAnnualExpenses(e.target.value)}
                      className="field" />
                  </div>
                  <div>
                    <label htmlFor="fireCurrentSavings" className="lbl mb-1 block">Current savings</label>
                    <input id="fireCurrentSavings" type="number" value={fireCurrentSavings} onChange={e => setFireCurrentSavings(e.target.value)}
                      className="field" />
                  </div>
                  <div className="grid grid-cols-2 items-end gap-4">
                    <div>
                      <label htmlFor="fireMonthlySavings" className="lbl mb-1 block">Saved per month</label>
                      <input id="fireMonthlySavings" type="number" value={fireMonthlySavings} onChange={e => setFireMonthlySavings(e.target.value)}
                        className="field" />
                    </div>
                    <div>
                      <label htmlFor="fireReturnRate" className="lbl mb-1 block">Return %</label>
                      <input id="fireReturnRate" type="number" value={fireReturnRate} onChange={e => setFireReturnRate(e.target.value)}
                        className="field" />
                    </div>
                  </div>
                  <div className="result">
                    <p className="lbl mb-2">FIRE number</p>
                    <p className="fig text-2xl font-semibold">{formatCurrency(fireCalc.fireNumber)}</p>
                    <p className="mt-1 text-sm">{fireCalc.yearsToFire.toFixed(1)} years to goal</p>
                  </div>
                </div>
              </CollapsibleTool>

              <CollapsibleTool
                title="Rent vs buy"
                description="Cash spent only: 20% down, a rough mortgage payment, 1% a year on upkeep. It ignores the equity you build, so it leans toward renting."
              >
                <div className="space-y-4">
                  <div>
                    <label htmlFor="rentMonthly" className="lbl mb-1 block">Monthly rent</label>
                    <input id="rentMonthly" type="number" value={rentMonthly} onChange={e => setRentMonthly(e.target.value)}
                      className="field" />
                  </div>
                  <div>
                    <label htmlFor="homePrice" className="lbl mb-1 block">Home price</label>
                    <input id="homePrice" type="number" value={homePrice} onChange={e => setHomePrice(e.target.value)}
                      className="field" />
                  </div>
                  <div>
                    <label htmlFor="rentVsBuyYears" className="lbl mb-1 block">Years to compare</label>
                    <input id="rentVsBuyYears" type="number" value={rentVsBuyYears} onChange={e => setRentVsBuyYears(e.target.value)}
                      className="field" />
                  </div>
                  <div className="result">
                    <p className="lbl mb-2">Result</p>
                    <p className="fig text-xl font-semibold">{rentVsBuyCalc.difference > 0 ? "Renting costs less" : "Buying costs less"}</p>
                    <p className="lbl mt-1">Difference: {formatCurrency(Math.abs(rentVsBuyCalc.difference))}</p>
                  </div>
                </div>
              </CollapsibleTool>

              <CollapsibleTool
                title="Student loan payoff"
                description="Months left at the payment you make now."
              >
                <div className="space-y-4">
                  <div>
                    <label htmlFor="studentLoanBalance" className="lbl mb-1 block">Loan balance</label>
                    <input id="studentLoanBalance" type="number" value={studentLoanBalance} onChange={e => setStudentLoanBalance(e.target.value)}
                      className="field" />
                  </div>
                  <div className="grid grid-cols-2 items-end gap-4">
                    <div>
                      <label htmlFor="studentLoanRate" className="lbl mb-1 block">Return %</label>
                      <input id="studentLoanRate" type="number" value={studentLoanRate} onChange={e => setStudentLoanRate(e.target.value)}
                        className="field" />
                    </div>
                    <div>
                      <label htmlFor="studentLoanPayment" className="lbl mb-1 block">Monthly payment</label>
                      <input id="studentLoanPayment" type="number" value={studentLoanPayment} onChange={e => setStudentLoanPayment(e.target.value)}
                        className="field" />
                    </div>
                  </div>
                  <div className="result">
                    <p className="lbl mb-2">Time to payoff</p>
                    <p className="fig text-2xl font-semibold">{studentLoanCalc.years.toFixed(1)} years</p>
                    <p className="lbl mt-1">Total interest: {formatCurrency(studentLoanCalc.totalInterest)}</p>
                  </div>
                </div>
              </CollapsibleTool>
            </div>
          </section>

          <section id="more-calculators" className="row scroll-mt-6">
            <h2>Taxes, college and the rest</h2>
            <div className="grid items-start gap-x-12 md:grid-cols-2 2xl:grid-cols-3">
              <CollapsibleTool
                title="Credit card payoff"
                description="Months left and the interest, if you stop adding to the card."
              >
                <div className="space-y-4">
                  <div>
                    <label htmlFor="ccBalance" className="lbl mb-1 block">Balance</label>
                    <input id="ccBalance" type="number" value={ccBalance} onChange={e => setCcBalance(e.target.value)}
                      className="field" />
                  </div>
                  <div className="grid grid-cols-2 items-end gap-4">
                    <div>
                      <label htmlFor="ccAPR" className="lbl mb-1 block">APR %</label>
                      <input id="ccAPR" type="number" value={ccAPR} onChange={e => setCcAPR(e.target.value)}
                        className="field" />
                    </div>
                    <div>
                      <label htmlFor="ccPayment" className="lbl mb-1 block">Monthly payment</label>
                      <input id="ccPayment" type="number" value={ccPayment} onChange={e => setCcPayment(e.target.value)}
                        className="field" />
                    </div>
                  </div>
                  <div className="result">
                    <p className="lbl mb-2">Time to payoff</p>
                    <p className="fig text-2xl font-semibold">{ccCalc.months} months</p>
                    <p className="lbl mt-1">Total interest: {formatCurrency(ccCalc.totalInterest)}</p>
                  </div>
                </div>
              </CollapsibleTool>

              <CollapsibleTool
                title="Retirement withdrawals"
                description="What a pot of savings pays you each year at a given withdrawal rate."
              >
                <div className="space-y-4">
                  <div>
                    <label htmlFor="retirementBalance" className="lbl mb-1 block">Portfolio balance</label>
                    <input id="retirementBalance" type="number" value={retirementBalance} onChange={e => setRetirementBalance(e.target.value)}
                      className="field" />
                  </div>
                  <div>
                    <label htmlFor="retirementWithdrawal" className="lbl mb-1 block">Withdrawal rate %</label>
                    <input id="retirementWithdrawal" type="number" value={retirementWithdrawal} onChange={e => setRetirementWithdrawal(e.target.value)}
                      className="field" />
                  </div>
                  <div className="result">
                    <p className="lbl mb-2">Monthly income</p>
                    <p className="fig text-2xl font-semibold">{formatCurrency(retirementCalc.monthlyIncome)}</p>
                    <p className="lbl mt-1">{formatCurrency(retirementCalc.annualIncome)}/year</p>
                  </div>
                </div>
              </CollapsibleTool>

              <CollapsibleTool
                title="Federal income tax"
                description="Single filer, 2026 brackets. No credits, no state tax."
              >
                <div className="space-y-4">
                  <div>
                    <label htmlFor="taxIncome" className="lbl mb-1 block">Income before the deduction</label>
                    <input id="taxIncome" type="number" value={taxIncome} onChange={e => setTaxIncome(e.target.value)}
                      className="field" />
                  </div>
                  <div>
                    <label htmlFor="taxDeductions" className="lbl mb-1 block">Standard deduction</label>
                    <input id="taxDeductions" type="number" value={taxDeductions} onChange={e => setTaxDeductions(e.target.value)}
                      className="field" />
                  </div>
                  <div className="result">
                    <p className="lbl mb-2">Estimated tax</p>
                    <p className="fig text-2xl font-semibold">{formatCurrency(taxCalc.tax)}</p>
                    <p className="lbl mt-1">Effective rate: {taxCalc.effectiveRate.toFixed(1)}%</p>
                  </div>
                </div>
              </CollapsibleTool>

              <CollapsibleTool
                title="Capital gains tax"
                description="Selling before a year versus after. Single filer, 2026 rates, no state tax."
              >
                <div className="space-y-4">
                  <div className="grid grid-cols-2 items-end gap-3">
                    <div>
                      <label htmlFor="cgBuy" className="lbl mb-1 block">Buy price</label>
                      <input id="cgBuy" type="number" value={cgBuy} onChange={e => setCgBuy(e.target.value)}
                        className="field" />
                    </div>
                    <div>
                      <label htmlFor="cgSell" className="lbl mb-1 block">Sell price</label>
                      <input id="cgSell" type="number" value={cgSell} onChange={e => setCgSell(e.target.value)}
                        className="field" />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="cgIncome" className="lbl mb-1 block">Taxable income</label>
                    <input id="cgIncome" type="number" value={cgIncome} onChange={e => setCgIncome(e.target.value)}
                      className="field" />
                  </div>
                  <div className="result">
                    <p className="lbl mb-1">Gain</p>
                    <p className="fig text-lg font-semibold">{formatCurrency(cgCalc.gain)}</p>
                  </div>
                  <div className="grid grid-cols-2 items-end gap-3">
                    <div className="result">
                      <p className="lbl mb-1">Short-term ({cgCalc.stRate.toFixed(0)}%)</p>
                      <p className="fig text-base font-semibold text-cost">{formatCurrency(cgCalc.stTax)}</p>
                    </div>
                    <div className="result">
                      <p className="lbl mb-1">Long-term ({cgCalc.ltRate.toFixed(0)}%)</p>
                      <p className="fig text-base font-semibold">{formatCurrency(cgCalc.ltTax)}</p>
                    </div>
                  </div>
                  <p className="lbl">Save {formatCurrency(cgCalc.savings)} by holding &gt;1 year</p>
                </div>
              </CollapsibleTool>

              <CollapsibleTool
                title="College savings (529)"
                description="Assumes college costs rise 4% a year."
              >
                <div className="space-y-4">
                  <div className="grid grid-cols-2 items-end gap-4">
                    <div>
                      <label htmlFor="collegeCost" className="lbl mb-1 block">Cost today</label>
                      <input id="collegeCost" type="number" value={collegeCost} onChange={e => setCollegeCost(e.target.value)}
                        className="field" />
                    </div>
                    <div>
                      <label htmlFor="collegeYears" className="lbl mb-1 block">Years</label>
                      <input id="collegeYears" type="number" value={collegeYears} onChange={e => setCollegeYears(e.target.value)}
                        className="field" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 items-end gap-4">
                    <div>
                      <label htmlFor="collegeSavings" className="lbl mb-1 block">Saved so far</label>
                      <input id="collegeSavings" type="number" value={collegeSavings} onChange={e => setCollegeSavings(e.target.value)}
                        className="field" />
                    </div>
                    <div>
                      <label htmlFor="collegeMonthly" className="lbl mb-1 block">Monthly deposit</label>
                      <input id="collegeMonthly" type="number" value={collegeMonthly} onChange={e => setCollegeMonthly(e.target.value)}
                        className="field" />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="collegeReturn" className="lbl mb-1 block">Return %</label>
                    <input id="collegeReturn" type="number" value={collegeReturn} onChange={e => setCollegeReturn(e.target.value)}
                      className="field" />
                  </div>
                  <div className="result">
                    <p className="lbl mb-2">Projected value</p>
                    <p className="fig text-2xl font-semibold">{formatCurrency(collegeCalc.future)}</p>
                    <p className="lbl mt-1">Gap: {formatCurrency(collegeCalc.gap)}</p>
                  </div>
                </div>
              </CollapsibleTool>
            </div>
          </section>
          <section id="everyday-tools" className="row scroll-mt-6">
            <h2>Everyday</h2>
            <div className="grid items-start gap-x-12 md:grid-cols-2 2xl:grid-cols-3">

              <CollapsibleTool
                title="Net worth"
                description="What you own minus what you owe."
              >
                <div className="space-y-4">
                  <div>
                    <label htmlFor="totalAssets" className="lbl mb-1 block">Total assets</label>
                    <input id="totalAssets" type="number" value={totalAssets} onChange={e => setTotalAssets(e.target.value)}
                      className="field" />
                  </div>
                  <div>
                    <label htmlFor="totalLiabilities" className="lbl mb-1 block">Total liabilities</label>
                    <input id="totalLiabilities" type="number" value={totalLiabilities} onChange={e => setTotalLiabilities(e.target.value)}
                      className="field" />
                  </div>
                  <div className="result">
                    <p className="lbl mb-2">Net worth</p>
                    <p className={`fig text-2xl font-semibold ${(parseFloat(totalAssets) || 0) - (parseFloat(totalLiabilities) || 0) >= 0 ? '' : 'text-cost'}`}>
                      {formatCurrency(netWorthCalc.netWorth)}
                    </p>
                    <p className="lbl mt-1">Assets to debt: {netWorthCalc.ratio}</p>
                  </div>
                </div>
              </CollapsibleTool>

              <CollapsibleTool
                title="Savings goal"
                description="How long until you get there."
              >
                <div className="space-y-4">
                  <div className="grid grid-cols-2 items-end gap-3">
                    <div>
                      <label htmlFor="goalTarget" className="lbl mb-1 block">Target</label>
                      <input id="goalTarget" type="number" value={goalTarget} onChange={e => setGoalTarget(e.target.value)}
                        className="field" />
                    </div>
                    <div>
                      <label htmlFor="goalCurrent" className="lbl mb-1 block">Saved so far</label>
                      <input id="goalCurrent" type="number" value={goalCurrent} onChange={e => setGoalCurrent(e.target.value)}
                        className="field" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 items-end gap-3">
                    <div>
                      <label htmlFor="goalMonthly" className="lbl mb-1 block">Monthly deposit</label>
                      <input id="goalMonthly" type="number" value={goalMonthly} onChange={e => setGoalMonthly(e.target.value)}
                        className="field" />
                    </div>
                    <div>
                      <label htmlFor="goalRate" className="lbl mb-1 block">Return %</label>
                      <input id="goalRate" type="number" value={goalRate} onChange={e => setGoalRate(e.target.value)}
                        className="field" />
                    </div>
                  </div>
                  <div className="result">
                    <p className="lbl mb-2">Time to goal</p>
                    <p className="fig text-2xl font-semibold">{goalCalc.years} years</p>
                    <p className="lbl mt-1">{goalCalc.months} months total</p>
                  </div>
                </div>
              </CollapsibleTool>

              <CollapsibleTool
                title="Tip and bill split"
                description="For the table that never has cash."
              >
                <div className="space-y-4">
                  <div>
                    <label htmlFor="tipBill" className="lbl mb-1 block">Bill total</label>
                    <input id="tipBill" type="number" value={tipBill} onChange={e => setTipBill(e.target.value)}
                      className="field" />
                  </div>
                  <div className="grid grid-cols-2 items-end gap-3">
                    <div>
                      <label htmlFor="tipPct" className="lbl mb-1 block">Tip %</label>
                      <input id="tipPct" type="number" value={tipPct} onChange={e => setTipPct(e.target.value)}
                        className="field" />
                    </div>
                    <div>
                      <label htmlFor="tipPeople" className="lbl mb-1 block">People</label>
                      <input id="tipPeople" type="number" value={tipPeople} onChange={e => setTipPeople(e.target.value)}
                        className="field" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 items-end gap-3">
                    <div className="result">
                      <p className="lbl mb-1">Per person</p>
                      <p className="fig text-lg font-semibold">{formatCurrency(tipCalc.perPerson)}</p>
                    </div>
                    <div className="result">
                      <p className="lbl mb-1">Tip total</p>
                      <p className="fig text-lg font-semibold">{formatCurrency(tipCalc.tip)}</p>
                    </div>
                  </div>
                </div>
              </CollapsibleTool>


              <CollapsibleTool
                title="Unit price comparison"
                description="Whether the big one is actually cheaper."
              >
                <div className="space-y-4">
                  <div className="grid grid-cols-2 items-end gap-4">
                    <div>
                      <label htmlFor="unitPriceA" className="lbl mb-1 block">A: price</label>
                      <input id="unitPriceA" type="number" step="0.01" value={unitPriceA} onChange={e => setUnitPriceA(e.target.value)}
                        className="field" />
                    </div>
                    <div>
                      <label htmlFor="unitSizeA" className="lbl mb-1 block">A: units</label>
                      <input id="unitSizeA" type="number" value={unitSizeA} onChange={e => setUnitSizeA(e.target.value)}
                        className="field" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 items-end gap-4">
                    <div>
                      <label htmlFor="unitPriceB" className="lbl mb-1 block">B: price</label>
                      <input id="unitPriceB" type="number" step="0.01" value={unitPriceB} onChange={e => setUnitPriceB(e.target.value)}
                        className="field" />
                    </div>
                    <div>
                      <label htmlFor="unitSizeB" className="lbl mb-1 block">B: units</label>
                      <input id="unitSizeB" type="number" value={unitSizeB} onChange={e => setUnitSizeB(e.target.value)}
                        className="field" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 items-end gap-3">
                    <div className="result">
                      <p className="lbl mb-1">A per unit</p>
                      <p className="fig text-lg font-semibold">{formatCents(unitCalc.a)}</p>
                    </div>
                    <div className="result">
                      <p className="lbl mb-1">B per unit</p>
                      <p className="fig text-lg font-semibold">{formatCents(unitCalc.b)}</p>
                    </div>
                  </div>
                  <div className="result">
                    <p className="lbl mb-2">Better buy</p>
                    <p className="fig text-2xl font-semibold">{unitCalc.cheaper}</p>
                    <p className="lbl mt-1">{unitCalc.gap.toFixed(1)}% cheaper per unit</p>
                  </div>
                </div>
              </CollapsibleTool>

              <CollapsibleTool
                title="Finance it or save up"
                description="What paying monthly adds to the price."
              >
                <div className="space-y-4">
                  <div>
                    <label htmlFor="buyPrice" className="lbl mb-1 block">Price</label>
                    <input id="buyPrice" type="number" value={buyPrice} onChange={e => setBuyPrice(e.target.value)}
                      className="field" />
                  </div>
                  <div className="grid grid-cols-3 items-end gap-3">
                    <div>
                      <label htmlFor="buyAPR" className="lbl mb-1 block">APR %</label>
                      <input id="buyAPR" type="number" value={buyAPR} onChange={e => setBuyAPR(e.target.value)}
                        className="field" />
                    </div>
                    <div>
                      <label htmlFor="buyTerm" className="lbl mb-1 block">Months</label>
                      <input id="buyTerm" type="number" value={buyTerm} onChange={e => setBuyTerm(e.target.value)}
                        className="field" />
                    </div>
                    <div>
                      <label htmlFor="buySave" className="lbl mb-1 block">Saved per month</label>
                      <input id="buySave" type="number" value={buySave} onChange={e => setBuySave(e.target.value)}
                        className="field" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 items-end gap-3">
                    <div className="result">
                      <p className="lbl mb-1">Payment</p>
                      <p className="fig text-lg font-semibold">{formatCurrency(buyCalc.payment)}</p>
                    </div>
                    <div className="result">
                      <p className="lbl mb-1">Interest</p>
                      <p className="fig text-lg font-semibold text-cost">{formatCurrency(buyCalc.interest)}</p>
                    </div>
                  </div>
                  <div className="result">
                    <p className="lbl mb-2">Save up instead</p>
                    <p className="fig text-2xl font-semibold">
                      {isFinite(buyCalc.monthsToSave) ? `${buyCalc.monthsToSave} months` : 'never'}
                    </p>
                    <p className="lbl mt-1">and keep {formatCurrency(buyCalc.interest)}</p>
                  </div>
                </div>
              </CollapsibleTool>

            </div>
          </section>

          <section id="investment-analysis" className="row scroll-mt-6">
            <h2>Checking an investment</h2>
            <div className="grid items-start gap-x-12 md:grid-cols-2 2xl:grid-cols-3">

              <CollapsibleTool
                title="Dividend income"
                description="Yearly payout, and what reinvesting it does."
              >
                <div className="space-y-4">
                  <div>
                    <label htmlFor="divInvested" className="lbl mb-1 block">Amount invested</label>
                    <input id="divInvested" type="number" value={divInvested} onChange={e => setDivInvested(e.target.value)}
                      className="field" />
                  </div>
                  <div className="grid grid-cols-2 items-end gap-3">
                    <div>
                      <label htmlFor="divYield" className="lbl mb-1 block">Dividend yield %</label>
                      <input id="divYield" type="number" value={divYield} onChange={e => setDivYield(e.target.value)}
                        className="field" />
                    </div>
                    <div>
                      <label htmlFor="divYears" className="lbl mb-1 block">Years</label>
                      <input id="divYears" type="number" value={divYears} onChange={e => setDivYears(e.target.value)}
                        className="field" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 items-end gap-3">
                    <div className="result">
                      <p className="lbl mb-1">Monthly income</p>
                      <p className="fig text-lg font-semibold">{formatCurrency(divCalc.monthlyDiv)}</p>
                    </div>
                    <div className="result">
                      <p className="lbl mb-1">Value if reinvested</p>
                      <p className="fig text-lg font-semibold text-quiet">{formatCurrency(divCalc.dripValue)}</p>
                    </div>
                  </div>
                </div>
              </CollapsibleTool>

              <CollapsibleTool
                title="Dollar cost averaging"
                description="The same amount every month at a steady return."
              >
                <div className="space-y-4">
                  <div className="grid grid-cols-2 items-end gap-3">
                    <div>
                      <label htmlFor="dcaInitial" className="lbl mb-1 block">Starting amount</label>
                      <input id="dcaInitial" type="number" value={dcaInitial} onChange={e => setDcaInitial(e.target.value)}
                        className="field" />
                    </div>
                    <div>
                      <label htmlFor="dcaMonthly" className="lbl mb-1 block">Monthly amount</label>
                      <input id="dcaMonthly" type="number" value={dcaMonthly} onChange={e => setDcaMonthly(e.target.value)}
                        className="field" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 items-end gap-3">
                    <div>
                      <label htmlFor="dcaYears" className="lbl mb-1 block">Years</label>
                      <input id="dcaYears" type="number" value={dcaYears} onChange={e => setDcaYears(e.target.value)}
                        className="field" />
                    </div>
                    <div>
                      <label htmlFor="dcaReturn" className="lbl mb-1 block">Return %</label>
                      <input id="dcaReturn" type="number" value={dcaReturn} onChange={e => setDcaReturn(e.target.value)}
                        className="field" />
                    </div>
                  </div>
                  <div className="result">
                    <p className="lbl mb-2">Portfolio value</p>
                    <p className="fig text-2xl font-semibold">{formatCurrency(dcaCalc.futureValue)}</p>
                    <p className="lbl mt-1">Gain: {formatCurrency(dcaCalc.gain)} on {formatCurrency(dcaCalc.totalContrib)} invested</p>
                  </div>
                </div>
              </CollapsibleTool>

              <CollapsibleTool
                title="CAGR"
                description="Compound annual growth rate, from a start value and an end value."
              >
                <div className="space-y-4">
                  <div>
                    <label htmlFor="cagrInitial" className="lbl mb-1 block">Start value</label>
                    <input id="cagrInitial" type="number" value={cagrInitial} onChange={e => setCagrInitial(e.target.value)}
                      className="field" />
                  </div>
                  <div>
                    <label htmlFor="cagrFinal" className="lbl mb-1 block">End value</label>
                    <input id="cagrFinal" type="number" value={cagrFinal} onChange={e => setCagrFinal(e.target.value)}
                      className="field" />
                  </div>
                  <div>
                    <label htmlFor="cagrYears" className="lbl mb-1 block">Years</label>
                    <input id="cagrYears" type="number" value={cagrYears} onChange={e => setCagrYears(e.target.value)}
                      className="field" />
                  </div>
                  <div className="grid grid-cols-2 items-end gap-3">
                    <div className="result">
                      <p className="lbl mb-1">CAGR</p>
                      <p className="fig text-lg font-semibold">{cagrCalc.cagr.toFixed(2)}%</p>
                    </div>
                    <div className="result">
                      <p className="lbl mb-1">Total gain</p>
                      <p className="fig text-lg font-semibold">{formatCurrency(cagrCalc.gain)}</p>
                    </div>
                  </div>
                </div>
              </CollapsibleTool>

              <CollapsibleTool
                title="Inflation"
                description="What an amount today is worth later."
              >
                <div className="space-y-4">
                  <div>
                    <label htmlFor="inflationAmount" className="lbl mb-1 block">Today's amount</label>
                    <input id="inflationAmount" type="number" value={inflationAmount} onChange={e => setInflationAmount(e.target.value)}
                      className="field" />
                  </div>
                  <div className="grid grid-cols-2 items-end gap-3">
                    <div>
                      <label htmlFor="inflationYears" className="lbl mb-1 block">Years</label>
                      <input id="inflationYears" type="number" value={inflationYears} onChange={e => setInflationYears(e.target.value)}
                        className="field" />
                    </div>
                    <div>
                      <label htmlFor="inflationRate" className="lbl mb-1 block">Inflation %</label>
                      <input id="inflationRate" type="number" value={inflationRate} onChange={e => setInflationRate(e.target.value)}
                        className="field" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 items-end gap-3">
                    <div className="result">
                      <p className="lbl mb-1">Same purchase will cost</p>
                      <p className="fig text-lg font-semibold">{formatCurrency(inflationCalc.futureNeeded)}</p>
                    </div>
                    <div className="result">
                      <p className="lbl mb-1">Buying power by then</p>
                      <p className="fig text-lg font-semibold text-cost">{formatCurrency(inflationCalc.todayPower)}</p>
                    </div>
                  </div>
                </div>
              </CollapsibleTool>


              <CollapsibleTool
                title="Expense ratio drag"
                description="What a fund fee costs over the years. Usually more than people guess."
              >
                <div className="space-y-4">
                  <div>
                    <label htmlFor="erAmount" className="lbl mb-1 block">Amount invested</label>
                    <input id="erAmount" type="number" value={erAmount} onChange={e => setErAmount(e.target.value)}
                      className="field" />
                  </div>
                  <div className="grid grid-cols-3 items-end gap-3">
                    <div>
                      <label htmlFor="erYears" className="lbl mb-1 block">Years</label>
                      <input id="erYears" type="number" value={erYears} onChange={e => setErYears(e.target.value)}
                        className="field" />
                    </div>
                    <div>
                      <label htmlFor="erReturn" className="lbl mb-1 block">Return %</label>
                      <input id="erReturn" type="number" value={erReturn} onChange={e => setErReturn(e.target.value)}
                        className="field" />
                    </div>
                    <div>
                      <label htmlFor="erRatio" className="lbl mb-1 block">Fee %</label>
                      <input id="erRatio" type="number" step="0.01" value={erRatio} onChange={e => setErRatio(e.target.value)}
                        className="field" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 items-end gap-3">
                    <div className="result">
                      <p className="lbl mb-1">With no fee</p>
                      <p className="fig text-lg font-semibold">{formatCurrency(erCalc.gross)}</p>
                    </div>
                    <div className="result">
                      <p className="lbl mb-1">After fees</p>
                      <p className="fig text-lg font-semibold">{formatCurrency(erCalc.net)}</p>
                    </div>
                  </div>
                  <div className="result">
                    <p className="lbl mb-2">Paid to the fund</p>
                    <p className="fig text-2xl font-semibold text-cost">{formatCurrency(erCalc.cost)}</p>
                  </div>
                </div>
              </CollapsibleTool>

              <CollapsibleTool
                title="Return after inflation"
                description="The gain in today's money."
              >
                <div className="space-y-4">
                  <div>
                    <label htmlFor="realAmount" className="lbl mb-1 block">Amount invested</label>
                    <input id="realAmount" type="number" value={realAmount} onChange={e => setRealAmount(e.target.value)}
                      className="field" />
                  </div>
                  <div className="grid grid-cols-3 items-end gap-3">
                    <div>
                      <label htmlFor="realNominal" className="lbl mb-1 block">Return %</label>
                      <input id="realNominal" type="number" value={realNominal} onChange={e => setRealNominal(e.target.value)}
                        className="field" />
                    </div>
                    <div>
                      <label htmlFor="realInflation" className="lbl mb-1 block">Inflation %</label>
                      <input id="realInflation" type="number" value={realInflation} onChange={e => setRealInflation(e.target.value)}
                        className="field" />
                    </div>
                    <div>
                      <label htmlFor="realYears" className="lbl mb-1 block">Years</label>
                      <input id="realYears" type="number" value={realYears} onChange={e => setRealYears(e.target.value)}
                        className="field" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 items-end gap-3">
                    <div className="result">
                      <p className="lbl mb-1">On paper</p>
                      <p className="fig text-lg font-semibold">{formatCurrency(realCalc.onPaper)}</p>
                    </div>
                    <div className="result">
                      <p className="lbl mb-1">Real return</p>
                      <p className="fig text-lg font-semibold">{realCalc.realRate.toFixed(2)}%</p>
                    </div>
                  </div>
                  <div className="result">
                    <p className="lbl mb-2">In today's money</p>
                    <p className="fig text-2xl font-semibold">{formatCurrency(realCalc.inTodaysMoney)}</p>
                  </div>
                </div>
              </CollapsibleTool>

            </div>
          </section>

          <section id="business-salary" className="row scroll-mt-6">
            <h2>Work and business</h2>
            <div className="grid items-start gap-x-12 md:grid-cols-2 2xl:grid-cols-3">

              <CollapsibleTool
                title="Salary converter"
                description="Yearly to monthly, biweekly, weekly and hourly, before tax."
              >
                <div className="space-y-4">
                  <div>
                    <label htmlFor="salaryAnnual" className="lbl mb-1 block">Annual salary</label>
                    <input id="salaryAnnual" type="number" value={salaryAnnual} onChange={e => setSalaryAnnual(e.target.value)}
                      className="field" />
                  </div>
                  <div>
                    <label htmlFor="salaryHours" className="lbl mb-1 block">Hours per week</label>
                    <input id="salaryHours" type="number" value={salaryHours} onChange={e => setSalaryHours(e.target.value)}
                      className="field" />
                  </div>
                  <div className="grid grid-cols-2 items-end gap-2">
                    {[
                      { label: 'Monthly', val: salaryCalc.monthly },
                      { label: 'Bi-weekly', val: salaryCalc.biweekly },
                      { label: 'Weekly', val: salaryCalc.weekly },
                      { label: 'Hourly', val: salaryCalc.hourly },
                    ].map(({ label, val }) => (
                      <div key={label} className="result">
                        <p className="lbl mb-1">{label}</p>
                        <p className="fig text-sm font-semibold">{formatCurrency(val)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </CollapsibleTool>

              <CollapsibleTool
                title="Break-even"
                description="How many units you have to sell before you stop losing money."
              >
                <div className="space-y-4">
                  <div>
                    <label htmlFor="beFixed" className="lbl mb-1 block">Fixed costs</label>
                    <input id="beFixed" type="number" value={beFixed} onChange={e => setBeFixed(e.target.value)}
                      className="field" />
                  </div>
                  <div className="grid grid-cols-2 items-end gap-3">
                    <div>
                      <label htmlFor="bePrice" className="lbl mb-1 block">Price per unit</label>
                      <input id="bePrice" type="number" value={bePrice} onChange={e => setBePrice(e.target.value)}
                        className="field" />
                    </div>
                    <div>
                      <label htmlFor="beVariable" className="lbl mb-1 block">Cost per unit</label>
                      <input id="beVariable" type="number" value={beVariable} onChange={e => setBeVariable(e.target.value)}
                        className="field" />
                    </div>
                  </div>
                  <div className="result">
                    <p className="lbl mb-2">Break-even units</p>
                    <p className="fig text-2xl font-semibold">{isFinite(beCalc.units) ? beCalc.units.toLocaleString() : '∞'}</p>
                    <p className="lbl mt-1">Revenue needed: {isFinite(beCalc.revenue) ? formatCurrency(beCalc.revenue) : 'no amount is enough'}</p>
                  </div>
                </div>
              </CollapsibleTool>

              <CollapsibleTool
                title="Loan comparison"
                description="Two rates and terms on the same amount."
              >
                <div className="space-y-4">
                  <div>
                    <label htmlFor="loanAmt" className="lbl mb-1 block">Loan amount</label>
                    <input id="loanAmt" type="number" value={loanAmt} onChange={e => setLoanAmt(e.target.value)}
                      className="field" />
                  </div>
                  <div className="grid grid-cols-2 items-end gap-3">
                    <div>
                      <p className="lbl mb-2">Option A</p>
                      <input aria-label="Option A rate %" type="number" value={loanRate1} onChange={e => setLoanRate1(e.target.value)} placeholder="Rate %" className="field" />
                      <input aria-label="Option A months" type="number" value={loanTerm1} onChange={e => setLoanTerm1(e.target.value)} placeholder="Months" className="field" />
                    </div>
                    <div>
                      <p className="lbl mb-2">Option B</p>
                      <input aria-label="Option B rate %" type="number" value={loanRate2} onChange={e => setLoanRate2(e.target.value)} placeholder="Rate %" className="field" />
                      <input aria-label="Option B months" type="number" value={loanTerm2} onChange={e => setLoanTerm2(e.target.value)} placeholder="Months" className="field" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 items-end gap-3">
                    <div className="result">
                      <p className="lbl mb-1">A monthly</p>
                      <p className="fig text-base font-semibold">{formatCurrency(loanCompCalc.a.pmt)}</p>
                      <p className="lbl mt-1">Interest: {formatCurrency(loanCompCalc.a.interest)}</p>
                    </div>
                    <div className="result">
                      <p className="lbl mb-1">B monthly</p>
                      <p className="fig text-base font-semibold">{formatCurrency(loanCompCalc.b.pmt)}</p>
                      <p className="lbl mt-1">Interest: {formatCurrency(loanCompCalc.b.interest)}</p>
                    </div>
                  </div>
                </div>
              </CollapsibleTool>


              <CollapsibleTool
                title="Freelance hourly rate"
                description="What to charge to take home the number you want."
              >
                <div className="space-y-4">
                  <div className="grid grid-cols-2 items-end gap-4">
                    <div>
                      <label htmlFor="flTarget" className="lbl mb-1 block">Take-home target</label>
                      <input id="flTarget" type="number" value={flTarget} onChange={e => setFlTarget(e.target.value)}
                        className="field" />
                    </div>
                    <div>
                      <label htmlFor="flExpenses" className="lbl mb-1 block">Yearly expenses</label>
                      <input id="flExpenses" type="number" value={flExpenses} onChange={e => setFlExpenses(e.target.value)}
                        className="field" />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 items-end gap-3">
                    <div>
                      <label htmlFor="flTaxRate" className="lbl mb-1 block">Tax %</label>
                      <input id="flTaxRate" type="number" value={flTaxRate} onChange={e => setFlTaxRate(e.target.value)}
                        className="field" />
                    </div>
                    <div>
                      <label htmlFor="flWeeks" className="lbl mb-1 block">Weeks a year</label>
                      <input id="flWeeks" type="number" value={flWeeks} onChange={e => setFlWeeks(e.target.value)}
                        className="field" />
                    </div>
                    <div>
                      <label htmlFor="flHours" className="lbl mb-1 block">Billable hours a week</label>
                      <input id="flHours" type="number" value={flHours} onChange={e => setFlHours(e.target.value)}
                        className="field" />
                    </div>
                  </div>
                  <div className="result">
                    <p className="lbl mb-2">Charge per hour</p>
                    <p className="fig text-2xl font-semibold">{formatCents(flCalc.rate)}</p>
                    <p className="lbl mt-1">{flCalc.billable.toLocaleString()} billable hours a year</p>
                  </div>
                  <div className="result">
                    <p className="lbl mb-1">You need to invoice</p>
                    <p className="fig text-lg font-semibold">{formatCurrency(flCalc.grossNeeded)}</p>
                  </div>
                </div>
              </CollapsibleTool>

            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default ToolsPage;
