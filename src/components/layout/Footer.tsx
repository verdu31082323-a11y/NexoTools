import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div>
            <Link to="/" className="text-base font-bold text-slate-900 dark:text-white">
              Nexo<span className="text-indigo-600 dark:text-indigo-400">Tools</span>
            </Link>
            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
              <span>100% ejecutado en tu navegador. Sin cuentas, sin servidores ni rastreo invasivo.</span>
            </p>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600 dark:text-slate-400">
            <Link to="/calculadoras" className="hover:text-indigo-600 dark:hover:text-indigo-400">
              Calculadoras
            </Link>
            <Link to="/herramientas" className="hover:text-indigo-600 dark:hover:text-indigo-400">
              Herramientas
            </Link>
            <Link to="/test-logica" className="hover:text-indigo-600 dark:hover:text-indigo-400">
              Test de Lógica
            </Link>
            <Link to="/directorio" className="hover:text-indigo-600 dark:hover:text-indigo-400">
              Directorio
            </Link>
            <Link to="/reto-diario" className="hover:text-indigo-600 dark:hover:text-indigo-400">
              Reto Diario
            </Link>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-100 pt-6 text-xs text-slate-500 dark:border-slate-900 dark:text-slate-500">
          © {year} NexoTools. Plataforma web estática lista para producción.
        </div>
      </div>
    </footer>
  );
}
