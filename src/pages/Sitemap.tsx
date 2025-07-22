import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

const Sitemap = () => {
  const [sitemapXml, setSitemapXml] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSitemap = async () => {
      try {
        const { data, error } = await supabase.functions.invoke('sitemap');
        
        if (error) {
          console.error('Error fetching sitemap:', error);
          setSitemapXml('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>');
        } else {
          setSitemapXml(data);
        }
      } catch (error) {
        console.error('Error:', error);
        setSitemapXml('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>');
      } finally {
        setLoading(false);
      }
    };

    fetchSitemap();
  }, []);

  useEffect(() => {
    if (!loading && sitemapXml) {
      // Replace the entire document with the XML content
      document.open();
      document.write(sitemapXml);
      document.close();
    }
  }, [sitemapXml, loading]);

  if (loading) {
    return <div>Loading sitemap...</div>;
  }

  return null;
};

export default Sitemap;