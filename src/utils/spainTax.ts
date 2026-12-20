export type FamilyStatus = 'single' | 'married_joint' | 'children_1' | 'children_2';
export type AgeGroup = 'under_65' | 'from_65_to_74' | 'over_75';

export interface EmployeeSpainInput {
  grossAnnual: number;
  familyStatus: FamilyStatus;
  ageGroup: AgeGroup;
}

export interface EmployeeSpainResult {
  grossAnnual: number;
  socialSecurityAnnual: number;
  irpfAnnual: number;
  netAnnual: number;
  netMonthly12: number;
  netMonthly14: number;
  irpfEffectivePct: number;
  ssEffectivePct: number;
  totalTaxPct: number;
}

export interface FreelanceSpainInput {
  annualRevenue: number;
  deductibleExpenses: number;
  flatRateFirstYear: boolean;
  invoiceIrpfPct: 0 | 7 | 15;
}

export interface FreelanceSpainResult {
  annualRevenue: number;
  deductibleExpenses: number;
  netProfitBeforeTax: number;
  retaAnnual: number;
  retaMonthly: number;
  irpfAnnual: number;
  withheldOnInvoices: number;
  irpfSettlementDiff: number;
  netAnnual: number;
  netMonthly12: number;
  totalTaxPct: number;
}

interface TaxBracket {
  limit: number;
  rate: number;
}

// Escala general estatal + autonómica media orientativa España
const IRPF_BRACKETS: TaxBracket[] = [
  { limit: 12450, rate: 0.19 },
  { limit: 20200, rate: 0.24 },
  { limit: 35200, rate: 0.30 },
  { limit: 60000, rate: 0.37 },
  { limit: 300000, rate: 0.45 },
  { limit: Infinity, rate: 0.47 },
];

function computeProgressiveIrpf(taxableBase: number): number {
  if (taxableBase <= 0) return 0;
  let tax = 0;
  let prevLimit = 0;

  for (const bracket of IRPF_BRACKETS) {
    if (taxableBase <= prevLimit) break;
    const slice = Math.min(taxableBase, bracket.limit) - prevLimit;
    tax += slice * bracket.rate;
    prevLimit = bracket.limit;
  }

  return tax;
}

function getPersonalMinimum(familyStatus: FamilyStatus, ageGroup: AgeGroup): number {
  let min = 5550;
  if (ageGroup === 'from_65_to_74') min += 1150;
  if (ageGroup === 'over_75') min += 2550;

  if (familyStatus === 'children_1') min += 2400;
  if (familyStatus === 'children_2') min += 5100; // 2400 + 2700
  if (familyStatus === 'married_joint') min += 3400;

  return min;
}

export function calculateEmployeeNetSpain(input: EmployeeSpainInput): EmployeeSpainResult {
  const gross = Math.max(0, Number.isFinite(input.grossAnnual) ? input.grossAnnual : 0);

  if (gross === 0) {
    return {
      grossAnnual: 0,
      socialSecurityAnnual: 0,
      irpfAnnual: 0,
      netAnnual: 0,
      netMonthly12: 0,
      netMonthly14: 0,
      irpfEffectivePct: 0,
      ssEffectivePct: 0,
      totalTaxPct: 0,
    };
  }

  // Base cotización SS trabajador orientativa (contingencias comunes 4.70% + desempleo 1.55% + FP 0.10% + MEI ~0.13% = 6.48%)
  const SS_MIN_BASE = 15876;
  const SS_MAX_BASE = 58914;
  const ssBase = Math.min(Math.max(gross, SS_MIN_BASE), SS_MAX_BASE);
  const ssRate = 0.0648;
  const socialSecurityAnnual = Math.min(gross * 0.12, ssBase * ssRate);

  // Rendimiento neto del trabajo: deducción general 2.000 € + reducción rentas bajas orientativa
  const netWorkIncome = Math.max(0, gross - socialSecurityAnnual);
  let lowIncomeReduction = 0;
  if (netWorkIncome <= 14852) {
    lowIncomeReduction = 7302;
  } else if (netWorkIncome < 19747.5) {
    lowIncomeReduction = Math.max(0, 7302 - 1.4910 * (netWorkIncome - 14852));
  }

  const taxableBase = Math.max(0, netWorkIncome - 2000 - lowIncomeReduction);
  const personalMin = getPersonalMinimum(input.familyStatus, input.ageGroup);

  const grossTax = computeProgressiveIrpf(taxableBase);
  const minTaxCredit = computeProgressiveIrpf(Math.min(taxableBase, personalMin));
  const irpfAnnual = Math.max(0, grossTax - minTaxCredit);

  const netAnnual = Math.max(0, gross - socialSecurityAnnual - irpfAnnual);

  return {
    grossAnnual: Math.round(gross),
    socialSecurityAnnual: Math.round(socialSecurityAnnual),
    irpfAnnual: Math.round(irpfAnnual),
    netAnnual: Math.round(netAnnual),
    netMonthly12: Math.round(netAnnual / 12),
    netMonthly14: Math.round(netAnnual / 14),
    irpfEffectivePct: Number(((irpfAnnual / gross) * 100).toFixed(1)),
    ssEffectivePct: Number(((socialSecurityAnnual / gross) * 100).toFixed(1)),
    totalTaxPct: Number((((socialSecurityAnnual + irpfAnnual) / gross) * 100).toFixed(1)),
  };
}

// Tramos orientativos de cuota RETA por ingresos reales en España
function estimateMonthlyReta(monthlyNetYield: number): number {
  if (monthlyNetYield <= 670) return 225;
  if (monthlyNetYield <= 900) return 250;
  if (monthlyNetYield <= 1166.7) return 267;
  if (monthlyNetYield <= 1300) return 291;
  if (monthlyNetYield <= 1500) return 294;
  if (monthlyNetYield <= 1700) return 294;
  if (monthlyNetYield <= 1850) return 350;
  if (monthlyNetYield <= 2030) return 370;
  if (monthlyNetYield <= 2330) return 390;
  if (monthlyNetYield <= 2760) return 415;
  if (monthlyNetYield <= 3190) return 440;
  if (monthlyNetYield <= 3620) return 465;
  if (monthlyNetYield <= 4050) return 490;
  if (monthlyNetYield <= 6000) return 530;
  return 590;
}

export function calculateFreelanceNetSpain(input: FreelanceSpainInput): FreelanceSpainResult {
  const revenue = Math.max(0, Number.isFinite(input.annualRevenue) ? input.annualRevenue : 0);
  const expenses = Math.max(0, Math.min(revenue, Number.isFinite(input.deductibleExpenses) ? input.deductibleExpenses : 0));
  const netProfitBeforeTax = Math.max(0, revenue - expenses);

  if (revenue === 0) {
    return {
      annualRevenue: 0,
      deductibleExpenses: 0,
      netProfitBeforeTax: 0,
      retaAnnual: 0,
      retaMonthly: 0,
      irpfAnnual: 0,
      withheldOnInvoices: 0,
      irpfSettlementDiff: 0,
      netAnnual: 0,
      netMonthly12: 0,
      totalTaxPct: 0,
    };
  }

  // Deducción orientativa del 7% por gastos de difícil justificación (estimación directa simplificada)
  const monthlyYieldForReta = (netProfitBeforeTax * 0.93) / 12;
  const retaMonthly = input.flatRateFirstYear ? 80 : estimateMonthlyReta(monthlyYieldForReta);
  const retaAnnual = retaMonthly * 12;

  const yieldAfterReta = Math.max(0, netProfitBeforeTax - retaAnnual);
  const hardToJustify = Math.min(2000, yieldAfterReta * 0.05);
  const taxableBase = Math.max(0, yieldAfterReta - hardToJustify);

  const grossTax = computeProgressiveIrpf(taxableBase);
  const personalMinCredit = computeProgressiveIrpf(Math.min(taxableBase, 5550));
  const irpfAnnual = Math.max(0, grossTax - personalMinCredit);

  const withheldOnInvoices = revenue * (input.invoiceIrpfPct / 100);
  const irpfSettlementDiff = irpfAnnual - withheldOnInvoices;

  const netAnnual = Math.max(0, netProfitBeforeTax - retaAnnual - irpfAnnual);
  const totalTaxes = retaAnnual + irpfAnnual;
  const totalTaxPct = netProfitBeforeTax > 0 ? (totalTaxes / netProfitBeforeTax) * 100 : 0;

  return {
    annualRevenue: Math.round(revenue),
    deductibleExpenses: Math.round(expenses),
    netProfitBeforeTax: Math.round(netProfitBeforeTax),
    retaAnnual: Math.round(retaAnnual),
    retaMonthly: Math.round(retaMonthly),
    irpfAnnual: Math.round(irpfAnnual),
    withheldOnInvoices: Math.round(withheldOnInvoices),
    irpfSettlementDiff: Math.round(irpfSettlementDiff),
    netAnnual: Math.round(netAnnual),
    netMonthly12: Math.round(netAnnual / 12),
    totalTaxPct: Number(totalTaxPct.toFixed(1)),
  };
}
