import { useSearchParams } from 'react-router-dom';
import { Calculator, PiggyBank, Wallet } from 'lucide-react';
import { SEO } from '../components/common/SEO';
import { SectionHeader } from '../components/common/SectionHeader';
import { CompoundInterestCalc } from '../components/calculators/CompoundInterestCalc';
import { SpainSalaryCalc } from '../components/calculators/SpainSalaryCalc';

type CalcTab = 'interes' | 'sueldo';

export function CalculatorsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = searchParams.get('tab');
  const activeTab: CalcTab = rawTab === 'sueldo' ? 'sueldo' : 'interes';

  const selectTab = (tab: CalcTab) => {
    setSearchParams({ tab }, { replace: true });
  };

  return (
    <div>
      <SEO
        title="Calculadoras Financieras: Interés Compuesto y Sueldo Neto España"
        description="Simula el interés compuesto ajustado a inflación con gráficas interactivas o calcula tu sueldo neto en España en 12 y 14 pagas y cuota de autónomos."
        path="/calculadoras"
      />

      <SectionHeader
        badge="Módulo Financiero"
        badgeIcon={<Calculator className="h-3.5 w-3.5" />}
        title="Calculadoras Financieras y de Productividad"
        subtitle="Simula el crecimiento real de tu inversión descontando inflación o estima tu salario neto y retenciones en España al instante."
      />

      {/* Selector de pestañas */}
      <div className="mb-8 flex flex-wrap gap-2 border-b border-slate-200 pb-4 dark:border-slate-800">
        <button
          type="button"
          onClick={() => selectTab('interes')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
            activeTab === 'interes'
              ? 'bg-slate-900 text-white shadow-sm dark:bg-indigo-600'
              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
        >
          <PiggyBank className="h-4 w-4" />
          <span>Interés Compuesto Real</span>
        </button>

        <button
          type="button"
          onClick={() => selectTab('sueldo')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
            activeTab === 'sueldo'
              ? 'bg-slate-900 text-white shadow-sm dark:bg-indigo-600'
              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
        >
          <Wallet className="h-4 w-4" />
          <span>Sueldo Neto / Freelance (España)</span>
        </button>
      </div>

      {activeTab === 'interes' ? <CompoundInterestCalc /> : <SpainSalaryCalc />}
    </div>
  );
}
