export type QuestionDifficulty = 'Fácil' | 'Medio' | 'Difícil';

export interface LogicQuestion {
  id: number;
  difficulty: QuestionDifficulty;
  category: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export const LOGIC_QUESTIONS: LogicQuestion[] = [
  {
    id: 1,
    difficulty: 'Fácil',
    category: 'Secuencia numérica',
    prompt: '¿Qué número continúa la secuencia: 3, 7, 15, 31, 63, ...?',
    options: ['95', '125', '127', '131'],
    correctIndex: 2,
    explanation: 'Cada término sigue la regla (n × 2) + 1: 63 × 2 + 1 = 127.',
  },
  {
    id: 2,
    difficulty: 'Fácil',
    category: 'Razonamiento rápido',
    prompt: 'Si 5 máquinas tardan 5 minutos en fabricar 5 piezas, ¿cuánto tardarán 100 máquinas en fabricar 100 piezas?',
    options: ['1 minuto', '5 minutos', '20 minutos', '100 minutos'],
    correctIndex: 1,
    explanation: 'Cada máquina fabrica 1 pieza en 5 minutos; trabajando en paralelo, 100 máquinas producen 100 piezas en 5 minutos.',
  },
  {
    id: 3,
    difficulty: 'Fácil',
    category: 'Patrón numérico',
    prompt: 'Completa la serie: 2, 6, 12, 20, 30, ...',
    options: ['38', '40', '42', '44'],
    correctIndex: 2,
    explanation: 'Las diferencias crecen de 2 en 2 (+4, +6, +8, +10, +12): 30 + 12 = 42.',
  },
  {
    id: 4,
    difficulty: 'Medio',
    category: 'Lógica espacial',
    prompt: 'En una carrera adelantas justo antes de la meta a la persona que va en 2.ª posición. ¿En qué puesto terminas?',
    options: ['1.ª posición', '2.ª posición', '3.ª posición', 'Empate técnico'],
    correctIndex: 1,
    explanation: 'Al adelantar al 2.º ocupas su lugar (el 2.º), porque quien iba 1.º sigue por delante de ti.',
  },
  {
    id: 5,
    difficulty: 'Medio',
    category: 'Secuencia',
    prompt: '¿Cuál es el siguiente término en: 2, 3, 5, 8, 13, 21, ...?',
    options: ['29', '32', '34', '36'],
    correctIndex: 2,
    explanation: 'Sucesión tipo Fibonacci: cada número es la suma de los dos anteriores (13 + 21 = 34).',
  },
  {
    id: 6,
    difficulty: 'Medio',
    category: 'Crecimiento exponencial',
    prompt: 'Un nenúfar duplica su superficie cada día. Si tarda 48 días en cubrir todo el estanque, ¿en qué día cubría la mitad?',
    options: ['Día 24', 'Día 36', 'Día 46', 'Día 47'],
    correctIndex: 3,
    explanation: 'Si se duplica cada día, el día anterior al 48 (el día 47) cubría exactamente la mitad.',
  },
  {
    id: 7,
    difficulty: 'Medio',
    category: 'Progresión',
    prompt: '¿Qué valor completa la serie: 81, 27, 9, 3, 1, ...?',
    options: ['0', '1/2', '1/3', '1/9'],
    correctIndex: 2,
    explanation: 'Cada término se divide entre 3 respecto al anterior: 1 ÷ 3 = 1/3.',
  },
  {
    id: 8,
    difficulty: 'Difícil',
    category: 'Deducción',
    prompt: 'Ana tiene más ahorros que Luis, pero menos que Marta. Carlos tiene más que Marta. ¿Quién tiene menos ahorros?',
    options: ['Ana', 'Luis', 'Marta', 'Carlos'],
    correctIndex: 1,
    explanation: 'El orden de mayor a menor es: Carlos > Marta > Ana > Luis.',
  },
  {
    id: 9,
    difficulty: 'Difícil',
    category: 'Secuencia avanzada',
    prompt: 'Encuentra el siguiente número: 4, 9, 19, 39, 79, ...',
    options: ['119', '139', '158', '159'],
    correctIndex: 3,
    explanation: 'Se multiplica por 2 y se suma 1 en cada paso: (79 × 2) + 1 = 159.',
  },
  {
    id: 10,
    difficulty: 'Difícil',
    category: 'Razonamiento porcentual',
    prompt: 'Un producto cuesta 100 €. Sube un 20% y luego se rebaja un 20% sobre el nuevo precio. ¿Cuál es el precio final?',
    options: ['96 €', '98 €', '100 €', '104 €'],
    correctIndex: 0,
    explanation: 'Tras subir un 20% pasa a 120 €. El 20% de 120 € son 24 €, por lo que queda en 96 €.',
  },
];

export interface LogicRankProfile {
  title: string;
  subtitle: string;
  accentHex: string;
  percentileLabel: string;
}

export function getLogicRankProfile(score: number, avgSeconds: number): LogicRankProfile {
  if (score >= 9 && avgSeconds <= 10) {
    return {
      title: 'Mente Analítica Élite',
      subtitle: 'Precisión quirúrgica bajo presión de reloj.',
      accentHex: '#38bdf8',
      percentileLabel: 'Top 3%',
    };
  }
  if (score >= 8) {
    return {
      title: 'Estratega Lógico',
      subtitle: 'Detectas patrones ocultos con enorme soltura.',
      accentHex: '#34d399',
      percentileLabel: 'Top 12%',
    };
  }
  if (score >= 6) {
    return {
      title: 'Pensador Ágil',
      subtitle: 'Buen instinto analítico y resolución constante.',
      accentHex: '#a78bfa',
      percentileLabel: 'Top 35%',
    };
  }
  if (score >= 4) {
    return {
      title: 'Explorador Curioso',
      subtitle: 'Base sólida; un poco más de calma evitará trampas.',
      accentHex: '#fbbf24',
      percentileLabel: 'Top 60%',
    };
  }
  return {
    title: 'Aprendiz en Entrenamiento',
    subtitle: 'Cada reto entrena tu velocidad de deducción.',
    accentHex: '#fb7185',
    percentileLabel: 'En progreso',
  };
}
