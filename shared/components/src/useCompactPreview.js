import { useEffect, useState } from 'react';

export default function useCompactPreview() {
  const [compact, setCompact] = useState(() => window.matchMedia('(max-width: 782px)').matches);
  useEffect(() => {
    const query = window.matchMedia('(max-width: 782px)');
    const update = () => setCompact(query.matches);
    query.addEventListener('change', update);
    update();
    return () => query.removeEventListener('change', update);
  }, []);
  return compact;
}
