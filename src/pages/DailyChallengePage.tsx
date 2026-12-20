import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Flame,
  HelpCircle,
  Lightbulb,
  Shuffle,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import { SEO } from '../components/common/SEO';
import { SectionHeader } from '../components/common/SectionHeader';
import { CopyButton } from '../components/common/CopyButton';
import { DAILY_CHALLENGES, type DailyChallenge } from '../data/dailyChallenges';
import { useLocalStorage } from '../hooks/useLocalStorage';
import {
  buildDailyShareText,
  evaluateGuess,
  formatChallengeValue,
  getDailyChallengeForDate,
  getLocalDateKey,
  type GuessEvaluation,
} from '../utils/dailyEngine';

const MAX_ATTEMPTS = 5;

export interface DailyStats {
  played: number;
  won: number;
  currentStreak: number;
  maxStreak: number;
  lastCompletedDate: string | null;
}

export interface DailyGameState {
  dateKey: string;
  challengeId: number;
  guesses: GuessEvaluation[];
  status: 'playing' | 'won' | 'lost';
}

const INITIAL_STATS: DailyStats = {
  played: 0,
  won: 0,
  currentStreak: 0,
  maxStreak: 0,
  lastCompletedDate: null,
};

function getTimeUntilMidnight(): string {
  const now = new Date();
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0);
  const diffSec = Math.max(0, Math.floor((midnight.getTime() - now.getTime()) / 1000));
  const h = String(Math.floor(diffSec / 3600)).padStart(2, '0');
  const m = String(Math.floor((diffSec % 3600) / 60)).padStart(2, '0');
  const s = String(diffSec % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

export function DailyChallengePage() {
  const todayKey = getLocalDateKey();
  const { challenge: dailyChallenge, challengeNumber } = useMemo(
    () => getDailyChallengeForDate(todayKey),
    [todayKey],
  );

  const [mode, setMode] = useState<'daily' | 'practice'>('daily');
  const [inputVal, setInputVal] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [countdown, setCountdown] = useState(getTimeUntilMidnight);

  const [stats, setStats] = useLocalStorage<DailyStats>('nexotools_daily_stats', INITIAL_STATS);
  const [savedDailyState, setSavedDailyState] = useLocalStorage<DailyGameState>(
    'nexotools_daily_state',
    {
      dateKey: todayKey,
      challengeId: dailyChallenge.id,
      guesses: [],
      status: 'playing',
    },
  );

  // Estado de Práctica Libre (no afecta racha diaria)
  const [practiceIndex, setPracticeIndex] = useState(() =>
    Math.floor(Math.random() * DAILY_CHALLENGES.length),
  );
  const [practiceGuesses, setPracticeGuesses] = useState<GuessEvaluation[]>([]);
  const [practiceStatus, setPracticeStatus] = useState<'playing' | 'won' | 'lost'>('playing');

  // Reset automático si cambia el día
  useEffect(() => {
    if (savedDailyState.dateKey !== todayKey) {
      setSavedDailyState({
        dateKey: todayKey,
        challengeId: dailyChallenge.id,
        guesses: [],
        status: 'playing',
      });
    }
  }, [todayKey, dailyChallenge.id, savedDailyState.dateKey, setSavedDailyState]);

  useEffect(() => {
    const id = window.setInterval(() => setCountdown(getTimeUntilMidnight()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const activeChallenge: DailyChallenge =
    mode === 'daily' ? dailyChallenge : DAILY_CHALLENGES[practiceIndex];

  const activeGuesses = mode === 'daily' ? savedDailyState.guesses : practiceGuesses;
  const activeStatus = mode === 'daily' ? savedDailyState.status : practiceStatus;

  const handleGuessSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (activeStatus !== 'playing') return;

    const normalized = inputVal.trim().replace(',', '.');
    const parsed = Number(normalized);
    if (!normalized || !Number.isFinite(parsed)) return;

    const evaluation = evaluateGuess(parsed, activeChallenge);
    const nextGuesses = [...activeGuesses, evaluation];
    const isWon = evaluation.state === 'exact';
    const isLost = !isWon && nextGuesses.length >= MAX_ATTEMPTS;
    const nextStatus: 'playing' | 'won' | 'lost' = isWon ? 'won' : isLost ? 'lost' : 'playing';

    setInputVal('');

    if (mode === 'daily') {
      setSavedDailyState({
        dateKey: todayKey,
        challengeId: dailyChallenge.id,
        guesses: nextGuesses,
        status: nextStatus,
      });

      if (nextStatus !== 'playing' && stats.lastCompletedDate !== todayKey) {
        setStats((prev) => {
          const newPlayed = prev.played + 1;
          const newWon = isWon ? prev.won + 1 : prev.won;

          // Comprobar si ayer completó el reto para mantener racha
          const yesterday = new Date();
          yesterday.setDate(yesterday.getDate() - 1);
          const yesterdayKey = getLocalDateKey(yesterday);
          const continuesStreak = prev.lastCompletedDate === yesterdayKey;

          const newStreak = isWon ? (continuesStreak ? prev.currentStreak + 1 : 1) : 0;
          return {
            played: newPlayed,
            won: newWon,
            currentStreak: newStreak,
            maxStreak: Math.max(prev.maxStreak, newStreak),
            lastCompletedDate: todayKey,
          };
        });
      }
    } else {
      setPracticeGuesses(nextGuesses);
      setPracticeStatus(nextStatus);
    }
  };

  const loadNewPracticeChallenge = () => {
    let nextIdx = Math.floor(Math.random() * DAILY_CHALLENGES.length);
    if (nextIdx === practiceIndex && DAILY_CHALLENGES.length > 1) {
      nextIdx = (nextIdx + 1) % DAILY_CHALLENGES.length;
    }
    setPracticeIndex(nextIdx);
    setPracticeGuesses([]);
    setPracticeStatus('playing');
    setShowHint(false);
    setInputVal('');
  };

  const winRate = stats.played > 0 ? Math.round((stats.won / stats.played) * 100) : 0;

  const shareText = useMemo(() => {
    const shareUrl =
      typeof window !== 'undefined' && window.location.origin.startsWith('http')
        ? `${window.location.origin}/reto-diario`
        : 'https://nexotools.app/reto-diario';

    return buildDailyShareText({
      challengeNumber,
      won: savedDailyState.status === 'won',
      guesses: savedDailyState.guesses,
      maxAttempts: MAX_ATTEMPTS,
      siteUrl: shareUrl,
    });
  }, [challengeNumber, savedDailyState.status, savedDailyState.guesses]);

  const badgeColorMap = {
    exact: 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300',
    'very-close': 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300',
    close: 'border-orange-300 bg-orange-50 text-orange-800 dark:border-orange-800 dark:bg-orange-950/40 dark:text-orange-300',
    far: 'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300',
  };

  const barColorMap = {
    exact: 'bg-emerald-500',
    'very-close': 'bg-amber-400',
    close: 'bg-orange-500',
    far: 'bg-rose-500',
  };

  return (
    <div>
      <SEO
        title="Reto Diario de Estimación — Adivina el Dato del Día"
        description="Juego diario tipo Wordle de estimación numérica: adivina récords, años históricos y cifras científicas en 5 intentos y comparte tu resultado sin spoilers."
        path="/reto-diario"
      />

      <SectionHeader
        badge={mode === 'daily' ? `Reto #${challengeNumber} · ${todayKey}` : 'Modo Práctica Libre'}
        badgeIcon={<Flame className="h-3.5 w-3.5" />}
        title="Reto Diario de Estimación"
        subtitle="Adivina el dato numérico en 5 intentos usando pistas de temperatura y proximidad. Todos los jugadores tienen el mismo reto cada día."
        rightSlot={
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => {
                setMode('daily');
                setShowHint(false);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition ${
                mode === 'daily'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <Flame className="h-3.5 w-3.5" />
              <span>Reto del Día</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('practice');
                setShowHint(false);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition ${
                mode === 'practice'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <Shuffle className="h-3.5 w-3.5" />
              <span>Práctica libre</span>
            </button>
          </div>
        }
      />

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Columna principal de juego */}
        <div className="space-y-6 lg:col-span-8">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                {activeChallenge.category}
              </span>
              <span className="font-mono text-xs font-semibold text-slate-500 dark:text-slate-400">
                Intento {Math.min(activeGuesses.length + (activeStatus === 'playing' ? 1 : 0), MAX_ATTEMPTS)} de {MAX_ATTEMPTS}
              </span>
            </div>

            <h2 className="text-xl font-extrabold leading-snug text-slate-900 dark:text-white sm:text-2xl">
              {activeChallenge.question}
            </h2>

            {/* Pista opcional a partir del intento 2 */}
            {activeStatus === 'playing' && activeGuesses.length >= 2 && (
              <div className="mt-4">
                {!showHint ? (
                  <button
                    type="button"
                    onClick={() => setShowHint(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-600 hover:underline dark:text-amber-400"
                  >
                    <Lightbulb className="h-3.5 w-3.5" />
                    <span>Ver pista opcional</span>
                  </button>
                ) : (
                  <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
                    <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                    <span>{activeChallenge.hint}</span>
                  </div>
                )}
              </div>
            )}

            {/* Formulario de intento */}
            {activeStatus === 'playing' && (
              <form onSubmit={handleGuessSubmit} className="mt-6 flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                  <input
                    type="number"
                    step="any"
                    required
                    value={inputVal}
                    onChange={(e) => setInputVal(e.target.value)}
                    placeholder={`Escribe tu estimación${activeChallenge.unit ? ` (${activeChallenge.unit})` : ''}...`}
                    aria-label="Tu estimación numérica"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-mono text-base font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700"
                >
                  Comprobar
                </button>
              </form>
            )}

            {/* Lista de intentos */}
            <div className="mt-6 space-y-3">
              {activeGuesses.map((g, idx) => (
                <div
                  key={`${idx}-${g.guess}`}
                  className={`rounded-2xl border p-3.5 transition ${badgeColorMap[g.state]}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="text-base" aria-hidden="true">
                        {g.emoji}
                      </span>
                      <span className="font-mono text-base font-bold">
                        {formatChallengeValue(g.guess, activeChallenge)}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs font-bold sm:text-sm">
                      {g.direction === 'higher' && <ArrowUp className="h-4 w-4" />}
                      {g.direction === 'lower' && <ArrowDown className="h-4 w-4" />}
                      {g.direction === 'match' && <CheckCircle2 className="h-4 w-4" />}
                      <span>{g.label}</span>
                    </div>
                  </div>

                  {/* Barra de proximidad */}
                  <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${barColorMap[g.state]}`}
                      style={{ width: `${g.proximityPct}%` }}
                    />
                  </div>
                </div>
              ))}

              {/* Ranuras vacías restantes */}
              {activeStatus === 'playing' &&
                Array.from({ length: MAX_ATTEMPTS - activeGuesses.length }).map((_, idx) => (
                  <div
                    key={`empty-${idx}`}
                    className="flex h-12 items-center rounded-2xl border border-dashed border-slate-200 px-4 text-xs text-slate-400 dark:border-slate-800 dark:text-slate-600"
                  >
                    Intento {activeGuesses.length + idx + 1} disponible
                  </div>
                ))}
            </div>

            {/* Resultado final */}
            {activeStatus !== 'playing' && (
              <div
                className={`mt-6 rounded-2xl border p-5 ${
                  activeStatus === 'won'
                    ? 'border-emerald-200 bg-emerald-50/80 dark:border-emerald-900/60 dark:bg-emerald-950/30'
                    : 'border-rose-200 bg-rose-50/80 dark:border-rose-900/60 dark:bg-rose-950/30'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {activeStatus === 'won' ? (
                    <CheckCircle2 className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <XCircle className="h-6 w-6 text-rose-600 dark:text-rose-400" />
                  )}
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                    {activeStatus === 'won'
                      ? `¡Conseguido en ${activeGuesses.length} ${activeGuesses.length === 1 ? 'intento' : 'intentos'}!`
                      : '¡Se acabaron los 5 intentos!'}
                  </h3>
                </div>

                <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
                  La respuesta exacta es:{' '}
                  <strong className="font-mono text-base text-slate-900 dark:text-white">
                    {formatChallengeValue(activeChallenge.answer, activeChallenge)}
                  </strong>
                </p>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {activeChallenge.funFact}
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  {mode === 'daily' ? (
                    <>
                      <CopyButton
                        text={shareText}
                        label="Compartir resultado (sin spoilers)"
                        copiedLabel="¡Cuadrícula copiada!"
                        className="bg-emerald-600 text-white border-0 hover:bg-emerald-700 dark:bg-emerald-600 dark:text-white dark:hover:bg-emerald-500"
                      />
                      <button
                        type="button"
                        onClick={() => setMode('practice')}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        <Sparkles className="h-4 w-4 text-indigo-500" />
                        <span>Seguir en Práctica libre</span>
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={loadNewPracticeChallenge}
                      className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-700"
                    >
                      <Shuffle className="h-4 w-4" />
                      <span>Otro reto aleatorio</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Columna derecha: estadísticas y reglas */}
        <div className="space-y-6 lg:col-span-4">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex items-center gap-2">
              <Trophy className="h-5 w-5 text-amber-500" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Tus estadísticas diarias</h3>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-slate-50 p-3.5 text-center dark:bg-slate-800/70">
                <p className="font-mono text-2xl font-extrabold text-slate-900 dark:text-white">
                  {stats.played}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Jugadas</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-3.5 text-center dark:bg-slate-800/70">
                <p className="font-mono text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
                  {winRate}%
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Victorias</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-3.5 text-center dark:bg-slate-800/70">
                <p className="font-mono text-2xl font-extrabold text-indigo-600 dark:text-indigo-400">
                  {stats.currentStreak}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Racha actual</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-3.5 text-center dark:bg-slate-800/70">
                <p className="font-mono text-2xl font-extrabold text-amber-500">{stats.maxStreak}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Racha máxima</p>
              </div>
            </div>

            <div className="mt-5 rounded-2xl border border-slate-100 bg-slate-50 p-3.5 text-center dark:border-slate-800 dark:bg-slate-950">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Próximo reto diario en
              </p>
              <p className="mt-1 font-mono text-xl font-bold text-slate-900 dark:text-white">
                {countdown}
              </p>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-3 flex items-center gap-2">
              <HelpCircle className="h-4 w-4 text-indigo-500" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Código de colores</h3>
            </div>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
              <li className="flex items-center gap-2">
                <span>🟩</span>
                <span>
                  <strong>Exacto:</strong> dentro del margen de acierto del reto.
                </span>
              </li>
              <li className="flex items-center gap-2">
                <span>🟨</span>
                <span>
                  <strong>Muy cerca:</strong> diferencia inferior al ~12%.
                </span>
              </li>
              <li className="flex items-center gap-2">
                <span>🟧</span>
                <span>
                  <strong>Templado:</strong> diferencia entre 12% y 35%.
                </span>
              </li>
              <li className="flex items-center gap-2">
                <span>🟥</span>
                <span>
                  <strong>Frío:</strong> lejos del valor objetivo.
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
