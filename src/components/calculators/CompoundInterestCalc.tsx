import { useMemo, useState } from 'react';
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChevronDown, ChevronUp, Info, TrendingUp } from 'lucide-react';
import { calculateCompoundInterest } from '../../utils/finance';
import { formatCurrencyES, formatNumberES } from '../../utils/format';

export function CompoundInterestCalc() {
  const [initialCapital, setInitialCapital] = useState(5000);
  const [monthlyContribution, setMonthlyContribution] = useState(300);
  const [years, setYears] = useState(20);
  const [annualReturnPct, setAnnualReturnPct] = useState(8);
  const [annualInflationPct, setAnnualInflationPct] = useState(2.5);
  const [showTable, setShowTable] = useState(false);

  const result = useMemo(
    () =>
      calculateCompoundInterest({
        initialCapital,
        monthlyContribution,
        years,
        annualReturnPct,
        annualInflationPct,
      }),
    [initialCapital, monthlyContribution, years, annualReturnPct, annualInflationPct],
  );

  const interestSharePct =
    result.nominalFinal > 0 ? Math.round((result.totalInterest / result.nominalFinal) * 100) : 0;

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Panel de parámetros */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-4">
        <div className="mb-5 flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
            <TrendingUp className="h-4 w-4" />
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Parámetros de inversión</h2>
        </div>

        <div className="space-y-5">
          <div>
            <div className="mb-1.5 flex items-center justify-between text-sm">
              <label htmlFor="ci-initial" className="font-medium text-slate-700 dark:text-slate-300">
                Capital inicial (€)
              </label>
              <span className="font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                {formatCurrencyES(initialCapital)}
              </span>
            </div>
            <input
              id="ci-initial"
              type="number"
              min={0}
              max={10000000}
              step={500}
              value={initialCapital}
              onChange={(e) => setInitialCapital(Math.max(0, Number(e.target.value) || 0))}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <input
              type="range"
              aria-label="Deslizador de capital inicial"
              min={0}
              max={100000}
              step={500}
              value={Math.min(100000, initialCapital)}
              onChange={(e) => setInitialCapital(Number(e.target.value))}
              className="mt-2 w-full accent-indigo-600"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between text-sm">
              <label htmlFor="ci-monthly" className="font-medium text-slate-700 dark:text-slate-300">
                Aportación mensual (€)
              </label>
              <span className="font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                {formatCurrencyES(monthlyContribution)}/mes
              </span>
            </div>
            <input
              id="ci-monthly"
              type="number"
              min={0}
              max={100000}
              step={50}
              value={monthlyContribution}
              onChange={(e) => setMonthlyContribution(Math.max(0, Number(e.target.value) || 0))}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <input
              type="range"
              aria-label="Deslizador de aportación mensual"
              min={0}
              max={3000}
              step={25}
              value={Math.min(3000, monthlyContribution)}
              onChange={(e) => setMonthlyContribution(Number(e.target.value))}
              className="mt-2 w-full accent-indigo-600"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between text-sm">
              <label htmlFor="ci-years" className="font-medium text-slate-700 dark:text-slate-300">
                Horizonte temporal
              </label>
              <span className="font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                {years} {years === 1 ? 'año' : 'años'}
              </span>
            </div>
            <input
              id="ci-years"
              type="range"
              min={1}
              max={50}
              step={1}
              value={years}
              onChange={(e) => setYears(Number(e.target.value))}
              className="w-full accent-indigo-600"
            />
            <div className="mt-1 flex justify-between text-xs text-slate-400">
              <span>1 año</span>
              <span>25 años</span>
              <span>50 años</span>
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between text-sm">
              <label htmlFor="ci-return" className="font-medium text-slate-700 dark:text-slate-300">
                Rentabilidad anual esperada
              </label>
              <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                {annualReturnPct.toFixed(1)}%
              </span>
            </div>
            <input
              id="ci-return"
              type="range"
              min={0}
              max={20}
              step={0.5}
              value={annualReturnPct}
              onChange={(e) => setAnnualReturnPct(Number(e.target.value))}
              className="w-full accent-emerald-600"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between text-sm">
              <label htmlFor="ci-inflation" className="font-medium text-slate-700 dark:text-slate-300">
                Inflación anual estimada
              </label>
              <span className="font-mono font-semibold text-amber-600 dark:text-amber-400">
                {annualInflationPct.toFixed(1)}%
              </span>
            </div>
            <input
              id="ci-inflation"
              type="range"
              min={0}
              max={10}
              step={0.1}
              value={annualInflationPct}
              onChange={(e) => setAnnualInflationPct(Number(e.target.value))}
              className="w-full accent-amber-500"
            />
          </div>
        </div>
      </div>

      {/* Panel de resultados y gráfica */}
      <div className="space-y-6 lg:col-span-8">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Capital nominal
            </p>
            <p className="mt-1.5 font-mono text-2xl font-bold text-slate-900 dark:text-white">
              {formatCurrencyES(result.nominalFinal)}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Multiplicador: <span className="font-semibold">{result.multiplier.toFixed(2)}x</span>
            </p>
          </div>

          <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4 shadow-sm dark:border-indigo-900/60 dark:bg-indigo-950/30">
            <p className="text-xs font-medium uppercase tracking-wide text-indigo-700 dark:text-indigo-300">
              Capital real (hoy)
            </p>
            <p className="mt-1.5 font-mono text-2xl font-bold text-indigo-700 dark:text-indigo-300">
              {formatCurrencyES(result.realFinal)}
            </p>
            <p className="mt-1 text-xs text-indigo-600/80 dark:text-indigo-300/80">
              Ajustado al {annualInflationPct.toFixed(1)}% de inflación
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Total aportado
            </p>
            <p className="mt-1.5 font-mono text-2xl font-bold text-slate-900 dark:text-white">
              {formatCurrencyES(result.totalContributed)}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {100 - interestSharePct}% del total final
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 shadow-sm dark:border-emerald-900/50 dark:bg-emerald-950/20">
            <p className="text-xs font-medium uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
              Intereses generados
            </p>
            <p className="mt-1.5 font-mono text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              +{formatCurrencyES(result.totalInterest)}
            </p>
            <p className="mt-1 text-xs text-emerald-700/80 dark:text-emerald-300/80">
              {interestSharePct}% es interés compuesto
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Evolución año a año: Aportado vs. Intereses
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                La línea discontinua muestra el poder adquisitivo real descontando inflación.
              </p>
            </div>
          </div>

          <div className="h-72 w-full sm:h-80">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={result.yearlySeries} margin={{ top: 10, right: 12, left: 4, bottom: 0 }}>
                <defs>
                  <linearGradient id="gradContributed" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0.05} />
                  </linearGradient>
                  <linearGradient id="gradInterest" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.08} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.2} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 12, fill: '#94a3b8' }}
                  tickLine={false}
                  interval="preserveStartEnd"
                />
                <YAxis
                  tick={{ fontSize: 12, fill: '#94a3b8' }}
                  tickLine={false}
                  axisLine={false}
                  width={70}
                  tickFormatter={(val: number) =>
                    val >= 1000000
                      ? `${(val / 1000000).toFixed(1)}M €`
                      : val >= 1000
                        ? `${Math.round(val / 1000)}k €`
                        : `${val} €`
                  }
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '0.75rem',
                    color: '#f8fafc',
                    fontSize: '0.8rem',
                  }}
                  formatter={(value, name) => [
                    formatCurrencyES(Number(Array.isArray(value) ? value[0] : (value ?? 0))),
                    String(name ?? ''),
                  ]}
                />
                <Legend wrapperStyle={{ fontSize: '0.8rem', paddingTop: '8px' }} />
                <Area
                  type="monotone"
                  dataKey="contributed"
                  name="Capital aportado"
                  stackId="1"
                  stroke="#6366f1"
                  strokeWidth={2}
                  fill="url(#gradContributed)"
                />
                <Area
                  type="monotone"
                  dataKey="interest"
                  name="Intereses generados"
                  stackId="1"
                  stroke="#10b981"
                  strokeWidth={2}
                  fill="url(#gradInterest)"
                />
                <Line
                  type="monotone"
                  dataKey="realTotal"
                  name="Valor real (sin inflación)"
                  stroke="#f59e0b"
                  strokeWidth={2.5}
                  strokeDasharray="5 5"
                  dot={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-600 dark:bg-slate-800/60 dark:text-slate-400">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-indigo-500" />
            <span>
              Efecto de la inflación: tus{' '}
              <strong className="text-slate-800 dark:text-slate-200">
                {formatCurrencyES(result.nominalFinal)}
              </strong>{' '}
              futuros equivaldrán a{' '}
              <strong className="text-slate-800 dark:text-slate-200">
                {formatCurrencyES(result.realFinal)}
              </strong>{' '}
              de poder de compra actual ({formatCurrencyES(result.purchasingPowerLoss)} erosionados por la
              inflación).
            </span>
          </div>
        </div>

        {/* Tabla desplegable año a año */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <button
            type="button"
            onClick={() => setShowTable((prev) => !prev)}
            className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800/50"
          >
            <span>Desglose numérico año a año ({formatNumberES(years)} años)</span>
            {showTable ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
          {showTable && (
            <div className="max-h-80 overflow-x-auto border-t border-slate-200 dark:border-slate-800">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="sticky top-0 bg-slate-50 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold">Año</th>
                    <th className="px-4 py-2.5 font-semibold">Aportado</th>
                    <th className="px-4 py-2.5 font-semibold">Intereses</th>
                    <th className="px-4 py-2.5 font-semibold">Total Nominal</th>
                    <th className="px-4 py-2.5 font-semibold">Valor Real</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono dark:divide-slate-800">
                  {result.yearlySeries.map((row) => (
                    <tr key={row.year} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-2 font-sans font-medium text-slate-700 dark:text-slate-300">
                        {row.label}
                      </td>
                      <td className="px-4 py-2 text-slate-700 dark:text-slate-300">
                        {formatCurrencyES(row.contributed)}
                      </td>
                      <td className="px-4 py-2 text-emerald-600 dark:text-emerald-400">
                        +{formatCurrencyES(row.interest)}
                      </td>
                      <td className="px-4 py-2 font-semibold text-slate-900 dark:text-white">
                        {formatCurrencyES(row.nominalTotal)}
                      </td>
                      <td className="px-4 py-2 text-amber-600 dark:text-amber-400">
                        {formatCurrencyES(row.realTotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
