
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import "https://deno.land/x/xhr@0.1.0/mod.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1'
import { SummaryRequest } from './types.ts'
import { DataFetcher } from './data-fetcher.ts'
import { ContextBuilder } from './context-builder.ts'
import { AIService } from './ai-service.ts'
import { AIMarkdownService } from './ai-markdown-service.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { profileId, profile, maxCharacters = 500, generateMarkdown = false }: SummaryRequest = await req.json()
    
    console.log(`Generating ${generateMarkdown ? 'markdown' : 'AI'} summary for profile:`, profileId)

    // Initialize services
    const dataFetcher = new DataFetcher()
    const contextBuilder = new ContextBuilder()
    const aiService = new AIService()
    const markdownService = new AIMarkdownService()

    if (generateMarkdown) {
      // Fetch all data for comprehensive markdown
      const [links, projects, products, services, offers, asks, socialLinks, workLinks] = await Promise.all([
        dataFetcher.fetchAnalyzedLinks(profileId),
        dataFetcher.fetchProjects(profileId),
        dataFetcher.fetchProducts(profileId),
        dataFetcher.fetchServices(profileId),
        dataFetcher.fetchOffers(profileId),
        dataFetcher.fetchAsks(profileId),
        dataFetcher.fetchSocialLinks(profileId),
        dataFetcher.fetchWorkPlatformLinks(profileId)
      ])

      // Build markdown prompt and generate comprehensive markdown
      const markdownPrompt = contextBuilder.buildMarkdownPrompt(
        profile, projects, links, products, services, offers, asks, socialLinks, workLinks
      )
      const markdownContent = await markdownService.generateMarkdownSummary(markdownPrompt)

      console.log(`Markdown summary generated successfully with ${markdownContent.length} characters`)

      // Save markdown to database
      await dataFetcher.saveMarkdownToDatabase(profileId, markdownContent, links.length)

      return new Response(
        JSON.stringify({ 
          success: true,
          markdown_content: markdownContent,
          sources_analyzed: links.length,
          total_sections: {
            projects: projects.length,
            products: products.length,
            services: services.length,
            offers: offers.length,
            asks: asks.length,
            socialLinks: socialLinks.length,
            workLinks: workLinks.length,
            professionalLinks: links.length
          },
          character_count: markdownContent.length
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    } else {
      // Original AI summary generation
      const [links, projects] = await Promise.all([
        dataFetcher.fetchAnalyzedLinks(profileId),
        dataFetcher.fetchProjects(profileId)
      ])

      // Build context and generate AI summary
      const contextInfo = contextBuilder.buildContextInfo(profile, projects, links)
      const aiPrompt = contextBuilder.buildAIPrompt(contextInfo, links.length, maxCharacters)
      const aiSummary = await aiService.generateSummary(aiPrompt)

      // Update profile with AI summary
      await dataFetcher.updateProfileSummary(profileId, aiSummary)

      console.log(`AI summary generated successfully using content from ${links.length} analyzed sources`)

      return new Response(
        JSON.stringify({ 
          success: true,
          ai_summary: aiSummary,
          sources_analyzed: links.length,
          character_count: aiSummary.length
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

  } catch (error) {
    console.error('Error in generate-ai-summary function:', error)
    return new Response(
      JSON.stringify({ 
        error: error.message,
        success: false 
      }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
})
