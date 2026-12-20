import { useSEO, type SEOOptions } from '../../hooks/useSEO';

export function SEO(props: SEOOptions) {
  useSEO(props);
  return null;
}
