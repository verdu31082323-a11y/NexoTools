import { useCallback, useEffect, useRef, useState } from 'react';
import { Download, Image as ImageIcon, RefreshCw, Upload } from 'lucide-react';
import { formatBytes } from '../../utils/format';

type OutputFormat = 'image/webp' | 'image/jpeg' | 'image/png';

interface ImageStats {
  name: string;
  size: number;
  width: number;
  height: number;
  url: string;
}

const FORMAT_META: Record<OutputFormat, { label: string; ext: string }> = {
  'image/webp': { label: 'WebP (Ligero / Web)', ext: 'webp' },
  'image/jpeg': { label: 'JPG (Compatible)', ext: 'jpg' },
  'image/png': { label: 'PNG (Sin pérdida)', ext: 'png' },
};

export function ImageConverterTool() {
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sourceStats, setSourceStats] = useState<ImageStats | null>(null);
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [outputSize, setOutputSize] = useState<number>(0);
  const [outputDims, setOutputDims] = useState<{ width: number; height: number } | null>(null);
  const [format, setFormat] = useState<OutputFormat>('image/webp');
  const [quality, setQuality] = useState<number>(80);
  const [maxWidth, setMaxWidth] = useState<number>(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const sourceUrlRef = useRef<string | null>(null);
  const outputUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (sourceUrlRef.current) URL.revokeObjectURL(sourceUrlRef.current);
      if (outputUrlRef.current) URL.revokeObjectURL(outputUrlRef.current);
    };
  }, []);

  const loadFile = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Por favor selecciona un archivo de imagen válido (PNG, JPG, WebP, GIF, AVIF...).');
      return;
    }

    setErrorMsg(null);
    if (sourceUrlRef.current) URL.revokeObjectURL(sourceUrlRef.current);
    const objectUrl = URL.createObjectURL(file);
    sourceUrlRef.current = objectUrl;

    const img = new window.Image();
    img.onload = () => {
      setSourceFile(file);
      setSourceStats({
        name: file.name,
        size: file.size,
        width: img.naturalWidth,
        height: img.naturalHeight,
        url: objectUrl,
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      sourceUrlRef.current = null;
      setErrorMsg('No se pudo decodificar la imagen seleccionada.');
    };
    img.src = objectUrl;
  }, []);

  // Re-procesar automáticamente cuando cambian parámetros o archivo
  useEffect(() => {
    if (!sourceStats) return;

    let cancelled = false;
    setIsProcessing(true);

    const img = new window.Image();
    img.onload = () => {
      if (cancelled) return;

      const targetWidth =
        maxWidth > 0 && maxWidth < img.naturalWidth ? maxWidth : img.naturalWidth;
      const targetHeight = Math.round((img.naturalHeight * targetWidth) / img.naturalWidth);

      const canvas = document.createElement('canvas');
      canvas.width = targetWidth;
      canvas.height = targetHeight;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        setIsProcessing(false);
        setErrorMsg('Tu navegador no permite crear un contexto Canvas 2D.');
        return;
      }

      // JPG no soporta canal alfa: pintar fondo blanco para evitar transparencias negras
      if (format === 'image/jpeg') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, targetWidth, targetHeight);
      }

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

      const qualityParam = format === 'image/png' ? undefined : quality / 100;

      canvas.toBlob(
        (blob) => {
          if (cancelled) return;
          setIsProcessing(false);
          if (!blob) {
            setErrorMsg('Error al comprimir la imagen en este formato.');
            return;
          }
          if (outputUrlRef.current) URL.revokeObjectURL(outputUrlRef.current);
          const nextUrl = URL.createObjectURL(blob);
          outputUrlRef.current = nextUrl;
          setOutputUrl(nextUrl);
          setOutputSize(blob.size);
          setOutputDims({ width: targetWidth, height: targetHeight });
        },
        format,
        qualityParam,
      );
    };
    img.src = sourceStats.url;

    return () => {
      cancelled = true;
    };
  }, [sourceStats, format, quality, maxWidth]);

  const handleDownload = () => {
    if (!outputUrl || !sourceFile) return;
    const baseName = sourceFile.name.replace(/\.[^.]+$/, '');
    const ext = FORMAT_META[format].ext;
    const link = document.createElement('a');
    link.href = outputUrl;
    link.download = `${baseName}-nexotools.${ext}`;
    link.click();
  };

  const resetAll = () => {
    if (sourceUrlRef.current) URL.revokeObjectURL(sourceUrlRef.current);
    if (outputUrlRef.current) URL.revokeObjectURL(outputUrlRef.current);
    sourceUrlRef.current = null;
    outputUrlRef.current = null;
    setSourceFile(null);
    setSourceStats(null);
    setOutputUrl(null);
    setOutputSize(0);
    setOutputDims(null);
    setErrorMsg(null);
  };

  const savingsPct =
    sourceStats && outputSize > 0
      ? Math.round(((sourceStats.size - outputSize) / sourceStats.size) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {!sourceStats ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            const droppedFile = e.dataTransfer.files[0];
            if (droppedFile) loadFile(droppedFile);
          }}
          onClick={() => fileInputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
          }}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-16 text-center transition ${
            isDragging
              ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/30'
              : 'border-slate-300 bg-white hover:border-indigo-400 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-indigo-500 dark:hover:bg-slate-800/50'
          }`}
        >
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
            <Upload className="h-7 w-7" />
          </div>
          <p className="text-base font-bold text-slate-900 dark:text-white">
            Arrastra tu imagen aquí o haz clic para seleccionarla
          </p>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
            Compatible con PNG, JPG, WebP, GIF y SVG. Procesamiento local sin subidas.
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) loadFile(file);
            }}
          />
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Controles */}
          <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-5">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
                <ImageIcon className="h-5 w-5 text-indigo-500" />
                <span>Ajustes de salida</span>
              </h2>
              <button
                type="button"
                onClick={resetAll}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Cambiar imagen</span>
              </button>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                Formato de salida
              </label>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {(Object.keys(FORMAT_META) as OutputFormat[]).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setFormat(fmt)}
                    className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                      format === fmt
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    {FORMAT_META[fmt].label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-sm">
                <label htmlFor="img-quality" className="font-medium text-slate-700 dark:text-slate-300">
                  Calidad de compresión
                </label>
                <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                  {format === 'image/png' ? '100% (Sin pérdida)' : `${quality}%`}
                </span>
              </div>
              <input
                id="img-quality"
                type="range"
                min={10}
                max={100}
                step={5}
                disabled={format === 'image/png'}
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="w-full accent-indigo-600 disabled:opacity-40"
              />
              {format === 'image/png' && (
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  PNG es un formato sin pérdida; usa WebP o JPG para reducir drásticamente el peso.
                </p>
              )}
            </div>

            <div>
              <label htmlFor="img-maxwidth" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
                Redimensionar ancho máximo (opcional)
              </label>
              <select
                id="img-maxwidth"
                value={maxWidth}
                onChange={(e) => setMaxWidth(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value={0}>Tamaño original ({sourceStats.width} px)</option>
                <option value={1920}>Máx. 1920 px (Full HD)</option>
                <option value={1280}>Máx. 1280 px (Web)</option>
                <option value={800}>Máx. 800 px (Miniatura / Blog)</option>
              </select>
            </div>

            <button
              type="button"
              onClick={handleDownload}
              disabled={!outputUrl || isProcessing}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-50"
            >
              <Download className="h-4 w-4" />
              <span>Descargar imagen {FORMAT_META[format].ext.toUpperCase()}</span>
            </button>
          </div>

          {/* Comparativa */}
          <div className="space-y-4 lg:col-span-7">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Peso original</p>
                <p className="mt-1 font-mono text-xl font-bold text-slate-900 dark:text-white">
                  {formatBytes(sourceStats.size)}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {sourceStats.width} × {sourceStats.height} px
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Peso comprimido</p>
                <p className="mt-1 font-mono text-xl font-bold text-indigo-600 dark:text-indigo-400">
                  {isProcessing ? '...' : formatBytes(outputSize)}
                </p>
                {outputDims && (
                  <p className="mt-0.5 text-xs text-slate-500">
                    {outputDims.width} × {outputDims.height} px
                  </p>
                )}
              </div>

              <div
                className={`rounded-2xl border p-4 ${
                  savingsPct >= 0
                    ? 'border-emerald-200 bg-emerald-50/70 dark:border-emerald-900/50 dark:bg-emerald-950/20'
                    : 'border-amber-200 bg-amber-50/70 dark:border-amber-900/50 dark:bg-amber-950/20'
                }`}
              >
                <p className="text-xs font-medium text-slate-600 dark:text-slate-300">Diferencia</p>
                <p
                  className={`mt-1 font-mono text-xl font-bold ${
                    savingsPct >= 0
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-amber-600 dark:text-amber-400'
                  }`}
                >
                  {savingsPct >= 0 ? `-${savingsPct}%` : `+${Math.abs(savingsPct)}%`}
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {savingsPct >= 0 ? 'Ahorro de peso' : 'Mayor tamaño'}
                </p>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Vista previa procesada ({sourceStats.name})
              </p>
              <div className="flex max-h-96 items-center justify-center overflow-hidden rounded-xl bg-slate-100 p-3 dark:bg-slate-950">
                {outputUrl && (
                  <img
                    src={outputUrl}
                    alt="Vista previa comprimida"
                    className="max-h-88 w-auto rounded-lg object-contain shadow-sm"
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {errorMsg && (
        <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-300">
          {errorMsg}
        </p>
      )}
    </div>
  );
}
