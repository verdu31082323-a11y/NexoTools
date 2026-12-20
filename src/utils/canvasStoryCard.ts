import type { LogicRankProfile } from '../data/logicQuestions';

export interface StoryCardPayload {
  score: number;
  total: number;
  avgSeconds: number;
  totalSeconds: number;
  answersCorrectness: boolean[];
  profile: LogicRankProfile;
  siteUrl: string;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function wrapCenteredText(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  startY: number,
  maxWidth: number,
  lineHeight: number,
): number {
  const words = text.split(' ');
  let line = '';
  let y = startY;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, cx, y);
      line = words[i];
      y += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, cx, y);
  }
  return y;
}

export function renderLogicStoryCard(canvas: HTMLCanvasElement, payload: StoryCardPayload): void {
  const W = 1080;
  const H = 1920;
  canvas.width = W;
  canvas.height = H;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Fondo degradado oscuro editorial
  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, '#090d1f');
  bgGrad.addColorStop(0.5, '#111836');
  bgGrad.addColorStop(1, '#090d1f');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Resplandores radiales
  const glowTop = ctx.createRadialGradient(220, 320, 20, 220, 320, 560);
  glowTop.addColorStop(0, 'rgba(99, 102, 241, 0.32)');
  glowTop.addColorStop(1, 'rgba(99, 102, 241, 0)');
  ctx.fillStyle = glowTop;
  ctx.fillRect(0, 0, W, H);

  const glowBottom = ctx.createRadialGradient(860, 1520, 20, 860, 1520, 580);
  glowBottom.addColorStop(0, 'rgba(14, 165, 233, 0.25)');
  glowBottom.addColorStop(1, 'rgba(14, 165, 233, 0)');
  ctx.fillStyle = glowBottom;
  ctx.fillRect(0, 0, W, H);

  // Rejilla sutil
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.06)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= W; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 0; y <= H; y += 90) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // Cabecera marca NexoTools
  ctx.textAlign = 'center';
  ctx.fillStyle = '#818cf8';
  ctx.font = '700 32px Inter, system-ui, sans-serif';
  ctx.fillText('NEXOTOOLS', W / 2, 130);

  // Pill categoría
  drawRoundedRect(ctx, W / 2 - 250, 170, 500, 58, 29);
  ctx.fillStyle = 'rgba(99, 102, 241, 0.18)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(129, 140, 248, 0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#e0e7ff';
  ctx.font = '600 24px Inter, system-ui, sans-serif';
  ctx.fillText('TEST DE LÓGICA Y PATRONES', W / 2, 208);

  // Tarjeta central principal
  drawRoundedRect(ctx, 84, 290, W - 168, 1180, 48);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.84)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Círculo de puntuación
  const ringCx = W / 2;
  const ringCy = 555;
  const ringRadius = 175;

  ctx.beginPath();
  ctx.arc(ringCx, ringCy, ringRadius, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.18)';
  ctx.lineWidth = 24;
  ctx.stroke();

  const pct = Math.max(0.03, payload.score / payload.total);
  ctx.beginPath();
  ctx.arc(ringCx, ringCy, ringRadius, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
  ctx.strokeStyle = payload.profile.accentHex;
  ctx.lineWidth = 24;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.lineCap = 'butt';

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 112px Inter, system-ui, sans-serif';
  ctx.fillText(`${payload.score}/${payload.total}`, ringCx, ringCy + 34);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 26px Inter, system-ui, sans-serif';
  ctx.fillText('ACIERTOS', ringCx, ringCy + 82);

  // Rango obtenido
  drawRoundedRect(ctx, W / 2 - 140, 775, 280, 48, 24);
  ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
  ctx.fill();
  ctx.fillStyle = payload.profile.accentHex;
  ctx.font = '700 24px Inter, system-ui, sans-serif';
  ctx.fillText(payload.profile.percentileLabel.toUpperCase(), W / 2, 807);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 56px Inter, system-ui, sans-serif';
  wrapCenteredText(ctx, payload.profile.title, W / 2, 900, 800, 64);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '500 32px Inter, system-ui, sans-serif';
  wrapCenteredText(ctx, payload.profile.subtitle, W / 2, 995, 780, 44);

  // 3 tarjetas de métricas
  const metricsY = 1095;
  const boxW = 266;
  const boxH = 160;
  const gap = 28;
  const startX = (W - (boxW * 3 + gap * 2)) / 2;

  const metrics = [
    { label: 'PRECISIÓN', value: `${Math.round((payload.score / payload.total) * 100)}%` },
    { label: 'TIEMPO MEDIO', value: `${payload.avgSeconds.toFixed(1)}s` },
    { label: 'TOTAL', value: `${Math.round(payload.totalSeconds)}s` },
  ];

  metrics.forEach((m, idx) => {
    const x = startX + idx * (boxW + gap);
    drawRoundedRect(ctx, x, metricsY, boxW, boxH, 28);
    ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.18)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 20px Inter, system-ui, sans-serif';
    ctx.fillText(m.label, x + boxW / 2, metricsY + 54);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '800 46px JetBrains Mono, monospace';
    ctx.fillText(m.value, x + boxW / 2, metricsY + 118);
  });

  // Mapa de 10 respuestas
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 22px Inter, system-ui, sans-serif';
  ctx.fillText('RESUMEN DE RESPUESTAS', W / 2, 1320);

  const dotRadius = 24;
  const dotGap = 24;
  const totalDotsW = payload.total * dotRadius * 2 + (payload.total - 1) * dotGap;
  const dotsStartX = (W - totalDotsW) / 2 + dotRadius;
  const dotsY = 1385;

  payload.answersCorrectness.forEach((isOk, i) => {
    const cx = dotsStartX + i * (dotRadius * 2 + dotGap);
    ctx.beginPath();
    ctx.arc(cx, dotsY, dotRadius, 0, Math.PI * 2);
    ctx.fillStyle = isOk ? '#10b981' : '#f43f5e';
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 22px Inter, system-ui, sans-serif';
    ctx.fillText(isOk ? '✓' : '✕', cx, dotsY + 8);
  });

  // Pie viral
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '700 38px Inter, system-ui, sans-serif';
  ctx.fillText('¿Puedes superar mi puntuación?', W / 2, 1610);

  drawRoundedRect(ctx, 180, 1660, W - 360, 96, 48);
  ctx.fillStyle = '#4f46e5';
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 32px JetBrains Mono, monospace';
  ctx.fillText(payload.siteUrl, W / 2, 1720);

  ctx.fillStyle = '#64748b';
  ctx.font = '500 24px Inter, system-ui, sans-serif';
  ctx.fillText('100% gratis · Sin registro · Modo Story 1080×1920', W / 2, 1825);
}
