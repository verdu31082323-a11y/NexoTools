import { DAILY_CHALLENGES, type DailyChallenge } from '../data/dailyChallenges';

export type TemperatureState = 'exact' | 'very-close' | 'close' | 'far';
export type GuessDirection = 'match' | 'higher' | 'lower';

export interface GuessEvaluation {
  guess: number;
  state: TemperatureState;
  direction: GuessDirection;
  label: string;
  emoji: '🟩' | '🟨' | '🟧' | '🟥';
  proximityPct: number;
}

export function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDayIndexFromKey(dateKey: string): number {
  const [y, m, d] = dateKey.split('-').map(Number);
  const currentUtc = Date.UTC(y, m - 1, d);
  const epochUtc = Date.UTC(2025, 0, 1);
  return Math.max(0, Math.floor((currentUtc - epochUtc) / 86_400_000));
}

export function getDailyChallengeForDate(dateKey: string): {
  challenge: DailyChallenge;
  challengeNumber: number;
} {
  const dayIndex = getDayIndexFromKey(dateKey);
  const idx = dayIndex % DAILY_CHALLENGES.length;
  return {
    challenge: DAILY_CHALLENGES[idx],
    challengeNumber: dayIndex + 1,
  };
}

export function evaluateGuess(guess: number, challenge: DailyChallenge): GuessEvaluation {
  const target = challenge.answer;
  const diff = Math.abs(guess - target);

  // Determinar si se considera acierto exacto
  let isExact = false;
  if (challenge.toleranceAbs !== undefined) {
    isExact = diff <= challenge.toleranceAbs;
  } else {
    const tol = challenge.tolerancePct ?? 0.02;
    isExact = target === 0 ? diff === 0 : diff / Math.abs(target) <= tol;
  }

  if (isExact) {
    return {
      guess,
      state: 'exact',
      direction: 'match',
      label: '¡Exacto!',
      emoji: '🟩',
      proximityPct: 100,
    };
  }

  const direction: GuessDirection = guess < target ? 'higher' : 'lower';
  const relError =
    challenge.toleranceAbs !== undefined && Math.abs(target) < 3000 && challenge.unit === ''
      ? diff / 50 // Para años: 5 años = 0.10, 25 años = 0.50
      : Math.abs(target) > 0
        ? diff / Math.abs(target)
        : diff;

  let state: TemperatureState;
  let emoji: '🟨' | '🟧' | '🟥';
  let label: string;

  if (relError <= 0.12) {
    state = 'very-close';
    emoji = '🟨';
    label = direction === 'higher' ? 'Muy cerca (un poco más alto)' : 'Muy cerca (un poco más bajo)';
  } else if (relError <= 0.35) {
    state = 'close';
    emoji = '🟧';
    label = direction === 'higher' ? 'Más alto' : 'Más bajo';
  } else {
    state = 'far';
    emoji = '🟥';
    label = direction === 'higher' ? 'Mucho más alto' : 'Mucho más bajo';
  }

  // Barra de proximidad de 5% a 96%
  const proximityPct = Math.round(Math.max(5, Math.min(96, 100 * Math.exp(-relError * 1.9))));

  return {
    guess,
    state,
    direction,
    label,
    emoji,
    proximityPct,
  };
}

export function formatChallengeValue(value: number, challenge: DailyChallenge): string {
  const formattedNum = new Intl.NumberFormat('es-ES', {
    maximumFractionDigits: 3,
    useGrouping: challenge.unit !== '', // No poner punto de millar en años (ej. 2007)
  }).format(value);

  if (!challenge.unit) return formattedNum;
  if (challenge.unitPosition === 'prefix') return `${challenge.unit}${formattedNum}`;
  return `${formattedNum} ${challenge.unit}`;
}

export function buildDailyShareText(params: {
  challengeNumber: number;
  won: boolean;
  guesses: GuessEvaluation[];
  maxAttempts: number;
  siteUrl: string;
}): string {
  const { challengeNumber, won, guesses, maxAttempts, siteUrl } = params;
  const scoreLabel = won ? `${guesses.length}/${maxAttempts}` : `X/${maxAttempts}`;

  const rows = guesses.map((g) => {
    const arrow = g.direction === 'match' ? '🎯' : g.direction === 'higher' ? '⬆️' : '⬇️';
    return `${g.emoji} ${arrow}`;
  });

  return `🔥 NexoTools Reto Diario #${challengeNumber}\nResultado: ${scoreLabel}\n\n${rows.join('\n')}\n\nJuega hoy 👉 ${siteUrl}`;
}
