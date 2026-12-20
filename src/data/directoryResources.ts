export type ResourceCategory = 'IA' | 'Diseño' | 'Programación' | 'Productividad' | 'Estudio';

export type ResourceTag = 'Sin registro' | 'Open Source' | '100% Gratis' | 'Freemium';

export interface DirectoryResource {
  id: string;
  name: string;
  description: string;
  category: ResourceCategory;
  tags: ResourceTag[];
  url: string;
}

export const RESOURCE_CATEGORIES: ResourceCategory[] = [
  'IA',
  'Diseño',
  'Programación',
  'Productividad',
  'Estudio',
];

export const RESOURCE_TAGS: ResourceTag[] = [
  'Sin registro',
  'Open Source',
  '100% Gratis',
  'Freemium',
];

export const DIRECTORY_RESOURCES: DirectoryResource[] = [
  // IA (6)
  {
    id: 'perplexity',
    name: 'Perplexity AI',
    description: 'Motor de respuestas con IA que cita fuentes web verificables en tiempo real.',
    category: 'IA',
    tags: ['Sin registro', 'Freemium'],
    url: 'https://www.perplexity.ai',
  },
  {
    id: 'huggingface-chat',
    name: 'HuggingChat',
    description: 'Interfaz abierta para chatear con modelos open source de lenguaje sin coste.',
    category: 'IA',
    tags: ['Open Source', '100% Gratis'],
    url: 'https://huggingface.co/chat/',
  },
  {
    id: 'notebooklm',
    name: 'NotebookLM',
    description: 'Asistente de investigación de Google que resume tus PDFs, apuntes y genera podcasts.',
    category: 'IA',
    tags: ['100% Gratis'],
    url: 'https://notebooklm.google.com',
  },
  {
    id: 'duckduckgo-ai',
    name: 'Duck.ai',
    description: 'Chat privado y anónimo con varios modelos de IA sin crear cuenta ni guardar historial.',
    category: 'IA',
    tags: ['Sin registro', '100% Gratis'],
    url: 'https://duck.ai',
  },
  {
    id: 'upscayl',
    name: 'Upscayl',
    description: 'Aplicación de escritorio para ampliar y mejorar resolución de imágenes con IA en local.',
    category: 'IA',
    tags: ['Open Source', '100% Gratis', 'Sin registro'],
    url: 'https://upscayl.org',
  },
  {
    id: 'ollama',
    name: 'Ollama',
    description: 'Ejecuta modelos de lenguaje localmente en tu ordenador sin depender de la nube.',
    category: 'IA',
    tags: ['Open Source', '100% Gratis', 'Sin registro'],
    url: 'https://ollama.com',
  },

  // Diseño (6)
  {
    id: 'excalidraw',
    name: 'Excalidraw',
    description: 'Pizarra colaborativa estilo boceto a mano para diagramas, flujos y arquitectura.',
    category: 'Diseño',
    tags: ['Sin registro', 'Open Source', '100% Gratis'],
    url: 'https://excalidraw.com',
  },
  {
    id: 'photopea',
    name: 'Photopea',
    description: 'Editor de imágenes avanzado en el navegador compatible con archivos PSD, XCF y Figma.',
    category: 'Diseño',
    tags: ['Sin registro', 'Freemium'],
    url: 'https://www.photopea.com',
  },
  {
    id: 'coolors',
    name: 'Coolors',
    description: 'Generador rápido de paletas de colores armónicas con verificador de contraste WCAG.',
    category: 'Diseño',
    tags: ['Sin registro', 'Freemium'],
    url: 'https://coolors.co',
  },
  {
    id: 'lucide',
    name: 'Lucide Icons',
    description: 'Colección de más de 1.500 iconos vectoriales SVG limpios, ligeros y consistentes.',
    category: 'Diseño',
    tags: ['Sin registro', 'Open Source', '100% Gratis'],
    url: 'https://lucide.dev',
  },
  {
    id: 'svgomg',
    name: 'SVGOMG',
    description: 'Optimizador visual basado en SVGO para reducir el peso de tus iconos y gráficos SVG.',
    category: 'Diseño',
    tags: ['Sin registro', 'Open Source', '100% Gratis'],
    url: 'https://svgomg.net',
  },
  {
    id: 'penpot',
    name: 'Penpot',
    description: 'Plataforma de diseño UI/UX y prototipado colaborativo basada en estándares abiertos.',
    category: 'Diseño',
    tags: ['Open Source', '100% Gratis'],
    url: 'https://penpot.app',
  },

  // Programación (6)
  {
    id: 'regex101',
    name: 'Regex101',
    description: 'Depurador interactivo de expresiones regulares con explicación paso a paso.',
    category: 'Programación',
    tags: ['Sin registro', '100% Gratis'],
    url: 'https://regex101.com',
  },
  {
    id: 'transform-tools',
    name: 'Transform.tools',
    description: 'Convierte al instante entre JSON, TypeScript, GraphQL, SVG a JSX y múltiples formatos.',
    category: 'Programación',
    tags: ['Sin registro', 'Open Source', '100% Gratis'],
    url: 'https://transform.tools',
  },
  {
    id: 'hoppscotch',
    name: 'Hoppscotch',
    description: 'Cliente ligero y rápido en la web para probar APIs REST, GraphQL y WebSockets.',
    category: 'Programación',
    tags: ['Sin registro', 'Open Source', '100% Gratis'],
    url: 'https://hoppscotch.io',
  },
  {
    id: 'devdocs',
    name: 'DevDocs',
    description: 'Documentación oficial de decenas de lenguajes y frameworks unificada y con soporte offline.',
    category: 'Programación',
    tags: ['Sin registro', 'Open Source', '100% Gratis'],
    url: 'https://devdocs.io',
  },
  {
    id: 'stackblitz',
    name: 'StackBlitz',
    description: 'Entorno de desarrollo instantáneo en el navegador para React, Vite, Node.js y TypeScript.',
    category: 'Programación',
    tags: ['Sin registro', 'Freemium'],
    url: 'https://stackblitz.com',
  },
  {
    id: 'bundlephobia',
    name: 'Bundlephobia',
    description: 'Consulta el tamaño minificado y tiempo de carga de cualquier paquete npm antes de instalarlo.',
    category: 'Programación',
    tags: ['Sin registro', '100% Gratis'],
    url: 'https://bundlephobia.com',
  },

  // Productividad (5)
  {
    id: 'local-send',
    name: 'LocalSend',
    description: 'Comparte archivos entre móviles y ordenadores por tu red Wi-Fi local sin internet.',
    category: 'Productividad',
    tags: ['Sin registro', 'Open Source', '100% Gratis'],
    url: 'https://localsend.org',
  },
  {
    id: 'stirling-pdf',
    name: 'Stirling PDF',
    description: 'Suite abierta de herramientas PDF autoalojable para unir, dividir, firmar y comprimir.',
    category: 'Productividad',
    tags: ['Open Source', '100% Gratis'],
    url: 'https://github.com/Stirling-Tools/Stirling-PDF',
  },
  {
    id: 'obsidian',
    name: 'Obsidian',
    description: 'Base de conocimiento personal en archivos Markdown locales con enlaces y grafo visual.',
    category: 'Productividad',
    tags: ['Sin registro', 'Freemium'],
    url: 'https://obsidian.md',
  },
  {
    id: 'bitwarden',
    name: 'Bitwarden',
    description: 'Gestor de contraseñas cifrado de extremo a extremo disponible en todos tus dispositivos.',
    category: 'Productividad',
    tags: ['Open Source', 'Freemium'],
    url: 'https://bitwarden.com',
  },
  {
    id: 'pomofocus',
    name: 'Pomofocus',
    description: 'Temporizador Pomodoro minimalista en la web para organizar bloques de enfoque y descansos.',
    category: 'Productividad',
    tags: ['Sin registro', 'Freemium'],
    url: 'https://pomofocus.io',
  },

  // Estudio (5)
  {
    id: 'anki',
    name: 'Anki',
    description: 'Sistema de tarjetas de memoria con repetición espaciada ideal para idiomas y oposiciones.',
    category: 'Estudio',
    tags: ['Open Source', '100% Gratis'],
    url: 'https://apps.ankiweb.net',
  },
  {
    id: 'khan-academy',
    name: 'Khan Academy',
    description: 'Cursos interactivos y ejercicios gratuitos de matemáticas, ciencias, economía e historia.',
    category: 'Estudio',
    tags: ['100% Gratis'],
    url: 'https://es.khanacademy.org',
  },
  {
    id: 'desmos',
    name: 'Desmos',
    description: 'Calculadora gráfica avanzada e interactiva para funciones, derivadas y geometría.',
    category: 'Estudio',
    tags: ['Sin registro', '100% Gratis'],
    url: 'https://www.desmos.com/calculator?lang=es',
  },
  {
    id: 'zotero',
    name: 'Zotero',
    description: 'Gestor bibliográfico para recopilar artículos académicos y generar citas APA/IEEE al instante.',
    category: 'Estudio',
    tags: ['Open Source', '100% Gratis'],
    url: 'https://www.zotero.org',
  },
  {
    id: 'roadmap-sh',
    name: 'roadmap.sh',
    description: 'Rutas de aprendizaje guiadas y actualizadas para carreras de programación y tecnología.',
    category: 'Estudio',
    tags: ['Sin registro', 'Open Source', '100% Gratis'],
    url: 'https://roadmap.sh',
  },
];
