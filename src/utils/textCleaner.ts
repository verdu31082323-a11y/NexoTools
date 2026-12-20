export interface JsonValidationResult {
  valid: boolean;
  formatted: string;
  minified: string;
  errorMessage?: string;
  errorLine?: number;
  errorColumn?: number;
  stats: {
    keysCount: number;
    chars: number;
  };
}

function countJsonKeys(value: unknown): number {
  if (Array.isArray(value)) {
    return value.reduce((acc, item) => acc + countJsonKeys(item), 0);
  }
  if (value !== null && typeof value === 'object') {
    const entries = Object.values(value as Record<string, unknown>);
    return entries.length + entries.reduce<number>((acc, v) => acc + countJsonKeys(v), 0);
  }
  return 0;
}

export function analyzeAndFormatJson(raw: string, indent = 2): JsonValidationResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      valid: false,
      formatted: '',
      minified: '',
      errorMessage: 'Introduce o pega un bloque JSON para validarlo y formatearlo.',
      stats: { keysCount: 0, chars: 0 },
    };
  }

  try {
    const parsed: unknown = JSON.parse(trimmed);
    const formatted = JSON.stringify(parsed, null, indent);
    const minified = JSON.stringify(parsed);
    return {
      valid: true,
      formatted,
      minified,
      stats: {
        keysCount: countJsonKeys(parsed),
        chars: raw.length,
      },
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'JSON inválido';
    let errorLine: number | undefined;
    let errorColumn: number | undefined;

    // Extraer posición si V8 la reporta ("at position 42" o "line X column Y")
    const posMatch = message.match(/position\s+(\d+)/i);
    if (posMatch) {
      const pos = Number(posMatch[1]);
      const upToPos = trimmed.slice(0, pos);
      const lines = upToPos.split('\n');
      errorLine = lines.length;
      errorColumn = lines[lines.length - 1].length + 1;
    } else {
      const lcMatch = message.match(/line\s+(\d+)\s+column\s+(\d+)/i);
      if (lcMatch) {
        errorLine = Number(lcMatch[1]);
        errorColumn = Number(lcMatch[2]);
      }
    }

    return {
      valid: false,
      formatted: '',
      minified: '',
      errorMessage: message,
      errorLine,
      errorColumn,
      stats: { keysCount: 0, chars: raw.length },
    };
  }
}

export interface TextCleanOptions {
  joinBrokenLines: boolean;
  fixHyphenatedWords: boolean;
  collapseSpaces: boolean;
  trimEmptyLines: boolean;
}

export function cleanPdfText(input: string, options: TextCleanOptions): string {
  let text = input.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

  if (options.fixHyphenatedWords) {
    // Une palabras cortadas por guion al final de línea en PDFs (ej. "informa-\nción" -> "información")
    text = text.replace(/([A-Za-zÁÉÍÓÚÜÑáéíóúüñ])-\n([A-Za-zÁÉÍÓÚÜÑáéíóúüñ])/g, '$1$2');
  }

  if (options.joinBrokenLines) {
    // Preserva párrafos (dos o más saltos de línea), pero une saltos simples dentro de un mismo párrafo
    const paragraphs = text.split(/\n{2,}/);
    text = paragraphs
      .map((para) =>
        para
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean)
          .join(' '),
      )
      .join('\n\n');
  }

  if (options.collapseSpaces) {
    text = text
      .split('\n')
      .map((line) => line.replace(/[\t ]+/g, ' ').trim())
      .join('\n');
  }

  if (options.trimEmptyLines) {
    text = text.replace(/\n{3,}/g, '\n\n').trim();
  }

  return text;
}
