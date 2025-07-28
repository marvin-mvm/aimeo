
import { LinkData, ProjectData, ContentAnalysis, SummaryRequest, ProductData, OfferData, AskData, SocialLinkData, WorkLinkData, ServiceData } from './types.ts'

export class ContextBuilder {
  
  buildNewFormatContext(
    profile: any,
    projects: ProjectData[],
    links: LinkData[]
  ): string {
    let context = `PROFILE DATA:
Name: ${profile.name}${profile.surname ? ` ${profile.surname}` : ''}`;

    if (profile.country && profile.country.trim() !== '') {
      context += `\nLocation: ${profile.country}`;
    }

    if (profile.workDescription && profile.workDescription.trim() !== '') {
      context += `\nRole/Work: ${profile.workDescription}`;
    }

    if (links.length > 0) {
      context += `\n\nLINKS ANALYZED:`;
      links.forEach((link, index) => {
        const domain = this.extractDomain(link.url);
        const summary = this.truncateText(link.content_summary || '', 80);
        context += `\n${index + 1}. ${domain}: ${summary}`;
      });
    }

    return context;
  }

  private extractDomain(url: string): string {
    try {
      const domain = new URL(url).hostname.replace('www.', '');
      return domain;
    } catch {
      return 'website';
    }
  }

  private truncateText(text: string, maxLength: number): string {
    if (text.length <= maxLength) {
      return text;
    }
    return text.substring(0, maxLength - 3) + '...';
  }
  buildContextInfo(
    profile: SummaryRequest['profile'],
    projects: ProjectData[],
    links: LinkData[]
  ): string {
    let contextInfo = `
Profile Information:
- Name: ${profile.name}${profile.surname ? ` ${profile.surname}` : ''}`;

    // Only add age if it's actually provided and not 0
    if (profile.age && profile.age > 0) {
      contextInfo += `
- Age: ${profile.age}`;
    }

    // Only add location if it's actually provided
    if (profile.country && profile.country.trim() !== '') {
      contextInfo += `
- Location: ${profile.country}`;
    }

    // Add work description if provided
    if (profile.workDescription && profile.workDescription.trim() !== '') {
      contextInfo += `
- Work Description/Position: ${profile.workDescription}`;
    }

    // Only include projects if they have meaningful content
    const meaningfulProjects = projects.filter(project => 
      project.title && project.title.trim() !== '' && 
      project.description && project.description.trim() !== ''
    );
    
    if (meaningfulProjects.length > 0) {
      contextInfo += `\nProjects:\n`;
      meaningfulProjects.forEach((project, index) => {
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
- Name: ${profile.name}${profile.surname ? ` ${profile.surname}` : ''}`;

    // Only add age if it's actually provided and not 0
    if (profile.age && profile.age > 0) {
      contextInfo += `
- Age: ${profile.age}`;
    }

    // Only add location if it's actually provided
    if (profile.country && profile.country.trim() !== '') {
      contextInfo += `
- Location: ${profile.country}`;
    }

    // Add bio if provided and not empty
    if (profile.bio && profile.bio.trim() !== '') {
      contextInfo += `
- Bio: ${profile.bio}`;
    }

    // Add work description if provided and not empty
    if (profile.workDescription && profile.workDescription.trim() !== '') {
      contextInfo += `
- Work Description/Position: ${profile.workDescription}`;
    }

    // Only include projects if they have meaningful content
    const meaningfulProjects = projects.filter(project => 
      project.title && project.title.trim() !== '' && 
      project.description && project.description.trim() !== ''
    );
    
    if (meaningfulProjects.length > 0) {
      contextInfo += `\n\nPROJECTS:\n`;
      meaningfulProjects.forEach((project, index) => {
        contextInfo += `${index + 1}. ${project.title}\n`;
        contextInfo += `   Description: ${project.description}\n`;
        if (project.image_url && project.image_url.trim() !== '') {
          contextInfo += `   Image: ${project.image_url}\n`;
        }
      });
    }

    // Only include products if they have meaningful content
    const meaningfulProducts = products.filter(product => 
      product.title && product.title.trim() !== '' && 
      product.description && product.description.trim() !== ''
    );
    
    if (meaningfulProducts.length > 0) {
      contextInfo += `\n\nPRODUCTS:\n`;
      meaningfulProducts.forEach((product, index) => {
        contextInfo += `${index + 1}. ${product.title}\n`;
        contextInfo += `   Description: ${product.description}\n`;
        if (product.price && product.price > 0) {
          contextInfo += `   Price: ${product.price} ${product.currency || 'USD'}\n`;
        }
        if (product.external_link && product.external_link.trim() !== '') {
          contextInfo += `   Link: ${product.external_link}\n`;
        }
        if (product.image_url && product.image_url.trim() !== '') {
          contextInfo += `   Image: ${product.image_url}\n`;
        }
      });
    }

    // Only include services if they have meaningful content
    const meaningfulServices = services.filter(service => 
      service.title && service.title.trim() !== '' && 
      service.description && service.description.trim() !== ''
    );
    
    if (meaningfulServices.length > 0) {
      contextInfo += `\n\nSERVICES:\n`;
      meaningfulServices.forEach((service, index) => {
        contextInfo += `${index + 1}. ${service.title}\n`;
        contextInfo += `   Description: ${service.description}\n`;
        if (service.price && service.price > 0) {
          contextInfo += `   Price: ${service.price} ${service.currency || 'USD'}\n`;
        }
        if (service.external_link && service.external_link.trim() !== '') {
          contextInfo += `   Link: ${service.external_link}\n`;
        }
        if (service.image_url && service.image_url.trim() !== '') {
          contextInfo += `   Image: ${service.image_url}\n`;
        }
      });
    }

    // Only include offers if they have meaningful content
    const meaningfulOffers = offers.filter(offer => 
      offer.text && offer.text.trim() !== ''
    );
    
    if (meaningfulOffers.length > 0) {
      contextInfo += `\n\nOFFERS:\n`;
      meaningfulOffers.forEach((offer, index) => {
        contextInfo += `${index + 1}. ${offer.text}\n`;
        if (offer.cover_photo_url && offer.cover_photo_url.trim() !== '') {
          contextInfo += `   Cover Image: ${offer.cover_photo_url}\n`;
        }
      });
    }

    // Only include asks if they have meaningful content
    const meaningfulAsks = asks.filter(ask => 
      ask.text && ask.text.trim() !== ''
    );
    
    if (meaningfulAsks.length > 0) {
      contextInfo += `\n\nASKS:\n`;
      meaningfulAsks.forEach((ask, index) => {
        contextInfo += `${index + 1}. ${ask.text}\n`;
        if (ask.cover_photo_url && ask.cover_photo_url.trim() !== '') {
          contextInfo += `   Cover Image: ${ask.cover_photo_url}\n`;
        }
      });
    }

    // Only include social links if they have meaningful content
    const meaningfulSocialLinks = socialLinks.filter(link => 
      link.platform && link.platform.trim() !== '' && 
      link.url && link.url.trim() !== ''
    );
    
    if (meaningfulSocialLinks.length > 0) {
      contextInfo += `\n\nSOCIAL LINKS:\n`;
      meaningfulSocialLinks.forEach((link, index) => {
        contextInfo += `${index + 1}. ${link.platform}: ${link.url}`;
        if (link.verification_status && link.verification_status !== 'unverified') {
          contextInfo += ` (${link.verification_status})`;
        }
        contextInfo += `\n`;
      });
    }

    // Only include work platform links if they have meaningful content
    const meaningfulWorkLinks = workLinks.filter(link => 
      link.platform && link.platform.trim() !== '' && 
      link.url && link.url.trim() !== ''
    );
    
    if (meaningfulWorkLinks.length > 0) {
      contextInfo += `\n\nWORK PLATFORM LINKS:\n`;
      meaningfulWorkLinks.forEach((link, index) => {
        contextInfo += `${index + 1}. ${link.platform}: ${link.url}`;
        if (link.title && link.title.trim() !== '') {
          contextInfo += ` - ${link.title}`;
        }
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

  buildAIPrompt(contextInfo: string, linksCount: number, maxCharacters: number = 400): string {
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
