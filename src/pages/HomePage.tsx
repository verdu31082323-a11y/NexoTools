import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Braces,
  Brain,
  Calculator,
  Compass,
  Flame,
  Image as ImageIcon,
  PiggyBank,
  QrCode,
  ShieldCheck,
  Sparkles,
  Wallet,
  Wrench,
} from 'lucide-react';
import { SEO } from '../components/common/SEO';
import { DIRECTORY_RESOURCES } from '../data/directoryResources';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { getLocalDateKey } from '../utils/dailyEngine';
import type { DailyGameState, DailyStats } from './DailyChallengePage';

export function HomePage() {
  const todayKey = getLocalDateKey();
  const [favorites] = useLocalStorage<string[]>('nexotools_directory_favorites', []);
  const [dailyState] = useLocalStorage<DailyGameState | null>('nexotools_daily_state', null);
  const [dailyStats] = useLocalStorage<DailyStats | null>('nexotools_daily_stats', null);
  const [logicBest] = useLocalStorage<{ score: number; rankTitle: string } | null>(
    'nexotools_logic_best',
    null,
  );

  const completedToday =
    dailyState?.dateKey === todayKey && dailyState.status !== 'playing';

  const dailyBadge = completedToday
    ? `Completado hoy · Racha ${dailyStats?.currentStreak ?? 0}`
    : 'Reto diario disponible';

  const modules = [
    {
      to: '/calculadoras',
      title: 'Calculadoras Financieras',
      description:
        'Simula interés compuesto real ajustado a inflación y estima tu sueldo neto o cuota de autónomo en España.',
      icon: Calculator,
      badge: '2 calculadoras reales',
      badgeColor:
        'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-900',
      accentBg: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400',
    },
    {
      to: '/herramientas',
      title: 'Suite de Micro-Herramientas',
      description:
        'Comprime imágenes a WebP/JPG/PNG, crea códigos QR personalizados, valida JSON y limpia texto de PDFs.',
      icon: Wrench,
      badge: '100% Privado',
      badgeColor:
        'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-900',
      accentBg: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/70 dark:text-emerald-400',
    },
    {
      to: '/test-logica',
      title: 'Test Viral de Lógica',
      description:
        '10 desafíos cronometrados de razonamiento y secuencias con tarjeta descargable 1080×1920 para Stories.',
      icon: Brain,
      badge: logicBest ? `Tu récord: ${logicBest.score}/10` : 'Tarjeta 1080×1920',
      badgeColor:
        'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/60 dark:text-violet-300 dark:border-violet-900',
      accentBg: 'bg-violet-50 text-violet-600 dark:bg-violet-950/70 dark:text-violet-400',
    },
    {
      to: '/directorio',
      title: 'Directorio de Recursos',
      description:
        'Herramientas gratuitas y open source curadas para IA, diseño, programación, productividad y estudio.',
      icon: Compass,
      badge:
        favorites.length > 0
          ? `${DIRECTORY_RESOURCES.length} recursos · ${favorites.length} fav.`
          : `${DIRECTORY_RESOURCES.length} recursos gratis`,
      badgeColor:
        'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-900',
      accentBg: 'bg-sky-50 text-sky-600 dark:bg-sky-950/70 dark:text-sky-400',
    },
    {
      to: '/reto-diario',
      title: 'Reto Diario de Estimación',
      description:
        'Adivina la cifra histórica, récord o dato científico del día en 5 intentos y comparte tu racha sin spoilers.',
      icon: Flame,
      badge: dailyBadge,
      badgeColor: completedToday
        ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-900'
        : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-900',
      accentBg: 'bg-amber-50 text-amber-600 dark:bg-amber-950/70 dark:text-amber-400',
    },
  ];

  const quickShortcuts = [
    {
      to: '/calculadoras?tab=interes',
      label: 'Interés compuesto real',
      icon: PiggyBank,
    },
    {
      to: '/calculadoras?tab=sueldo',
      label: 'Sueldo neto España',
      icon: Wallet,
    },
    {
      to: '/herramientas?tool=imagen',
      label: 'Comprimir imagen a WebP',
      icon: ImageIcon,
    },
    {
      to: '/herramientas?tool=qr',
      label: 'Crear código QR PNG',
      icon: QrCode,
    },
    {
      to: '/herramientas?tool=json',
      label: 'Formatear JSON / PDF',
      icon: Braces,
    },
    {
      to: '/reto-diario',
      label: 'Jugar reto de hoy',
      icon: Flame,
    },
  ];

  return (
    <div className="space-y-14">
      <SEO
        title="NexoTools — Hub de Herramientas Web Gratuitas, Calculadoras y Retos"
        description="Calculadoras financieras, compresor de imágenes, generador QR, test viral de lógica, directorio curado de recursos gratuitos y reto diario 100% en tu navegador."
        path="/"
      />

      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white px-6 py-12 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:px-12 sm:py-16">
        <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-indigo-500/10 blur-3xl dark:bg-indigo-500/20" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-sky-500/10 blur-3xl dark:bg-sky-500/15" />

        <div className="relative max-w-3xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 text-xs font-semibold text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/60 dark:text-emerald-300">
            <ShieldCheck className="h-4 w-4" />
            <span>100% en tu navegador · Sin registros · Gratis para siempre</span>
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl sm:leading-tight">
            Tu hub diario de{' '}
            <span className="bg-gradient-to-r from-indigo-600 to-sky-500 bg-clip-text text-transparent dark:from-indigo-400 dark:to-sky-400">
              herramientas inteligentes
            </span>
            , cálculos reales y retos virales.
          </h1>

          <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
            NexoTools reúne calculadoras financieras, utilidades privadas que no suben tus archivos y desafíos
            mentales diarios en una sola web ultrarrápida.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/reto-diario"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700"
            >
              <Flame className="h-4 w-4" />
              <span>Jugar Reto Diario</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/herramientas"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-5 py-3 text-sm font-bold text-slate-800 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              <Sparkles className="h-4 w-4 text-indigo-500" />
              <span>Abrir Micro-Herramientas</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Cuadrícula de los 5 módulos */}
      <section aria-labelledby="modules-heading">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 id="modules-heading" className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Explora los 5 módulos
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Cada módulo funciona de forma independiente y guarda tus preferencias localmente.
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {modules.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link
                key={mod.to}
                to={mod.to}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-indigo-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
              >
                <div>
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${mod.accentBg}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${mod.badgeColor}`}>
                      {mod.badge}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
                    {mod.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {mod.description}
                  </p>
                </div>

                <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                  <span>Abrir módulo</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Sección de acceso rápido */}
      <section
        aria-labelledby="quick-access-heading"
        className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8"
      >
        <h2 id="quick-access-heading" className="text-lg font-extrabold text-slate-900 dark:text-white">
          Acceso rápido directo
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Salta sin rodeos a la utilidad exacta que necesitas ahora.
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {quickShortcuts.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-800 transition hover:border-indigo-400 hover:bg-indigo-50/70 hover:text-indigo-700 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-200 dark:hover:border-indigo-600 dark:hover:bg-indigo-950/40 dark:hover:text-indigo-300"
            >
              <span className="flex items-center gap-2.5">
                <Icon className="h-4 w-4 text-indigo-500" />
                <span>{label}</span>
              </span>
              <ArrowRight className="h-4 w-4 opacity-60" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
