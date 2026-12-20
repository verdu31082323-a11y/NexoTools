export interface CompoundInterestInput {
  initialCapital: number;
  monthlyContribution: number;
  years: number;
  annualReturnPct: number;
  annualInflationPct: number;
}

export interface CompoundYearPoint {
  year: number;
  label: string;
  contributed: number;
  interest: number;
  nominalTotal: number;
  realTotal: number;
}

export interface CompoundInterestResult {
  nominalFinal: number;
  realFinal: number;
  totalContributed: number;
  totalInterest: number;
  purchasingPowerLoss: number;
  multiplier: number;
  yearlySeries: CompoundYearPoint[];
}

export function calculateCompoundInterest(input: CompoundInterestInput): CompoundInterestResult {
  const initial = Math.max(0, Number.isFinite(input.initialCapital) ? input.initialCapital : 0);
  const monthly = Math.max(0, Number.isFinite(input.monthlyContribution) ? input.monthlyContribution : 0);
  const years = Math.min(60, Math.max(1, Math.round(Number.isFinite(input.years) ? input.years : 1)));
  const annualRate = Math.max(0, Number.isFinite(input.annualReturnPct) ? input.annualReturnPct : 0) / 100;
  const inflationRate = Math.max(0, Number.isFinite(input.annualInflationPct) ? input.annualInflationPct : 0) / 100;

  const monthlyRate = Math.pow(1 + annualRate, 1 / 12) - 1;

  let nominalBalance = initial;
  let contributed = initial;

  const yearlySeries: CompoundYearPoint[] = [
    {
      year: 0,
      label: 'Año 0',
      contributed: Math.round(contributed),
      interest: 0,
      nominalTotal: Math.round(nominalBalance),
      realTotal: Math.round(nominalBalance),
    },
  ];

  for (let year = 1; year <= years; year++) {
    for (let month = 1; month <= 12; month++) {
      nominalBalance = nominalBalance * (1 + monthlyRate) + monthly;
      contributed += monthly;
    }

    const interest = Math.max(0, nominalBalance - contributed);
    const inflationFactor = Math.pow(1 + inflationRate, year);
    const realTotal = nominalBalance / inflationFactor;

    yearlySeries.push({
      year,
      label: `Año ${year}`,
      contributed: Math.round(contributed),
      interest: Math.round(interest),
      nominalTotal: Math.round(nominalBalance),
      realTotal: Math.round(realTotal),
    });
  }

  const last = yearlySeries[yearlySeries.length - 1];
  const nominalFinal = last.nominalTotal;
  const realFinal = last.realTotal;
  const totalContributed = last.contributed;
  const totalInterest = last.interest;
  const purchasingPowerLoss = Math.max(0, nominalFinal - realFinal);
  const multiplier = totalContributed > 0 ? nominalFinal / totalContributed : 1;

  return {
    nominalFinal,
    realFinal,
    totalContributed,
    totalInterest,
    purchasingPowerLoss,
    multiplier,
    yearlySeries,
  };
}
