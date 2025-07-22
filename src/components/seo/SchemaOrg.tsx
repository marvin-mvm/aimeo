
import React from 'react';

interface SchemaOrgProps {
  type: 'WebSite' | 'Organization' | 'Person' | 'FAQ' | 'CollectionPage' | 'WebAPI';
  data: any;
}

export const SchemaOrg: React.FC<SchemaOrgProps> = ({ type, data }) => {
  const generateSchema = () => {
    const baseSchema = {
      "@context": "https://schema.org",
      "@type": type,
      ...data
    };

    return JSON.stringify(baseSchema, null, 2);
  };

  return (
    <script 
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: generateSchema() }}
    />
  );
};

// Specific schema generators
export const WebSiteSchema: React.FC<{ name: string; url: string; description: string }> = ({ name, url, description }) => (
  <SchemaOrg 
    type="WebSite"
    data={{
      name,
      url,
      description,
      potentialAction: {
        "@type": "SearchAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: `${url}/search?q={search_term_string}`
        },
        "query-input": "required name=search_term_string"
      },
      publisher: {
        "@type": "Organization",
        name: "Aimeo",
        url: "https://aimeo.ai"
      }
    }}
  />
);

export const OrganizationSchema: React.FC = () => (
  <SchemaOrg 
    type="Organization"
    data={{
      name: "Aimeo",
      url: "https://aimeo.ai",
      logo: "https://aimeo.ai/aimeo-logo.jpg",
      description: "AI-powered professional networking platform connecting individuals with services, products, and expertise",
      foundingDate: "2024",
      sameAs: [
        "https://x.com/aimeo_ai",
        "https://facebook.com/aimeoai"
      ],
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer support",
        url: "https://aimeo.ai/landing"
      }
    }}
  />
);

export const FAQSchema: React.FC<{ faqItems: Array<{ question: string; answer: string }> }> = ({ faqItems }) => (
  <SchemaOrg 
    type="FAQ"
    data={{
      mainEntity: faqItems.map(item => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer
        }
      }))
    }}
  />
);

export const PersonSchema: React.FC<{ 
  name: string; 
  description?: string; 
  url?: string; 
  sameAs?: string[];
  knowsAbout?: string;
  homeLocation?: string;
}> = ({ name, description, url, sameAs, knowsAbout, homeLocation }) => (
  <SchemaOrg 
    type="Person"
    data={{
      name,
      description,
      url,
      sameAs,
      knowsAbout,
      homeLocation: homeLocation ? {
        "@type": "Place",
        name: homeLocation
      } : undefined
    }}
  />
);

export const WebAPISchema: React.FC<{ 
  name: string; 
  description: string; 
  url: string; 
  documentation?: string;
}> = ({ name, description, url, documentation }) => (
  <SchemaOrg 
    type="WebAPI"
    data={{
      name,
      description,
      url,
      documentation,
      provider: {
        "@type": "Organization",
        name: "Aimeo",
        url: "https://aimeo.ai"
      }
    }}
  />
);
