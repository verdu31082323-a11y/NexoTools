import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Brain,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Play,
  RotateCcw,
  Share2,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { SEO } from '../components/common/SEO';
import { SectionHeader } from '../components/common/SectionHeader';
import { CopyButton } from '../components/common/CopyButton';
import { LogicStoryCardPreview } from '../components/logic/LogicStoryCardPreview';
import { getLogicRankProfile, LOGIC_QUESTIONS } from '../data/logicQuestions';
import { useLocalStorage } from '../hooks/useLocalStorage';

type TestStage = 'intro' | 'running' | 'finished';

interface BestLogicRecord {
  score: number;
  avgSeconds: number;
  rankTitle: string;
}

interface AnswerLog {
  questionId: number;
  selectedIndex: number;
  isCorrect: boolean;
  elapsedSeconds: number;
}

export function LogicTestPage() {
  const [stage, setStage] = useState<TestStage>('intro');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<AnswerLog[]>([]);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [showExplanations, setShowExplanations] = useState(false);

  const [bestRecord, setBestRecord] = useLocalStorage<BestLogicRecord | null>(
    'nexotools_logic_best',
    null,
  );

  const questionStartRef = useRef<number>(Date.now());
  const testStartRef = useRef<number>(Date.now());

  useEffect(() => {
    if (stage !== 'running') return;
    const interval = window.setInterval(() => {
      setElapsedMs(Date.now() - testStartRef.current);
    }, 100);
    return () => window.clearInterval(interval);
  }, [stage]);

  const startTest = () => {
    const now = Date.now();
    testStartRef.current = now;
    questionStartRef.current = now;
    setCurrentIndex(0);
    setAnswers([]);
    setElapsedMs(0);
    setShowExplanations(false);
    setStage('running');
  };

  const handleSelectOption = (optionIndex: number) => {
    const now = Date.now();
    const question = LOGIC_QUESTIONS[currentIndex];
    const qSeconds = Math.max(0.3, (now - questionStartRef.current) / 1000);
    const isCorrect = optionIndex === question.correctIndex;

    const nextAnswers: AnswerLog[] = [
      ...answers,
      {
        questionId: question.id,
        selectedIndex: optionIndex,
        isCorrect,
        elapsedSeconds: qSeconds,
      },
    ];

    setAnswers(nextAnswers);

    if (currentIndex + 1 < LOGIC_QUESTIONS.length) {
      questionStartRef.current = now;
      setCurrentIndex((prev) => prev + 1);
    } else {
      const finalScore = nextAnswers.filter((a) => a.isCorrect).length;
      const totalSec = nextAnswers.reduce((acc, a) => acc + a.elapsedSeconds, 0);
      const avgSec = totalSec / nextAnswers.length;
      const profile = getLogicRankProfile(finalScore, avgSec);

      setBestRecord((prev) => {
        if (
          !prev ||
          finalScore > prev.score ||
          (finalScore === prev.score && avgSec < prev.avgSeconds)
        ) {
          return {
            score: finalScore,
            avgSeconds: Number(avgSec.toFixed(1)),
            rankTitle: profile.title,
          };
        }
        return prev;
      });

      setStage('finished');
    }
  };

  const summary = useMemo(() => {
    const total = LOGIC_QUESTIONS.length;
    const score = answers.filter((a) => a.isCorrect).length;
    const totalSeconds = answers.reduce((acc, a) => acc + a.elapsedSeconds, 0);
    const avgSeconds = answers.length > 0 ? totalSeconds / answers.length : 0;
    const profile = getLogicRankProfile(score, avgSeconds);
    const siteHost =
      typeof window !== 'undefined' && window.location.host
        ? `${window.location.host}/test-logica`
        : 'nexotools.app/test-logica';

    const shareUrl =
      typeof window !== 'undefined' && window.location.origin.startsWith('http')
        ? `${window.location.origin}/test-logica`
        : 'https://nexotools.app/test-logica';

    const squares = answers.map((a) => (a.isCorrect ? '🟩' : '🟥')).join('');
    const shareText = `🧠 Test de Lógica NexoTools\nResultado: ${score}/${total} (${profile.title})\n⏱️ Media: ${avgSeconds.toFixed(1)}s/pregunta\n${squares}\n\n¿Puedes superarme? 👉 ${shareUrl}`;

    return {
      total,
      score,
      totalSeconds,
      avgSeconds,
      profile,
      siteHost,
      shareText,
      answersCorrectness: answers.map((a) => a.isCorrect),
    };
  }, [answers]);

  const currentQuestion = LOGIC_QUESTIONS[currentIndex];

  return (
    <div>
      <SEO
        title="Test Viral de Lógica y Patrones (Con Tarjeta para Stories)"
        description="Pon a prueba tu agilidad mental con 10 preguntas cronometradas de lógica y secuencias. Descarga tu tarjeta 1080x1920 para Instagram Stories o TikTok."
        path="/test-logica"
      />

      <SectionHeader
        badge="Reto Cronometrado"
        badgeIcon={<Brain className="h-3.5 w-3.5" />}
        title="Test Viral de Lógica y Patrones"
        subtitle="10 preguntas progresivas de secuencias numéricas, deducción y razonamiento rápido. Consigue tu rango y descarga tu tarjeta 1080×1920."
      />

      {stage === 'intro' && (
        <div className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
            <Sparkles className="h-8 w-8" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            ¿Qué tan rápido detectas patrones?
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Responderás 10 desafíos (3 fáciles, 4 medios y 3 difíciles) mientras medimos tu tiempo medio de
            respuesta. Al terminar generarás una tarjeta lista para compartir en Stories, TikTok o WhatsApp.
          </p>

          {bestRecord && (
            <div className="mx-auto mt-6 inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300">
              <Award className="h-4 w-4" />
              <span>
                Tu mejor marca: {bestRecord.score}/10 · {bestRecord.avgSeconds}s/preg. ({bestRecord.rankTitle})
              </span>
            </div>
          )}

          <div className="mt-8">
            <button
              type="button"
              onClick={startTest}
              className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-8 py-4 text-base font-bold text-white shadow-md transition hover:bg-indigo-700"
            >
              <Play className="h-5 w-5" />
              <span>Comenzar test ahora</span>
            </button>
          </div>
        </div>
      )}

      {stage === 'running' && currentQuestion && (
        <div className="mx-auto max-w-2xl space-y-6">
          {/* Barra superior de progreso */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-2 flex items-center justify-between text-xs font-semibold">
              <span className="text-slate-600 dark:text-slate-300">
                Pregunta {currentIndex + 1} de {LOGIC_QUESTIONS.length}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 ${
                  currentQuestion.difficulty === 'Fácil'
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                    : currentQuestion.difficulty === 'Medio'
                      ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                      : 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                }`}
              >
                {currentQuestion.difficulty} · {currentQuestion.category}
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-indigo-600 dark:text-indigo-400">
                <Clock className="h-3.5 w-3.5" />
                {(elapsedMs / 1000).toFixed(1)}s
              </span>
            </div>

            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                style={{ width: `${((currentIndex + 1) / LOGIC_QUESTIONS.length) * 100}%` }}
              />
            </div>
          </div>

          {/* Tarjeta de pregunta */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
            <h2 className="text-lg font-bold leading-snug text-slate-900 dark:text-white sm:text-xl">
              {currentQuestion.prompt}
            </h2>

            <div className="mt-6 grid gap-3">
              {currentQuestion.options.map((option, idx) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => handleSelectOption(idx)}
                  className="group flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-left text-sm font-medium text-slate-800 transition hover:border-indigo-500 hover:bg-indigo-50/70 dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-100 dark:hover:border-indigo-500 dark:hover:bg-indigo-950/40 sm:text-base"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-slate-300 bg-white font-mono text-xs font-bold text-slate-600 group-hover:border-indigo-500 group-hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span>{option}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {stage === 'finished' && (
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Resumen y acciones */}
          <div className="space-y-6 lg:col-span-7">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
              <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                <Award className="h-3.5 w-3.5" />
                <span>{summary.profile.percentileLabel}</span>
              </div>

              <h2 className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
                {summary.profile.title}
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                {summary.profile.subtitle}
              </p>

              <div className="mt-6 grid grid-cols-3 gap-3">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/60">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Puntuación</p>
                  <p className="mt-1 font-mono text-2xl font-extrabold text-indigo-600 dark:text-indigo-400">
                    {summary.score}/{summary.total}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/60">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Tiempo medio</p>
                  <p className="mt-1 font-mono text-2xl font-extrabold text-slate-900 dark:text-white">
                    {summary.avgSeconds.toFixed(1)}s
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/60">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Tiempo total</p>
                  <p className="mt-1 font-mono text-2xl font-extrabold text-slate-900 dark:text-white">
                    {Math.round(summary.totalSeconds)}s
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <CopyButton
                  text={summary.shareText}
                  label="Copiar texto para compartir (WhatsApp/X)"
                  copiedLabel="¡Texto copiado!"
                  className="py-2.5 px-4 font-semibold"
                />
                <button
                  type="button"
                  onClick={startTest}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Repetir test</span>
                </button>
              </div>
            </div>

            {/* Revisión de respuestas */}
            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => setShowExplanations((prev) => !prev)}
                className="flex w-full items-center justify-between px-6 py-4 text-left text-sm font-bold text-slate-900 hover:bg-slate-50 dark:text-white dark:hover:bg-slate-800/50"
              >
                <span>Revisar soluciones y explicaciones ({summary.score}/10 aciertos)</span>
                {showExplanations ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </button>

              {showExplanations && (
                <div className="divide-y divide-slate-100 border-t border-slate-200 dark:divide-slate-800 dark:border-slate-800">
                  {LOGIC_QUESTIONS.map((q, idx) => {
                    const log = answers[idx];
                    const isOk = log?.isCorrect ?? false;
                    return (
                      <div key={q.id} className="p-5">
                        <div className="flex items-start gap-2.5">
                          {isOk ? (
                            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" />
                          ) : (
                            <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-500" />
                          )}
                          <div className="space-y-1 text-sm">
                            <p className="font-semibold text-slate-900 dark:text-white">
                              {idx + 1}. {q.prompt}
                            </p>
                            <p className="text-xs text-slate-600 dark:text-slate-400">
                              Tu respuesta:{' '}
                              <span className={isOk ? 'font-semibold text-emerald-600' : 'font-semibold text-rose-600'}>
                                {log ? q.options[log.selectedIndex] : '-'}
                              </span>{' '}
                              · Correcta:{' '}
                              <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                                {q.options[q.correctIndex]}
                              </span>
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{q.explanation}</p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Tarjeta visual 1080x1920 */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-5">
            <div className="mb-4 flex items-center justify-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <Share2 className="h-4 w-4 text-indigo-500" />
              <span>Tu tarjeta para Stories / TikTok</span>
            </div>
            <LogicStoryCardPreview
              payload={{
                score: summary.score,
                total: summary.total,
                avgSeconds: summary.avgSeconds,
                totalSeconds: summary.totalSeconds,
                answersCorrectness: summary.answersCorrectness,
                profile: summary.profile,
                siteUrl: summary.siteHost,
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
