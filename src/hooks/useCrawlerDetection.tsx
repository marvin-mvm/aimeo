import { useState, useEffect } from 'react';

export const useCrawlerDetection = () => {
  const [isCrawler, setIsCrawler] = useState(false);
  const [crawlerType, setCrawlerType] = useState<string | null>(null);

  useEffect(() => {
    const detectCrawler = () => {
      if (typeof window === 'undefined') return;
      
      const userAgent = navigator.userAgent?.toLowerCase() || '';
      
      // AI Crawler patterns
      const aiCrawlers = [
        { name: 'ChatGPT', patterns: ['chatgpt', 'openai', 'gpt'] },
        { name: 'Gemini', patterns: ['gemini', 'bard', 'google-extended'] },
        { name: 'Perplexity', patterns: ['perplexity', 'perplexitybot'] },
        { name: 'Deepseek', patterns: ['deepseek', 'deepseekcrawler'] },
        { name: 'Grok', patterns: ['grok', 'xai'] },
        // Additional search engine bots that might be used by AI systems
        { name: 'Google', patterns: ['googlebot', 'google'] },
        { name: 'Bing', patterns: ['bingbot', 'msnbot'] },
        { name: 'Generic', patterns: ['bot', 'crawler', 'spider', 'scraper'] }
      ];

      for (const crawler of aiCrawlers) {
        for (const pattern of crawler.patterns) {
          if (userAgent.includes(pattern)) {
            setIsCrawler(true);
            setCrawlerType(crawler.name);
            return;
          }
        }
      }

      // Check for headless browsers that might be used by AI systems
      const isHeadless = 
        userAgent.includes('headless') ||
        userAgent.includes('phantom') ||
        userAgent.includes('selenium') ||
        !window.navigator.webdriver === false;

      if (isHeadless) {
        setIsCrawler(true);
        setCrawlerType('Headless');
      }
    };

    detectCrawler();
  }, []);

  return { isCrawler, crawlerType };
};