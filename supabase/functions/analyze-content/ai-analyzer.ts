
import type { ContentAnalysis } from './types.ts'

// Enhanced AI analysis prompt based on content type
export function getAnalysisPrompt(content: string, type: string): string {
  const basePrompt = `Analyze this ${type} content and extract professional information:`
  
  const typeSpecificInstructions = {
    portfolio: 'Focus on skills, projects, and professional experience.',
    blog: 'Focus on expertise areas and knowledge demonstrated in writing.',
    ecommerce: 'Focus on business skills and product management experience.',
    code: 'Focus on technical skills and programming experience.',
    general: 'Focus on any professional skills and experience mentioned.'
  }

  return `${basePrompt}

Content: ${content}

${typeSpecificInstructions[type as keyof typeof typeSpecificInstructions] || typeSpecificInstructions.general}

IMPORTANT: Return ONLY valid JSON with these exact fields:
{
  "skills": ["skill1", "skill2"],
  "experience": "brief summary",
  "achievements": ["achievement1", "achievement2"],
  "expertise_areas": ["area1", "area2"],
  "summary": "concise summary"
}

Requirements:
- skills: array of max 10 specific technical/professional skills
- experience: max 100 words professional experience summary
- achievements: max 5 notable accomplishments
- expertise_areas: max 5 main professional areas
- summary: max 50 words concise professional summary

Do not include any text before or after the JSON. Return only valid JSON.`
}

// Generate summary prompt
export function getSummaryPrompt(content: string): string {
  return `Create a brief, readable summary of this content in 2-3 sentences:

${content.substring(0, 2000)}

Explain what this page shows and its professional relevance. Be concise and natural. Return only the summary text, no JSON.`
}

// Enhanced fallback analysis that always returns valid ContentAnalysis
export function generateFallbackAnalysis(content: string, url: string): ContentAnalysis {
  const words = content.toLowerCase().split(/\s+/)
  const skillKeywords = [
    'javascript', 'python', 'react', 'node', 'html', 'css', 'sql', 'git', 'aws', 'docker',
    'typescript', 'vue', 'angular', 'php', 'java', 'c++', 'mongodb', 'postgresql', 'kubernetes'
  ]
  
  const detectedSkills = skillKeywords.filter(skill => words.includes(skill))
  
  // Extract potential expertise areas from common patterns
  const expertiseKeywords = [
    'developer', 'designer', 'engineer', 'manager', 'consultant', 'analyst', 
    'marketing', 'sales', 'business', 'finance', 'data', 'security'
  ]
  const detectedExpertise = expertiseKeywords.filter(area => words.includes(area))
  
  return {
    skills: detectedSkills.length > 0 ? detectedSkills : ['General Technology'],
    expertise_areas: detectedExpertise.length > 0 ? detectedExpertise : ['Professional Services'],
    experience: `Professional content from ${new URL(url).hostname}. Detailed analysis was limited due to processing constraints.`,
    achievements: [],
    summary: `Professional profile from ${new URL(url).hostname} - comprehensive analysis temporarily unavailable`
  }
}

// Validate ContentAnalysis object structure
function validateContentAnalysis(obj: any): obj is ContentAnalysis {
  if (!obj || typeof obj !== 'object') return false
  
  return (
    (!obj.skills || Array.isArray(obj.skills)) &&
    (!obj.expertise_areas || Array.isArray(obj.expertise_areas)) &&
    (!obj.experience || typeof obj.experience === 'string') &&
    (!obj.achievements || Array.isArray(obj.achievements)) &&
    (!obj.summary || typeof obj.summary === 'string')
  )
}

// Clean and normalize JSON response from AI
function cleanJsonResponse(response: string): string {
  // Remove common prefixes/suffixes that AI might add
  let cleaned = response.trim()
  
  // Remove markdown code block syntax
  cleaned = cleaned.replace(/```json\s*/g, '').replace(/```\s*$/g, '')
  
  // Remove any text before the first {
  const firstBrace = cleaned.indexOf('{')
  if (firstBrace > 0) {
    cleaned = cleaned.substring(firstBrace)
  }
  
  // Remove any text after the last }
  const lastBrace = cleaned.lastIndexOf('}')
  if (lastBrace !== -1 && lastBrace < cleaned.length - 1) {
    cleaned = cleaned.substring(0, lastBrace + 1)
  }
  
  return cleaned
}

// Perform AI analysis with retry logic and enhanced error handling
export async function performAIAnalysis(
  prompt: string, 
  groqApiKey: string,
  maxRetries: number = 2
): Promise<{ analysis: ContentAnalysis | null; error?: string }> {
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(`AI analysis attempt ${attempt}/${maxRetries}`)
      
      const analysisResponse = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${groqApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [
            {
              role: 'system',
              content: 'You are a professional content analyzer. Extract ALL important information including: business type, professional role, location, expertise areas, products/services, unique value propositions, and key achievements. Always return valid JSON exactly as specified. Do not include any explanatory text outside the JSON structure.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          model: 'llama-3.1-8b-instant',
          temperature: 0.1,
          max_tokens: 1700,
          top_p: 0.9
        })
      })

      if (!analysisResponse.ok) {
        const errorText = await analysisResponse.text()
        console.error(`Groq API HTTP error ${analysisResponse.status}: ${errorText}`)
        
        // If this isn't the last attempt and it's a server error, retry
        if (attempt < maxRetries && analysisResponse.status >= 500) {
          console.log('Server error, will retry...')
          await new Promise(resolve => setTimeout(resolve, 1000 * attempt)) // Progressive backoff
          continue
        }
        
        return { 
          analysis: null, 
          error: `API request failed: ${analysisResponse.status} - ${errorText}` 
        }
      }

      const analysisData = await analysisResponse.json()
      const analysisContent = analysisData.choices?.[0]?.message?.content

      if (!analysisContent) {
        console.error('No content received from Groq API')
        if (attempt < maxRetries) {
          console.log('No content received, will retry...')
          continue
        }
        return { analysis: null, error: 'No analysis content received from API' }
      }

      console.log('Raw AI response:', analysisContent.substring(0, 200) + '...')

      // Clean and parse JSON response
      try {
        const cleanedResponse = cleanJsonResponse(analysisContent)
        console.log('Cleaned response:', cleanedResponse.substring(0, 200) + '...')
        
        const parsedAnalysis = JSON.parse(cleanedResponse)
        
        // Validate the parsed analysis structure
        if (!validateContentAnalysis(parsedAnalysis)) {
          console.error('Invalid analysis structure:', parsedAnalysis)
          if (attempt < maxRetries) {
            console.log('Invalid structure, will retry...')
            continue
          }
          return { 
            analysis: null, 
            error: 'Analysis does not match expected structure' 
          }
        }

        console.log('Successfully parsed and validated analysis')
        return { analysis: parsedAnalysis }
        
      } catch (parseError) {
        console.error(`JSON parsing failed on attempt ${attempt}:`, parseError)
        console.error('Failed to parse content:', analysisContent)
        
        if (attempt < maxRetries) {
          console.log('Parse error, will retry with different approach...')
          continue
        }
        
        // On final attempt, try to extract partial information
        return { 
          analysis: null, 
          error: `Failed to parse JSON after ${maxRetries} attempts: ${(parseError as any)?.message || 'Unknown parse error'}` 
        }
      }

    } catch (error) {
      console.error(`Analysis attempt ${attempt} failed:`, error)
      
      if (attempt < maxRetries) {
        console.log('Request failed, will retry...')
        await new Promise(resolve => setTimeout(resolve, 1000 * attempt))
        continue
      }
      
      return { 
        analysis: null, 
        error: `Network or processing error: ${(error as any)?.message || 'Unknown error'}` 
      }
    }
  }
  
  return { analysis: null, error: 'All retry attempts exhausted' }
}

// Generate content summary using AI with retry logic
export async function generateContentSummary(
  content: string, 
  groqApiKey: string,
  maxRetries: number = 2
): Promise<string> {
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(`Summary generation attempt ${attempt}/${maxRetries}`)
      
      const summaryPrompt = getSummaryPrompt(content)
      
      const summaryResponse = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${groqApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [
            {
              role: 'system',
              content: 'You are a professional content summarizer. Capture ALL key details: what the business/person does, their unique value, location context, products/services offered, and target audience. Be comprehensive yet concise. Return only the summary text, no additional formatting or explanations.'
            },
            {
              role: 'user',
              content: summaryPrompt
            }
          ],
          model: 'llama-3.1-8b-instant',
          temperature: 0.3,
          max_tokens: 340
        })
      })

      if (summaryResponse.ok) {
        const summaryData = await summaryResponse.json()
        const summary = summaryData.choices?.[0]?.message?.content?.trim()
        
        if (summary) {
          console.log('Successfully generated summary')
          return summary
        }
      }
      
      console.error(`Summary generation attempt ${attempt} failed: ${summaryResponse.status}`)
      
      if (attempt < maxRetries) {
        await new Promise(resolve => setTimeout(resolve, 1000 * attempt))
        continue
      }
      
    } catch (error) {
      console.error(`Summary generation attempt ${attempt} error:`, error)
      
      if (attempt < maxRetries) {
        await new Promise(resolve => setTimeout(resolve, 1000 * attempt))
        continue
      }
    }
  }
  
  console.log('Summary generation failed, using fallback')
  return `Professional content summary - detailed analysis temporarily unavailable`
}

// Main function that combines analysis and summary with comprehensive error handling
export async function analyzeWithGroq(content: string, contentType: string): Promise<{ analysis: ContentAnalysis; summary: string }> {
  const groqApiKey = Deno.env.get('GROQ_API_KEY')
  
  if (!groqApiKey) {
    console.error('GROQ_API_KEY not configured')
    const fallbackAnalysis = generateFallbackAnalysis(content, 'unknown')
    return {
      analysis: fallbackAnalysis,
      summary: fallbackAnalysis.summary || 'Analysis unavailable due to missing API key'
    }
  }

  try {
    console.log(`Starting analysis for content type: ${contentType}`)
    
    // Generate analysis prompt
    const analysisPrompt = getAnalysisPrompt(content, contentType)
    
    // Perform AI analysis with retries
    const { analysis, error } = await performAIAnalysis(analysisPrompt, groqApiKey)
    
    let finalAnalysis: ContentAnalysis
    let analysisError = false
    
    if (error || !analysis) {
      console.error('AI analysis failed, using fallback:', error)
      finalAnalysis = generateFallbackAnalysis(content, 'unknown')
      analysisError = true
    } else {
      console.log('AI analysis completed successfully')
      finalAnalysis = analysis
    }

    // Generate summary (attempt even if analysis failed)
    let summary = ''
    try {
      if (!analysisError) {
        // Only try AI summary if analysis succeeded
        summary = await generateContentSummary(content, groqApiKey)
      }
    } catch (summaryError) {
      console.error('Summary generation failed:', summaryError)
    }
    
    // Use analysis summary as fallback if no summary was generated
    if (!summary) {
      summary = finalAnalysis.summary || 'Professional content - summary temporarily unavailable'
    }
    
    console.log('Content analysis completed')
    return {
      analysis: finalAnalysis,
      summary
    }
    
  } catch (error) {
    console.error('Critical error in analyzeWithGroq:', error)
    const fallbackAnalysis = generateFallbackAnalysis(content, 'unknown')
    return {
      analysis: fallbackAnalysis,
      summary: fallbackAnalysis.summary || 'Analysis error occurred'
    }
  }
}
