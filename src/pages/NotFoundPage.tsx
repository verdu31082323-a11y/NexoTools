import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';
import { SEO } from '../components/common/SEO';

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-lg py-16 text-center">
      <SEO
        title="Página no encontrada (404)"
        description="La ruta solicitada no existe en NexoTools."
        path="/404"
      />
      <p className="font-mono text-5xl font-extrabold text-indigo-600 dark:text-indigo-400">404</p>
      <h1 className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white">
        Ruta no encontrada
      </h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
        La herramienta o página que buscas se ha movido o no existe.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white hover:bg-indigo-700"
      >
        <Home className="h-4 w-4" />
        <span>Volver al inicio</span>
      </Link>
    </div>
  );
}
