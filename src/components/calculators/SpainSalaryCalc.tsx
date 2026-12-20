import { useMemo, useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { AlertTriangle, Briefcase, Building2 } from 'lucide-react';
import {
  calculateEmployeeNetSpain,
  calculateFreelanceNetSpain,
  type AgeGroup,
  type FamilyStatus,
} from '../../utils/spainTax';
import { formatCurrencyES } from '../../utils/format';

type WorkMode = 'employee' | 'freelance';

export function SpainSalaryCalc() {
  const [mode, setMode] = useState<WorkMode>('employee');

  // Estado asalariado
  const [grossAnnual, setGrossAnnual] = useState(32000);
  const [familyStatus, setFamilyStatus] = useState<FamilyStatus>('single');
  const [ageGroup, setAgeGroup] = useState<AgeGroup>('under_65');

  // Estado autónomo
  const [annualRevenue, setAnnualRevenue] = useState(38000);
  const [deductibleExpenses, setDeductibleExpenses] = useState(4000);
  const [flatRateFirstYear, setFlatRateFirstYear] = useState(false);
  const [invoiceIrpfPct, setInvoiceIrpfPct] = useState<0 | 7 | 15>(15);

  const employeeResult = useMemo(
    () => calculateEmployeeNetSpain({ grossAnnual, familyStatus, ageGroup }),
    [grossAnnual, familyStatus, ageGroup],
  );

  const freelanceResult = useMemo(
    () =>
      calculateFreelanceNetSpain({
        annualRevenue,
        deductibleExpenses,
        flatRateFirstYear,
        invoiceIrpfPct,
      }),
    [annualRevenue, deductibleExpenses, flatRateFirstYear, invoiceIrpfPct],
  );

  const chartData = useMemo(() => {
    if (mode === 'employee') {
      return [
        { name: 'Salario neto', value: employeeResult.netAnnual, color: '#10b981' },
        { name: 'IRPF estimado', value: employeeResult.irpfAnnual, color: '#6366f1' },
        { name: 'Seguridad Social', value: employeeResult.socialSecurityAnnual, color: '#f59e0b' },
      ];
    }
    return [
      { name: 'Beneficio neto', value: freelanceResult.netAnnual, color: '#10b981' },
      { name: 'IRPF estimado', value: freelanceResult.irpfAnnual, color: '#6366f1' },
      { name: 'Cuota autónomos', value: freelanceResult.retaAnnual, color: '#f59e0b' },
    ];
  }, [mode, employeeResult, freelanceResult]);

  return (
    <div className="space-y-6">
      {/* Selector de modalidad */}
      <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <button
          type="button"
          onClick={() => setMode('employee')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
            mode === 'employee'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
          }`}
        >
          <Building2 className="h-4 w-4" />
          <span>Asalariado (Cuenta ajena)</span>
        </button>
        <button
          type="button"
          onClick={() => setMode('freelance')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
            mode === 'freelance'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
          }`}
        >
          <Briefcase className="h-4 w-4" />
          <span>Autónomo / Freelance</span>
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Inputs */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-5">
          {mode === 'employee' ? (
            <div className="space-y-5">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Datos del trabajador (España)
              </h2>

              <div>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <label htmlFor="sp-gross" className="font-medium text-slate-700 dark:text-slate-300">
                    Salario bruto anual (€)
                  </label>
                  <span className="font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                    {formatCurrencyES(grossAnnual)}
                  </span>
                </div>
                <input
                  id="sp-gross"
                  type="number"
                  min={0}
                  max={500000}
                  step={500}
                  value={grossAnnual}
                  onChange={(e) => setGrossAnnual(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
                <input
                  type="range"
                  aria-label="Deslizador de salario bruto anual"
                  min={15000}
                  max={120000}
                  step={1000}
                  value={Math.min(120000, Math.max(15000, grossAnnual))}
                  onChange={(e) => setGrossAnnual(Number(e.target.value))}
                  className="mt-2 w-full accent-indigo-600"
                />
              </div>

              <div>
                <label htmlFor="sp-family" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Situación familiar (mínimo IRPF)
                </label>
                <select
                  id="sp-family"
                  value={familyStatus}
                  onChange={(e) => setFamilyStatus(e.target.value as FamilyStatus)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  <option value="single">Soltero / sin descendientes</option>
                  <option value="children_1">Con 1 hijo a cargo</option>
                  <option value="children_2">Con 2 hijos a cargo</option>
                  <option value="married_joint">Tributación conjunta (cónyuge)</option>
                </select>
              </div>

              <div>
                <label htmlFor="sp-age" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Tramo de edad
                </label>
                <select
                  id="sp-age"
                  value={ageGroup}
                  onChange={(e) => setAgeGroup(e.target.value as AgeGroup)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  <option value="under_65">Menor de 65 años</option>
                  <option value="from_65_to_74">Entre 65 y 74 años</option>
                  <option value="over_75">75 años o más</option>
                </select>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Datos de actividad Autónomo (España)
              </h2>

              <div>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <label htmlFor="fr-rev" className="font-medium text-slate-700 dark:text-slate-300">
                    Facturación anual (sin IVA)
                  </label>
                  <span className="font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                    {formatCurrencyES(annualRevenue)}
                  </span>
                </div>
                <input
                  id="fr-rev"
                  type="number"
                  min={0}
                  max={500000}
                  step={500}
                  value={annualRevenue}
                  onChange={(e) => setAnnualRevenue(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <label htmlFor="fr-exp" className="font-medium text-slate-700 dark:text-slate-300">
                    Gastos deducibles anuales (€)
                  </label>
                  <span className="font-mono font-semibold text-slate-600 dark:text-slate-300">
                    {formatCurrencyES(deductibleExpenses)}
                  </span>
                </div>
                <input
                  id="fr-exp"
                  type="number"
                  min={0}
                  max={300000}
                  step={250}
                  value={deductibleExpenses}
                  onChange={(e) => setDeductibleExpenses(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Retención IRPF aplicada en facturas
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {([0, 7, 15] as const).map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => setInvoiceIrpfPct(pct)}
                      className={`rounded-lg border px-3 py-2 font-mono text-sm font-semibold transition ${
                        invoiceIrpfPct === pct
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      {pct}%
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/60">
                <input
                  type="checkbox"
                  checked={flatRateFirstYear}
                  onChange={(e) => setFlatRateFirstYear(e.target.checked)}
                  className="h-4 w-4 rounded accent-indigo-600"
                />
                <span className="text-sm text-slate-700 dark:text-slate-300">
                  Tarifa plana primer año (80 €/mes de cuota RETA)
                </span>
              </label>
            </div>
          )}
        </div>

        {/* Resultados */}
        <div className="space-y-6 lg:col-span-7">
          {mode === 'employee' ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 dark:border-emerald-900/50 dark:bg-emerald-950/20">
                <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
                  Neto mensual (12 pagas)
                </p>
                <p className="mt-1.5 font-mono text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
                  {formatCurrencyES(employeeResult.netMonthly12)}
                </p>
                <p className="mt-1 text-xs text-emerald-700/80 dark:text-emerald-300/80">
                  Neto anual: {formatCurrencyES(employeeResult.netAnnual)}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Neto mensual (14 pagas)
                </p>
                <p className="mt-1.5 font-mono text-3xl font-extrabold text-slate-900 dark:text-white">
                  {formatCurrencyES(employeeResult.netMonthly14)}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  + 2 pagas extra de {formatCurrencyES(employeeResult.netMonthly14)}
                </p>
              </div>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 dark:border-emerald-900/50 dark:bg-emerald-950/20">
                <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
                  Beneficio neto mensual (12 meses)
                </p>
                <p className="mt-1.5 font-mono text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
                  {formatCurrencyES(freelanceResult.netMonthly12)}
                </p>
                <p className="mt-1 text-xs text-emerald-700/80 dark:text-emerald-300/80">
                  Neto anual libre: {formatCurrencyES(freelanceResult.netAnnual)}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Cuota RETA estimada
                </p>
                <p className="mt-1.5 font-mono text-3xl font-extrabold text-slate-900 dark:text-white">
                  {formatCurrencyES(freelanceResult.retaMonthly)}/mes
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Total anual: {formatCurrencyES(freelanceResult.retaAnnual)}
                </p>
              </div>
            </div>
          )}

          {/* Desglose + gráfico */}
          <div className="grid items-center gap-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-2">
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={82}
                    paddingAngle={3}
                  >
                    {chartData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#334155',
                      borderRadius: '0.75rem',
                      color: '#f8fafc',
                      fontSize: '0.8rem',
                    }}
                    formatter={(value) =>
                      formatCurrencyES(Number(Array.isArray(value) ? value[0] : (value ?? 0)))
                    }
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-3 text-sm">
              <h3 className="font-bold text-slate-900 dark:text-white">Desglose anual estimado</h3>
              {mode === 'employee' ? (
                <>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">Bruto anual</span>
                    <span className="font-mono font-semibold">{formatCurrencyES(employeeResult.grossAnnual)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-indigo-600 dark:text-indigo-400">
                      IRPF ({employeeResult.irpfEffectivePct}%)
                    </span>
                    <span className="font-mono font-semibold">-{formatCurrencyES(employeeResult.irpfAnnual)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-amber-600 dark:text-amber-400">
                      Seguridad Social ({employeeResult.ssEffectivePct}%)
                    </span>
                    <span className="font-mono font-semibold">
                      -{formatCurrencyES(employeeResult.socialSecurityAnnual)}
                    </span>
                  </div>
                  <div className="border-t border-slate-200 pt-2 dark:border-slate-800">
                    <div className="flex justify-between font-bold">
                      <span>Carga fiscal total</span>
                      <span className="font-mono text-rose-600 dark:text-rose-400">
                        {employeeResult.totalTaxPct}%
                      </span>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">Rendimiento previo</span>
                    <span className="font-mono font-semibold">
                      {formatCurrencyES(freelanceResult.netProfitBeforeTax)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-amber-600 dark:text-amber-400">Cuota autónomos</span>
                    <span className="font-mono font-semibold">-{formatCurrencyES(freelanceResult.retaAnnual)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-indigo-600 dark:text-indigo-400">IRPF total anual</span>
                    <span className="font-mono font-semibold">-{formatCurrencyES(freelanceResult.irpfAnnual)}</span>
                  </div>
                  <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>Ya retenido en facturas ({invoiceIrpfPct}%)</span>
                    <span className="font-mono">{formatCurrencyES(freelanceResult.withheldOnInvoices)}</span>
                  </div>
                  <div className="border-t border-slate-200 pt-2 dark:border-slate-800">
                    <div className="flex justify-between font-bold">
                      <span>Carga total sobre beneficio</span>
                      <span className="font-mono text-rose-600 dark:text-rose-400">
                        {freelanceResult.totalTaxPct}%
                      </span>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Aviso legal obligatorio */}
      <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs leading-relaxed text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
        <p>
          <strong>Aviso legal (cálculo orientativo):</strong> Los importes de IRPF y cotizaciones a la Seguridad
          Social mostrados en esta herramienta son una estimación general basada en tramos medios estatales y
          autonómicos en España. Pueden variar según tu Comunidad Autónoma, convenio colectivo, deducciones
          específicas o situación fiscal personal, y no sustituyen el asesoramiento de un gestor o asesor fiscal
          colegiado.
        </p>
      </div>
    </div>
  );
}
