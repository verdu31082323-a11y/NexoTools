import { useEffect, useRef } from 'react';
import { Download } from 'lucide-react';
import { renderLogicStoryCard, type StoryCardPayload } from '../../utils/canvasStoryCard';

interface LogicStoryCardPreviewProps {
  payload: StoryCardPayload;
}

export function LogicStoryCardPreview({ payload }: LogicStoryCardPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (canvasRef.current) {
      renderLogicStoryCard(canvasRef.current, payload);
    }
  }, [payload]);

  const handleDownload = () => {
    if (!canvasRef.current) return;
    const dataUrl = canvasRef.current.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `nexotools-test-logica-${payload.score}de${payload.total}.png`;
    link.click();
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="w-full max-w-[270px] overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 shadow-xl dark:border-slate-700">
        <canvas
          ref={canvasRef}
          className="aspect-[9/16] h-auto w-full block"
          aria-label="Tarjeta visual de resultados en formato Story 1080x1920"
        />
      </div>

      <button
        type="button"
        onClick={handleDownload}
        className="inline-flex w-full max-w-[270px] items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700"
      >
        <Download className="h-4 w-4" />
        <span>Descargar tarjeta (1080×1920)</span>
      </button>
    </div>
  );
}
