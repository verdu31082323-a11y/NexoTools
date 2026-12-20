import { useMemo, useState } from 'react';
import { Braces, CheckCircle2, FileText, Minimize2, Sparkles, XCircle } from 'lucide-react';
import { analyzeAndFormatJson, cleanPdfText, type TextCleanOptions } from '../../utils/textCleaner';
import { CopyButton } from '../common/CopyButton';

type SubMode = 'json' | 'text';

const SAMPLE_JSON = `{"plataforma":"NexoTools","version":1,"modulos":["calculadoras","herramientas","test-logica","directorio","reto-diario"],"privacidad":{"servidor":false,"procesadoLocal":true}}`;

const SAMPLE_PDF_TEXT = `La productividad moderna re-
quiere herramientas rápidas y
privadas que funcionen sin fric-
ción.

Cuando copias texto   desde un PDF,
suelen aparecer   saltos de línea
rotos en mitad de cada frase   y es-
pacios dobles innecesarios.`;

export function JsonTextTool() {
  const [subMode, setSubMode] = useState<SubMode>('json');

  // Estado JSON
  const [jsonInput, setJsonInput] = useState(SAMPLE_JSON);
  const [indent, setIndent] = useState<2 | 4>(2);

  // Estado Limpiador de Texto
  const [rawText, setRawText] = useState(SAMPLE_PDF_TEXT);
  const [cleanOptions, setCleanOptions] = useState<TextCleanOptions>({
    joinBrokenLines: true,
    fixHyphenatedWords: true,
    collapseSpaces: true,
    trimEmptyLines: true,
  });

  const jsonResult = useMemo(() => analyzeAndFormatJson(jsonInput, indent), [jsonInput, indent]);
  const cleanedText = useMemo(() => cleanPdfText(rawText, cleanOptions), [rawText, cleanOptions]);

  const handleFormatJson = () => {
    if (jsonResult.valid) {
      setJsonInput(jsonResult.formatted);
    }
  };

  const handleMinifyJson = () => {
    if (jsonResult.valid) {
      setJsonInput(jsonResult.minified);
    }
  };

  return (
    <div className="space-y-6">
      <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <button
          type="button"
          onClick={() => setSubMode('json')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
            subMode === 'json'
              ? 'bg-indigo-600 text-white'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
          }`}
        >
          <Braces className="h-4 w-4" />
          <span>Formateador / Validador JSON</span>
        </button>
        <button
          type="button"
          onClick={() => setSubMode('text')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
            subMode === 'text'
              ? 'bg-indigo-600 text-white'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
          }`}
        >
          <FileText className="h-4 w-4" />
          <span>Limpiador de Texto (PDF)</span>
        </button>
      </div>

      {subMode === 'json' ? (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleFormatJson}
                disabled={!jsonResult.valid}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-40"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Formatear</span>
              </button>
              <button
                type="button"
                onClick={handleMinifyJson}
                disabled={!jsonResult.valid}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <Minimize2 className="h-3.5 w-3.5" />
                <span>Minificar</span>
              </button>
              <select
                aria-label="Indentación JSON"
                value={indent}
                onChange={(e) => setIndent(Number(e.target.value) as 2 | 4)}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <option value={2}>2 espacios</option>
                <option value={4}>4 espacios</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setJsonInput(SAMPLE_JSON)}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Cargar ejemplo
              </button>
              <button
                type="button"
                onClick={() => setJsonInput('')}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Limpiar
              </button>
              <CopyButton text={jsonResult.valid ? jsonResult.formatted : jsonInput} />
            </div>
          </div>

          <textarea
            aria-label="Editor JSON"
            rows={13}
            spellCheck={false}
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
            placeholder='{"clave": "valor"}'
            className="w-full rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs leading-relaxed text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 sm:text-sm"
          />

          <div
            className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-4 py-3 text-xs sm:text-sm ${
              jsonResult.valid
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300'
                : 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-300'
            }`}
          >
            <div className="flex items-center gap-2">
              {jsonResult.valid ? (
                <>
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span className="font-semibold">JSON válido</span>
                </>
              ) : (
                <>
                  <XCircle className="h-4 w-4 shrink-0" />
                  <span>
                    <strong>Error de sintaxis:</strong> {jsonResult.errorMessage}
                    {jsonResult.errorLine !== undefined &&
                      ` (Línea ${jsonResult.errorLine}, Columna ${jsonResult.errorColumn})`}
                  </span>
                </>
              )}
            </div>
            {jsonResult.valid && (
              <span className="font-mono text-xs">
                {jsonResult.stats.keysCount} claves · {jsonResult.stats.chars} caracteres
              </span>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap gap-3">
            {(
              [
                ['joinBrokenLines', 'Unir saltos de línea rotos (conservar párrafos)'],
                ['fixHyphenatedWords', 'Unir palabras partidas con guion (-)'],
                ['collapseSpaces', 'Eliminar espacios múltiples y tabuladores'],
                ['trimEmptyLines', 'Reducir líneas vacías repetidas'],
              ] as const
            ).map(([key, label]) => (
              <label
                key={key}
                className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              >
                <input
                  type="checkbox"
                  checked={cleanOptions[key]}
                  onChange={(e) =>
                    setCleanOptions((prev) => ({ ...prev, [key]: e.target.checked }))
                  }
                  className="h-4 w-4 rounded accent-indigo-600"
                />
                <span>{label}</span>
              </label>
            ))}
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div>
              <div className="mb-2 flex items-center justify-between">
                <label htmlFor="raw-pdf-text" className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Texto original sucio ({rawText.length} car.)
                </label>
                <button
                  type="button"
                  onClick={() => setRawText('')}
                  className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  Vaciar
                </button>
              </div>
              <textarea
                id="raw-pdf-text"
                rows={11}
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder="Pega aquí texto copiado de un PDF o documento..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-emerald-600 dark:text-emerald-400">
                  Texto limpio ({cleanedText.length} car.)
                </span>
                <CopyButton text={cleanedText} label="Copiar texto limpio" />
              </div>
              <textarea
                readOnly
                aria-label="Texto limpio resultante"
                rows={11}
                value={cleanedText}
                className="w-full rounded-xl border border-emerald-200 bg-emerald-50/40 p-3.5 text-sm leading-relaxed text-slate-900 focus:outline-none dark:border-emerald-900/50 dark:bg-emerald-950/15 dark:text-slate-100"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
