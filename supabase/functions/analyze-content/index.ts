
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { 
  createSupabaseClient, 
  updateLinkToProcessing, 
  updateLinkToFailed, 
  updateLinkWithAnalysis 
} from './database.ts'
import { scrapeContent, sanitizeContent, detectContentType, optimizeContentForAnalysis } from './content-processor.ts'
import { analyzeWithGroq } from './ai-analyzer.ts'
import type { AnalysisRequest, ContentAnalysis } from './types.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const supabase = createSupabaseClient()
    const { profileId, links }: AnalysisRequest = await req.json()

    console.log(`Starting content analysis for ${links.length} links (profile: ${profileId})`)

    // Validate required environment variables
    const firecrawlApiKey = Deno.env.get('FIRECRAWL_API_KEY')
    const groqApiKey = Deno.env.get('GROQ_API_KEY')

    if (!firecrawlApiKey) {
      console.error('FIRECRAWL_API_KEY not configured')
      return new Response(
        JSON.stringify({ error: 'FIRECRAWL_API_KEY not configured' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    if (!groqApiKey) {
      console.warn('GROQ_API_KEY not configured - will use fallback analysis')
    }

    const results = await Promise.all(
      links.map(async (link) => {
        const startTime = Date.now()
        
        try {
          console.log(`Processing link: ${link.url}`)
          
          // Update status to processing
          await updateLinkToProcessing(supabase, link.id)

          // Scrape content
          console.log(`Scraping content from: ${link.url}`)
          const { content: rawContent, error: scrapeError } = await scrapeContent(link.url, firecrawlApiKey)
          
          if (scrapeError || !rawContent) {
            const errorMsg = scrapeError || 'No content found'
            console.error(`Scraping failed for ${link.url}: ${errorMsg}`)
            await updateLinkToFailed(supabase, link.id, errorMsg)
            return { linkId: link.id, success: false, error: errorMsg }
          }

          console.log(`Successfully scraped ${rawContent.length} characters from ${link.url}`)

          // Process content
          const sanitizedContent = sanitizeContent(rawContent)
          const contentType = detectContentType(sanitizedContent)
          const optimizedContent = optimizeContentForAnalysis(sanitizedContent)

          console.log(`Content processed - type: ${contentType}, optimized length: ${optimizedContent.length}`)

          // Analyze content with enhanced AI processing
          let contentAnalysis: ContentAnalysis
          let contentSummary = ''

          try {
            console.log('Starting AI analysis...')
            const analysisResult = await analyzeWithGroq(optimizedContent, contentType)
            contentAnalysis = analysisResult.analysis
            contentSummary = analysisResult.summary
            
            console.log('AI analysis completed successfully')
            
          } catch (aiError) {
            console.error('AI analysis failed completely, using basic fallback:', aiError)
            
            // Basic fallback when even the enhanced AI analyzer fails
            contentAnalysis = {
              summary: optimizedContent.substring(0, 300) + '...',
              analysis_method: 'basic_fallback',
              original_error: (aiError as any)?.message || 'Unknown AI error',
              skills: [],
              expertise_areas: ['General'],
              experience: 'Content analysis temporarily unavailable',
              achievements: []
            }
            contentSummary = contentAnalysis.summary || ''
          }

          // Update the link with analysis results
          console.log('Updating database with analysis results...')
          const result = await updateLinkWithAnalysis(
            supabase, 
            link.id, 
            sanitizedContent, 
            contentAnalysis, 
            contentSummary,
            profileId
          )

          const processingTime = Date.now() - startTime
          console.log(`Link ${link.id} processed in ${processingTime}ms`)

          return { 
            linkId: link.id, 
            success: result.success, 
            error: result.error,
            processingTime,
            // Include the updated link data in the response
            linkData: result.success ? {
              scraped_content: sanitizedContent,
              content_analysis: contentAnalysis,
              content_summary: contentSummary,
              scraping_status: 'completed',
              scraped_at: new Date().toISOString(),
              error_message: null
            } : null
          }

        } catch (error) {
          const processingTime = Date.now() - startTime
          console.error(`Critical error processing link ${link.id}:`, error)
          
          await updateLinkToFailed(supabase, link.id, `Processing failed: ${(error as any)?.message || 'Unknown error'}`)
          
          return { 
            linkId: link.id, 
            success: false, 
            error: (error as any)?.message || 'Unknown error',
            processingTime
          }
        }
      })
    )

    // Compile results summary
    const successCount = results.filter(r => r.success).length
    const failureCount = results.length - successCount
    const totalProcessingTime = results.reduce((sum, r) => sum + (r.processingTime || 0), 0)

    console.log(`Content analysis completed: ${successCount} successful, ${failureCount} failed (total time: ${totalProcessingTime}ms)`)

    return new Response(
      JSON.stringify({
        message: `Processed ${results.length} links: ${successCount} successful, ${failureCount} failed`,
        results,
        success: true,
        stats: {
          totalLinks: results.length,
          successful: successCount,
          failed: failureCount,
          totalProcessingTime
        }
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Critical error in analyze-content function:', error)
    return new Response(
      JSON.stringify({ 
        error: (error as any)?.message || 'Unknown error',
        success: false
      }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
})
