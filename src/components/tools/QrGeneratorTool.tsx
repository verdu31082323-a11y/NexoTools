import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Download, QrCode, AlertCircle } from 'lucide-react';

type ErrorCorrectionLevel = 'L' | 'M' | 'Q' | 'H';

const QUICK_PRESETS = [
  { label: 'Web / URL', value: 'https://nexotools.app' },
  { label: 'Wi-Fi', value: 'WIFI:T:WPA;S:MiRedWiFi;P:TuClaveSegura;;' },
  { label: 'WhatsApp', value: 'https://wa.me/34600000000?text=Hola%20desde%20NexoTools' },
  { label: 'Email', value: 'mailto:hola@ejemplo.com?subject=Consulta' },
];

export function QrGeneratorTool() {
  const [text, setText] = useState('https://nexotools.app');
  const [fgColor, setFgColor] = useState('#0f172a');
  const [bgColor, setBgColor] = useState('#ffffff');
  const [size, setSize] = useState<256 | 512 | 1024>(512);
  const [level, setLevel] = useState<ErrorCorrectionLevel>('M');
  const [dataUrl, setDataUrl] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const content = text.trim();
    if (!content) {
      setDataUrl('');
      setErrorMsg(null);
      return;
    }

    let cancelled = false;
    QRCode.toDataURL(content, {
      width: size,
      margin: 2,
      errorCorrectionLevel: level,
      color: {
        dark: fgColor,
        light: bgColor,
      },
    })
      .then((url) => {
        if (!cancelled) {
          setDataUrl(url);
          setErrorMsg(null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setErrorMsg('El texto introducido supera la capacidad máxima para este nivel de corrección.');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [text, fgColor, bgColor, size, level]);

  const handleDownload = () => {
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `codigo-qr-${size}px.png`;
    link.click();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-7">
        <div className="flex items-center gap-2">
          <QrCode className="h-5 w-5 text-indigo-500" />
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Contenido y diseño del QR</h2>
        </div>

        <div>
          <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Plantillas rápidas
          </span>
          <div className="flex flex-wrap gap-2">
            {QUICK_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => setText(preset.value)}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:text-indigo-400"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="qr-input" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
            URL o texto a codificar
          </label>
          <textarea
            id="qr-input"
            rows={3}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Pega una URL, texto, credenciales Wi-Fi..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="qr-fg" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Color del código
            </label>
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2 dark:border-slate-700 dark:bg-slate-800">
              <input
                id="qr-fg"
                type="color"
                value={fgColor}
                onChange={(e) => setFgColor(e.target.value)}
                className="h-8 w-10 cursor-pointer rounded border-0 bg-transparent"
              />
              <span className="font-mono text-xs uppercase text-slate-600 dark:text-slate-300">{fgColor}</span>
            </div>
          </div>

          <div>
            <label htmlFor="qr-bg" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Color de fondo
            </label>
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2 dark:border-slate-700 dark:bg-slate-800">
              <input
                id="qr-bg"
                type="color"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
                className="h-8 w-10 cursor-pointer rounded border-0 bg-transparent"
              />
              <span className="font-mono text-xs uppercase text-slate-600 dark:text-slate-300">{bgColor}</span>
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="qr-size" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Resolución de descarga
            </label>
            <select
              id="qr-size"
              value={size}
              onChange={(e) => setSize(Number(e.target.value) as 256 | 512 | 1024)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <option value={256}>256 × 256 px (Ligero)</option>
              <option value={512}>512 × 512 px (Recomendado)</option>
              <option value={1024}>1024 × 1024 px (Alta calidad / Impresión)</option>
            </select>
          </div>

          <div>
            <label htmlFor="qr-ecl" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Corrección de errores
            </label>
            <select
              id="qr-ecl"
              value={level}
              onChange={(e) => setLevel(e.target.value as ErrorCorrectionLevel)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <option value="L">Baja (L - 7%)</option>
              <option value="M">Media (M - 15%)</option>
              <option value="Q">Alta (Q - 25%)</option>
              <option value="H">Máxima (H - 30%)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Vista previa */}
      <div className="flex flex-col items-center justify-between rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-5">
        <div className="w-full">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Vista previa instantánea
          </h3>
        </div>

        <div className="my-6 flex min-h-64 w-full items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-950">
          {errorMsg ? (
            <div className="flex max-w-xs flex-col items-center gap-2 text-rose-600 dark:text-rose-400">
              <AlertCircle className="h-8 w-8" />
              <p className="text-xs">{errorMsg}</p>
            </div>
          ) : dataUrl ? (
            <img
              src={dataUrl}
              alt="Código QR generado"
              className="h-56 w-56 rounded-xl shadow-md"
            />
          ) : (
            <p className="text-sm text-slate-400">Escribe algo para generar tu QR</p>
          )}
        </div>

        <button
          type="button"
          onClick={handleDownload}
          disabled={!dataUrl}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Download className="h-4 w-4" />
          <span>Descargar PNG ({size}×{size} px)</span>
        </button>
      </div>
    </div>
  );
}
