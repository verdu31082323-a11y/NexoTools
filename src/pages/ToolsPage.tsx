import { useSearchParams } from 'react-router-dom';
import { Braces, Image as ImageIcon, QrCode, ShieldCheck, Wrench } from 'lucide-react';
import { SEO } from '../components/common/SEO';
import { SectionHeader } from '../components/common/SectionHeader';
import { ImageConverterTool } from '../components/tools/ImageConverterTool';
import { QrGeneratorTool } from '../components/tools/QrGeneratorTool';
import { JsonTextTool } from '../components/tools/JsonTextTool';

type ToolTab = 'imagen' | 'qr' | 'json';

export function ToolsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawTool = searchParams.get('tool');
  const activeTool: ToolTab =
    rawTool === 'qr' ? 'qr' : rawTool === 'json' ? 'json' : 'imagen';

  const selectTool = (tool: ToolTab) => {
    setSearchParams({ tool }, { replace: true });
  };

  return (
    <div>
      <SEO
        title="Micro-Herramientas 100% Locales: Comprimir Imágenes, QR y JSON"
        description="Convierte y comprime imágenes a WebP/JPG/PNG, genera códigos QR personalizados y formatea JSON o limpia textos de PDF sin subir archivos a ningún servidor."
        path="/herramientas"
      />

      <SectionHeader
        badge="Suite Privada Local"
        badgeIcon={<Wrench className="h-3.5 w-3.5" />}
        title="Micro-Herramientas 100% Locales"
        subtitle="Utilidades rápidas de uso diario con ejecución instantánea en tu propio dispositivo."
        rightSlot={
          <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 shadow-sm dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-300">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>Procesado 100% en tu navegador - tus archivos no salen de tu dispositivo</span>
          </div>
        }
      />

      {/* Pestañas de herramientas */}
      <div className="mb-8 flex flex-wrap gap-2 border-b border-slate-200 pb-4 dark:border-slate-800">
        <button
          type="button"
          onClick={() => selectTool('imagen')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
            activeTool === 'imagen'
              ? 'bg-slate-900 text-white shadow-sm dark:bg-indigo-600'
              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
        >
          <ImageIcon className="h-4 w-4" />
          <span>Conversor y Compresor de Imágenes</span>
        </button>

        <button
          type="button"
          onClick={() => selectTool('qr')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
            activeTool === 'qr'
              ? 'bg-slate-900 text-white shadow-sm dark:bg-indigo-600'
              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
        >
          <QrCode className="h-4 w-4" />
          <span>Generador de Códigos QR</span>
        </button>

        <button
          type="button"
          onClick={() => selectTool('json')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
            activeTool === 'json'
              ? 'bg-slate-900 text-white shadow-sm dark:bg-indigo-600'
              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
        >
          <Braces className="h-4 w-4" />
          <span>Formateador JSON y Limpiador de Texto</span>
        </button>
      </div>

      {activeTool === 'imagen' && <ImageConverterTool />}
      {activeTool === 'qr' && <QrGeneratorTool />}
      {activeTool === 'json' && <JsonTextTool />}
    </div>
  );
}
