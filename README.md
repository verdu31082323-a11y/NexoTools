# NexoTools

**NexoTools** es un hub de herramientas web interactivas en español, 100% ejecutado en el navegador del usuario (sin servidor backend obligatorio) y listo para desplegar gratuitamente en **Vercel** o **Cloudflare Pages**.

## Stack Tecnológico

- **Framework:** React 19 + Vite + TypeScript (modo estricto)
- **Estilos:** Tailwind CSS v4 (mobile-first, soporte completo Modo Claro / Modo Oscuro)
- **Iconos y Gráficos:** `lucide-react` y `recharts`
- **QR Cliente:** `qrcode`
- **Ruteo y SEO:** `react-router-dom` + hook dinámico `useSEO` (`document.title`, `meta description`, Open Graph y canonical)
- **Persistencia local:** `localStorage` (tema, favoritos, récords, racha diaria y estadísticas)

## Estructura del Proyecto

```text
nexotools/
├── public/
│   ├── _redirects            # Fallback SPA para Cloudflare Pages
│   ├── favicon.svg
│   ├── robots.txt
│   └── sitemap.xml
├── src/
│   ├── components/
│   │   ├── calculators/      # Interés compuesto y Sueldo España
│   │   ├── common/           # SEO, ThemeToggle, CopyButton, SectionHeader
│   │   ├── layout/           # Navbar, Footer, Layout
│   │   ├── logic/            # Previsualizador y descarga Canvas 1080x1920
│   │   └── tools/            # Imágenes, QR y JSON/Texto
│   ├── context/              # ThemeContext (oscuro/claro)
│   ├── data/                 # Retos diarios, preguntas de lógica y directorio
│   ├── hooks/                # useLocalStorage, useSEO
│   ├── pages/                # Home y los 5 módulos (/calculadoras, /herramientas, etc.)
│   └── utils/                # Lógica financiera, fiscal, Canvas y motor diario
├── vercel.json               # Rewrites SPA para Vercel
└── package.json
```

## Desarrollo Local

```bash
npm install
npm run dev
```

Para validar tipos y compilar la versión de producción:

```bash
npm run typecheck
npm run build
```

La salida lista para producción se genera en la carpeta `dist/`.

---

## Cómo añadir nuevos retos diarios

Abre el archivo `src/data/dailyChallenges.ts` y añade un nuevo objeto al final del array `DAILY_CHALLENGES`:

```ts
{
  id: 36,
  category: 'Ciencia', // 'Tecnología' | 'Ciencia' | 'Historia' | 'Geografía' | 'Récords' | 'Economía'
  question: '¿Cuántos satélites naturales confirmados tiene Saturno aproximadamente?',
  answer: 146,
  unit: 'lunas',
  unitPosition: 'suffix', // 'prefix' (ej. '$') o 'suffix' (ej. 'km')
  tolerancePct: 0.03,     // O usa toleranceAbs: 0 para coincidencia exacta (ideal en años)
  hint: 'Supera el centenar y lidera el sistema solar.',
  funFact: 'Saturno tiene más de 140 lunas confirmadas, superando a Júpiter.',
}
```

El motor (`src/utils/dailyEngine.ts`) selecciona de forma determinista el reto correspondiente a la fecha local de cada día (`YYYY-MM-DD`).

---

## Cómo añadir nuevos recursos al Directorio

Abre `src/data/directoryResources.ts` y agrega una nueva entrada al array `DIRECTORY_RESOURCES`:

```ts
{
  id: 'mi-recurso',
  name: 'Nombre de la herramienta',
  description: 'Descripción breve y clara de qué resuelve.',
  category: 'Productividad', // 'IA' | 'Diseño' | 'Programación' | 'Productividad' | 'Estudio'
  tags: ['Sin registro', '100% Gratis'], // 'Sin registro' | 'Open Source' | '100% Gratis' | 'Freemium'
  url: 'https://ejemplo.com',
}
```

---

## Despliegue Gratuito en Producción

### Opción 1: Vercel
1. Sube este repositorio a GitHub, GitLab o Bitbucket.
2. Entra en [vercel.com](https://vercel.com), haz clic en **Add New → Project** e importa el repositorio.
3. Vercel detectará automáticamente **Vite**:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Haz clic en **Deploy**. El archivo `vercel.json` incluido gestiona los rewrites SPA (`/(.*) -> /index.html`) para que todas las rutas funcionen al recargar.

### Opción 2: Cloudflare Pages
1. Sube el proyecto a GitHub o GitLab.
2. En el panel de Cloudflare ve a **Workers & Pages → Create → Pages → Connect to Git**.
3. Configura el build:
   - **Framework preset:** `Vite`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Despliega. El archivo `public/_redirects` (`/* /index.html 200`) evita errores 404 al recargar rutas internas.
