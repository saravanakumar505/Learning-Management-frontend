import { useEffect } from 'react';

export default function SeoHead({ title, description }) {
  useEffect(() => {
    const brand = import.meta.env.VITE_PLATFORM_NAME || 'LearnForge';
    document.title = title ? `${title} | ${brand}` : `${brand} — Online Learning Management System`;

    if (description) {
      let meta = document.querySelector('meta[name="description"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.name = 'description';
        document.head.appendChild(meta);
      }
      meta.content = description;
    }
  }, [title, description]);

  return null;
}

