
// Content sanitization function
export function sanitizeContent(content: string): string {
  return content
    .replace(/[^\x00-\x7F]/g, ' ') // Remove non-ASCII characters
    .replace(/\s+/g, ' ') // Normalize whitespace
    .replace(/[\r\n\t]/g, ' ') // Replace line breaks and tabs
    .trim()
}

// Content type detection
export function detectContentType(content: string): string {
  const lowerContent = content.toLowerCase()
  
  if (lowerContent.includes('portfolio') || lowerContent.includes('about me') || lowerContent.includes('resume')) {
    return 'portfolio'
  }
  if (lowerContent.includes('blog') || lowerContent.includes('article')) {
    return 'blog'
  }
  if (lowerContent.includes('shop') || lowerContent.includes('product') || lowerContent.includes('buy')) {
    return 'ecommerce'
  }
  if (lowerContent.includes('github') || lowerContent.includes('code') || lowerContent.includes('repository')) {
    return 'code'
  }
  
  return 'general'
}

// Optimized content chunking
export function optimizeContentForAnalysis(content: string, maxLength: number = 3000): string {
  if (content.length <= maxLength) {
    return content
  }

  // Try to find meaningful sections
  const sections = content.split(/\n\s*\n|\. /).filter(section => section.trim().length > 50)
  
  let optimizedContent = ''
  let currentLength = 0
  
  for (const section of sections) {
    if (currentLength + section.length > maxLength) {
      break
    }
    optimizedContent += section + '. '
    currentLength += section.length + 2
  }
  
  return optimizedContent || content.substring(0, maxLength)
}

// Scrape content using Firecrawl
export async function scrapeContent(url: string, firecrawlApiKey: string): Promise<{ content: string; error?: string }> {
  try {
    const scrapeResponse = await fetch('https://api.firecrawl.dev/v0/scrape', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${firecrawlApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        url: url,
        pageOptions: {
          onlyMainContent: true,
        }
      })
    })

    if (!scrapeResponse.ok) {
      return { content: '', error: `Failed to scrape: ${scrapeResponse.statusText}` }
    }

    const scrapeData = await scrapeResponse.json()
    const rawContent = scrapeData.data?.content || ''
    
    if (!rawContent) {
      return { content: '', error: 'No content found' }
    }

    return { content: rawContent }
  } catch (error) {
    return { content: '', error: (error as any)?.message || 'Unknown scraping error' }
  }
}
