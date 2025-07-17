
import { LinkData, ProjectData, ContentAnalysis, SummaryRequest, ProductData, OfferData, AskData, SocialLinkData, WorkLinkData, ServiceData } from './types.ts'

export class ContextBuilder {
  buildContextInfo(
    profile: SummaryRequest['profile'],
    projects: ProjectData[],
    links: LinkData[]
  ): string {
    let contextInfo = `
Profile Information:
- Name: ${profile.name}${profile.surname ? ` ${profile.surname}` : ''}
- Age: ${profile.age || 'Not provided'}
- Location: ${profile.country || 'Not provided'}`;

    // Add work description if provided
    if (profile.workDescription) {
      contextInfo += `
- Work Description/Position: ${profile.workDescription}`;
    }

    if (projects.length > 0) {
      contextInfo += `\nProjects:\n`;
      projects.forEach((project, index) => {
        contextInfo += `${index + 1}. ${project.title}\n   ${project.description}\n`;
      });
    }

    if (links.length > 0) {
      contextInfo += `\nComprehensive Analysis from ${links.length} Analyzed Sources:\n`;
      
      const allSkills = new Set<string>();
      const allExpertiseAreas = new Set<string>();
      const allAchievements: string[] = [];
      const contentSummaries: string[] = [];
      
      links.forEach((link, index) => {
        contextInfo += `\nSource ${index + 1}: ${link.url}\n`;
        if (link.title) contextInfo += `   Title: ${link.title}\n`;
        
        // Add context based on link type
        if (link.description) {
          contextInfo += `   Link Type: ${link.description}\n`;
          
          // Add specific context instructions based on link type
          if (link.description === 'Personal portfolio website') {
            contextInfo += `   Context: This is the user's personal portfolio showcasing their individual work and skills\n`;
          } else if (link.description === 'Company Profile or website I own') {
            contextInfo += `   Context: This is a company or business owned by the user - describe them as the owner\n`;
          } else if (link.description === 'Company website I\'m employed') {
            contextInfo += `   Context: This is a company where the user is employed - describe their role and the company\n`;
          }
        }
        
        if (link.content_summary) {
          contextInfo += `   Summary: ${link.content_summary}\n`;
          contentSummaries.push(link.content_summary);
        }
        
        if (link.content_analysis) {
          const analysis = this.parseContentAnalysis(link.content_analysis);
          
          if (analysis.summary && !link.content_summary) {
            contextInfo += `   Summary: ${analysis.summary}\n`;
            contentSummaries.push(analysis.summary);
          }
          
          if (analysis.skills) {
            analysis.skills.forEach(skill => allSkills.add(skill));
            contextInfo += `   Key Skills: ${analysis.skills.join(', ')}\n`;
          }
          
          if (analysis.expertise_areas) {
            analysis.expertise_areas.forEach(area => allExpertiseAreas.add(area));
            contextInfo += `   Expertise Areas: ${analysis.expertise_areas.join(', ')}\n`;
          }
          
          if (analysis.achievements) {
            allAchievements.push(...analysis.achievements);
            contextInfo += `   Notable Achievements: ${analysis.achievements.join(', ')}\n`;
          }
          
          if (analysis.experience) {
            contextInfo += `   Experience Level: ${analysis.experience}\n`;
          }
        }
        
        contextInfo += `\n`;
      });
      
      contextInfo += `\n--- AGGREGATED PROFESSIONAL PROFILE ---\n`;
      contextInfo += `Combined Skills Portfolio: ${Array.from(allSkills).join(', ')}\n`;
      contextInfo += `Expertise Domains: ${Array.from(allExpertiseAreas).join(', ')}\n`;
      contextInfo += `All Notable Achievements: ${allAchievements.join(', ')}\n`;
      contextInfo += `Content Summary Count: ${contentSummaries.length} comprehensive analyses\n`;
    }

    return contextInfo;
  }

  buildComprehensiveContextInfo(
    profile: SummaryRequest['profile'],
    projects: ProjectData[],
    links: LinkData[],
    products: ProductData[],
    services: ServiceData[],
    offers: OfferData[],
    asks: AskData[],
    socialLinks: SocialLinkData[],
    workLinks: WorkLinkData[]
  ): string {
    let contextInfo = `
PROFILE INFORMATION:
- Name: ${profile.name}${profile.surname ? ` ${profile.surname}` : ''}
- Age: ${profile.age || 'Not provided'}
- Location: ${profile.country || 'Not provided'}`;

    // Add bio if provided
    if (profile.bio) {
      contextInfo += `
- Bio: ${profile.bio}`;
    }

    // Add work description if provided
    if (profile.workDescription) {
      contextInfo += `
- Work Description/Position: ${profile.workDescription}`;
    }

    // Projects section
    if (projects.length > 0) {
      contextInfo += `\n\nPROJECTS:\n`;
      projects.forEach((project, index) => {
        contextInfo += `${index + 1}. ${project.title}\n`;
        if (project.description) contextInfo += `   Description: ${project.description}\n`;
        if (project.image_url) contextInfo += `   Image: ${project.image_url}\n`;
      });
    }

    // Products section
    if (products.length > 0) {
      contextInfo += `\n\nPRODUCTS:\n`;
      products.forEach((product, index) => {
        contextInfo += `${index + 1}. ${product.title}\n`;
        if (product.description) contextInfo += `   Description: ${product.description}\n`;
        if (product.price) contextInfo += `   Price: ${product.price} ${product.currency || 'USD'}\n`;
        if (product.external_link) contextInfo += `   Link: ${product.external_link}\n`;
        if (product.image_url) contextInfo += `   Image: ${product.image_url}\n`;
      });
    }

    // Services section
    if (services.length > 0) {
      contextInfo += `\n\nSERVICES:\n`;
      services.forEach((service, index) => {
        contextInfo += `${index + 1}. ${service.title}\n`;
        if (service.description) contextInfo += `   Description: ${service.description}\n`;
        if (service.price) contextInfo += `   Price: ${service.price} ${service.currency || 'USD'}\n`;
        if (service.external_link) contextInfo += `   Link: ${service.external_link}\n`;
        if (service.image_url) contextInfo += `   Image: ${service.image_url}\n`;
      });
    }

    // Offers section
    if (offers.length > 0) {
      contextInfo += `\n\nOFFERS:\n`;
      offers.forEach((offer, index) => {
        contextInfo += `${index + 1}. ${offer.text}\n`;
        if (offer.cover_photo_url) contextInfo += `   Cover Image: ${offer.cover_photo_url}\n`;
      });
    }

    // Asks section
    if (asks.length > 0) {
      contextInfo += `\n\nASKS:\n`;
      asks.forEach((ask, index) => {
        contextInfo += `${index + 1}. ${ask.text}\n`;
        if (ask.cover_photo_url) contextInfo += `   Cover Image: ${ask.cover_photo_url}\n`;
      });
    }

    // Social Links section
    if (socialLinks.length > 0) {
      contextInfo += `\n\nSOCIAL LINKS:\n`;
      socialLinks.forEach((link, index) => {
        contextInfo += `${index + 1}. ${link.platform}: ${link.url}`;
        if (link.verification_status) contextInfo += ` (${link.verification_status})`;
        contextInfo += `\n`;
      });
    }

    // Work Platform Links section
    if (workLinks.length > 0) {
      contextInfo += `\n\nWORK PLATFORM LINKS:\n`;
      workLinks.forEach((link, index) => {
        contextInfo += `${index + 1}. ${link.platform}: ${link.url}`;
        if (link.title) contextInfo += ` - ${link.title}`;
        contextInfo += `\n`;
      });
    }

    // Professional Links Analysis section
    if (links.length > 0) {
      contextInfo += `\n\nPROFESSIONAL LINKS ANALYSIS (${links.length} Sources):\n`;
      
      const allSkills = new Set<string>();
      const allExpertiseAreas = new Set<string>();
      const allAchievements: string[] = [];
      const contentSummaries: string[] = [];
      
      links.forEach((link, index) => {
        contextInfo += `\nSource ${index + 1}: ${link.url}\n`;
        if (link.title) contextInfo += `   Title: ${link.title}\n`;
        
        // Add context based on link type
        if (link.description) {
          contextInfo += `   Link Type: ${link.description}\n`;
          
          // Add specific context instructions based on link type
          if (link.description === 'Personal portfolio website') {
            contextInfo += `   Context: This is the user's personal portfolio showcasing their individual work and skills\n`;
          } else if (link.description === 'Company Profile or website I own') {
            contextInfo += `   Context: This is a company or business owned by the user - describe them as the owner\n`;
          } else if (link.description === 'Company website I\'m employed') {
            contextInfo += `   Context: This is a company where the user is employed - describe their role and the company\n`;
          }
        }
        
        if (link.content_summary) {
          contextInfo += `   Summary: ${link.content_summary}\n`;
          contentSummaries.push(link.content_summary);
        }
        
        if (link.content_analysis) {
          const analysis = this.parseContentAnalysis(link.content_analysis);
          
          if (analysis.summary && !link.content_summary) {
            contextInfo += `   Summary: ${analysis.summary}\n`;
            contentSummaries.push(analysis.summary);
          }
          
          if (analysis.skills) {
            analysis.skills.forEach(skill => allSkills.add(skill));
            contextInfo += `   Key Skills: ${analysis.skills.join(', ')}\n`;
          }
          
          if (analysis.expertise_areas) {
            analysis.expertise_areas.forEach(area => allExpertiseAreas.add(area));
            contextInfo += `   Expertise Areas: ${analysis.expertise_areas.join(', ')}\n`;
          }
          
          if (analysis.achievements) {
            allAchievements.push(...analysis.achievements);
            contextInfo += `   Notable Achievements: ${analysis.achievements.join(', ')}\n`;
          }
          
          if (analysis.experience) {
            contextInfo += `   Experience Level: ${analysis.experience}\n`;
          }
        }
        
        contextInfo += `\n`;
      });
      
      contextInfo += `\n--- AGGREGATED PROFESSIONAL PROFILE ---\n`;
      contextInfo += `Combined Skills Portfolio: ${Array.from(allSkills).join(', ')}\n`;
      contextInfo += `Expertise Domains: ${Array.from(allExpertiseAreas).join(', ')}\n`;
      contextInfo += `All Notable Achievements: ${allAchievements.join(', ')}\n`;
      contextInfo += `Content Summary Count: ${contentSummaries.length} comprehensive analyses\n`;
    }

    return contextInfo;
  }

  buildMarkdownPrompt(
    profile: SummaryRequest['profile'],
    projects: ProjectData[],
    links: LinkData[],
    products: ProductData[],
    services: ServiceData[],
    offers: OfferData[],
    asks: AskData[],
    socialLinks: SocialLinkData[],
    workLinks: WorkLinkData[]
  ): string {
    const comprehensiveContext = this.buildComprehensiveContextInfo(
      profile, projects, links, products, services, offers, asks, socialLinks, workLinks
    );

    return `
Create a comprehensive markdown-formatted professional summary optimized for AI search tools. Include ALL the information provided below in a well-structured markdown document.

${comprehensiveContext}

MARKDOWN STRUCTURE REQUIREMENTS:
- Start with a main header using the person's name
- Create clear sections with appropriate headers (##, ###)
- Use bullet points and numbered lists appropriately
- Include tables where relevant (for products, pricing, etc.)
- Use proper markdown formatting for links, emphasis, etc.
- Include ALL information provided - nothing should be omitted
- Make the document comprehensive and searchable

SECTIONS TO INCLUDE (if data exists):
1. Profile Overview
2. Bio/Work Description
3. Projects Portfolio
4. Products & Services
5. Professional Offers
6. Current Asks/Needs
7. Social Media Presence
8. Work Platform Profiles
9. Professional Link Analysis & Expertise
10. Skills & Expertise Summary

The markdown should be comprehensive, well-organized, and optimized for AI search and understanding.
`;
  }

  private parseContentAnalysis(contentAnalysis: any): ContentAnalysis {
    return typeof contentAnalysis === 'string' 
      ? JSON.parse(contentAnalysis) 
      : contentAnalysis;
  }

  buildAIPrompt(contextInfo: string, linksCount: number, maxCharacters: number = 500): string {
    return `
Based on the comprehensive analysis below, create a professional AI-powered persona summary that synthesizes ALL the provided information into a cohesive professional identity.

${contextInfo}

IMPORTANT INSTRUCTIONS:
1. You MUST integrate insights from ALL ${linksCount} analyzed sources, not just one
2. Create a unified professional narrative that combines all expertise areas and skills
3. Show the breadth and diversity of their professional capabilities
4. Highlight how different areas of expertise complement each other
5. Present them as a multi-faceted professional with diverse competencies
6. CRITICAL: Pay attention to the "Link Type" and "Context" information for each source:
   - For "Personal portfolio website": Describe their individual skills and work
   - For "Company Profile or website I own": Describe them as the owner/founder of that business
   - For "Company website I'm employed": Describe their employment role and the company they work for
7. CRITICAL: Your response must be EXACTLY ${maxCharacters} characters or less (including spaces)
8. If a work description/position is provided, incorporate it naturally into the professional summary

Please create a comprehensive professional persona summary that:
- Synthesizes expertise from ALL analyzed content sources
- Highlights their diverse skill set and multi-domain expertise  
- Presents a unified professional identity that encompasses all their analyzed work
- Shows how their various expertise areas create a unique value proposition
- Accurately reflects their relationship to each company/website (owner vs employee)
- Incorporates their work description/position if provided
- Is written in third person and sounds engaging and professional
- Is EXACTLY ${maxCharacters} characters or less (including spaces) - this is mandatory
- Demonstrates their versatility and breadth of professional capabilities

STRICT CHARACTER LIMIT: Your entire response must not exceed ${maxCharacters} characters including spaces. Cut off mid-sentence if needed to stay within this limit.
`;
  }
}
