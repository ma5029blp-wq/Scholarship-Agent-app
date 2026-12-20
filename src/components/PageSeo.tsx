import { useEffect } from 'react';

interface PageSeoProps {
  title: string;
  description: string;
}

export function PageSeo({ title, description }: PageSeoProps) {
  useEffect(() => {
    const fullTitle = title.includes('AutoVista Motors') ? title : `${title} — AutoVista Motors`;
    document.title = fullTitle;

    const setMeta = (selector: string, content: string) => {
      const el = document.querySelector<HTMLMetaElement>(selector);
      if (el) el.setAttribute('content', content);
    };

    setMeta('meta[name="description"]', description);
    setMeta('meta[property="og:title"]', fullTitle);
    setMeta('meta[property="og:description"]', description);
    setMeta('meta[name="twitter:title"]', fullTitle);
    setMeta('meta[name="twitter:description"]', description);
  }, [title, description]);

  return null;
}
