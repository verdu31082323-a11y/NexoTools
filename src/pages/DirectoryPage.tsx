import { useMemo, useState } from 'react';
import { Bookmark, Compass, ExternalLink, RotateCcw, Search, Sparkles } from 'lucide-react';
import { SEO } from '../components/common/SEO';
import { SectionHeader } from '../components/common/SectionHeader';
import {
  DIRECTORY_RESOURCES,
  RESOURCE_CATEGORIES,
  RESOURCE_TAGS,
  type ResourceCategory,
  type ResourceTag,
} from '../data/directoryResources';
import { useLocalStorage } from '../hooks/useLocalStorage';

const TAG_COLORS: Record<ResourceTag, string> = {
  'Sin registro':
    'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-900',
  'Open Source':
    'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/50 dark:text-violet-300 dark:border-violet-900',
  '100% Gratis':
    'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-900',
  Freemium:
    'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-900',
};

export function DirectoryPage() {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'Todas' | ResourceCategory>('Todas');
  const [selectedTags, setSelectedTags] = useState<ResourceTag[]>([]);
  const [onlyFavorites, setOnlyFavorites] = useState(false);

  const [favorites, setFavorites] = useLocalStorage<string[]>('nexotools_directory_favorites', []);

  const toggleTag = (tag: ResourceTag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const resetFilters = () => {
    setQuery('');
    setSelectedCategory('Todas');
    setSelectedTags([]);
    setOnlyFavorites(false);
  };

  const filteredResources = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return DIRECTORY_RESOURCES.filter((res) => {
      if (selectedCategory !== 'Todas' && res.category !== selectedCategory) return false;
      if (onlyFavorites && !favorites.includes(res.id)) return false;
      if (selectedTags.length > 0 && !selectedTags.every((tag) => res.tags.includes(tag))) {
        return false;
      }

      if (normalizedQuery) {
        const haystack =
          `${res.name} ${res.description} ${res.category} ${res.tags.join(' ')}`.toLowerCase();
        if (!haystack.includes(normalizedQuery)) return false;
      }

      return true;
    });
  }, [query, selectedCategory, selectedTags, onlyFavorites, favorites]);

  const hasActiveFilters =
    query.trim() !== '' || selectedCategory !== 'Todas' || selectedTags.length > 0 || onlyFavorites;

  return (
    <div>
      <SEO
        title="Directorio Curado de Recursos Gratuitos (IA, Diseño, Código y Estudio)"
        description="Descubre 28 herramientas gratuitas y open source seleccionadas manualmente para IA, diseño, programación, productividad y estudio. Guarda tus favoritas sin registro."
        path="/directorio"
      />

      <SectionHeader
        badge={`${DIRECTORY_RESOURCES.length} Herramientas Verificadas`}
        badgeIcon={<Compass className="h-3.5 w-3.5" />}
        title="Directorio Curado de Recursos Gratuitos"
        subtitle="Selección de utilidades reales de alto valor para IA, diseño, desarrollo, productividad y estudio. Guarda tus favoritas en tu navegador."
      />

      {/* Panel de búsqueda y filtros */}
      <div className="mb-6 space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por nombre, uso o categoría (ej. PDF, iconos, regex, IA)..."
              aria-label="Buscar recursos en el directorio"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <button
            type="button"
            onClick={() => setOnlyFavorites((prev) => !prev)}
            className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
              onlyFavorites
                ? 'border-amber-400 bg-amber-50 text-amber-800 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-300'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${onlyFavorites ? 'fill-current' : ''}`} />
            <span>Favoritos ({favorites.length})</span>
          </button>
        </div>

        {/* Categorías */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Categoría:
          </span>
          {(['Todas', ...RESOURCE_CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                selectedCategory === cat
                  ? 'bg-slate-900 text-white dark:bg-indigo-600'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Etiquetas combinables */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Etiquetas:
            </span>
            {RESOURCE_TAGS.map((tag) => {
              const active = selectedTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                    active
                      ? 'border-indigo-600 bg-indigo-600 text-white'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-indigo-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
            <span>
              Mostrando <strong className="text-slate-900 dark:text-white">{filteredResources.length}</strong> de{' '}
              {DIRECTORY_RESOURCES.length} recursos
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Limpiar filtros</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Grid de recursos */}
      {filteredResources.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-900">
          <Sparkles className="mx-auto mb-3 h-8 w-8 text-slate-400" />
          <p className="text-base font-bold text-slate-900 dark:text-white">
            No encontramos herramientas con esos filtros
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Prueba quitando alguna etiqueta o buscando con otro término.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Ver todos los recursos
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredResources.map((item) => {
            const isFav = favorites.includes(item.id);
            return (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
              >
                <div>
                  <div className="mb-3 flex items-start justify-between gap-2">
                    <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {item.category}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(item.id)}
                      aria-label={isFav ? `Quitar ${item.name} de favoritos` : `Guardar ${item.name} en favoritos`}
                      title={isFav ? 'Quitar de favoritos' : 'Guardar en favoritos'}
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition ${
                        isFav
                          ? 'border-amber-300 bg-amber-50 text-amber-600 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-400'
                          : 'border-slate-200 text-slate-400 hover:text-slate-700 dark:border-slate-700 dark:hover:text-slate-200'
                      }`}
                    >
                      <Bookmark className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} />
                    </button>
                  </div>

                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">{item.name}</h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {item.description}
                  </p>
                </div>

                <div className="mt-5 space-y-4">
                  <div className="flex flex-wrap gap-1.5">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${TAG_COLORS[tag]}`}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-800 transition hover:border-indigo-500 hover:bg-indigo-50 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-indigo-500 dark:hover:bg-indigo-950/50 dark:hover:text-indigo-300"
                  >
                    <span>Visitar recurso</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
