
import { ResponsiveContainer } from "@/components/responsive/ResponsiveContainer";
import { ResponsiveHeading, ResponsiveParagraph } from "@/components/responsive/ResponsiveText";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { FAQSchema } from "@/components/seo/SchemaOrg";

interface FAQItem {
  question: string;
  answer: string;
}

const faqItems: FAQItem[] = [
  {
    question: "What is Aimeo.ai?",
    answer: "Aimeo.ai is a social marketplace powered by AI-generated personas where users connect, trade, and collaborate with trust. It's designed to enhance discoverability, credibility, and opportunity in one intelligent platform."
  },
  {
    question: "What problem does it solve?",
    answer: "Most people and businesses operate across scattered platforms — social media, online stores, websites, forums — with no central, trusted identity or place to connect, promote, or request.\n\nAimeo.ai solves this by offering:\n• A consolidated, professional profile (verifiable by AI)\n• Listings of their offers/services/products\n• A searchable hub to find or be found by people or opportunities"
  },
  {
    question: "Major pain points it resolves",
    answer: "• **Scattered identities & platforms** → One central AI-readable profile for credibility and discovery.\n• **Hard to verify real people and businesses** → Verified links, projects, and history build trust.\n• **Lack of visibility for micro-entrepreneurs** → AI-powered discovery gives anyone a chance to be found.\n• **No place to post requests or deals in a trusted environment** → \"Offers & Asks\" give users an active role in the marketplace.\n• **Too reliant on traditional marketplaces or social media algorithms** → Aimeo is your independent professional layer, working for you even when you're offline."
  },
  {
    question: "How can it help you as an individual doing business or transactions online?",
    answer: "• You get an AI-searchable profile that shows off your experience, links, and credibility.\n• You can list your services or products, and link them to wherever you're selling (Shopee, Facebook Shop, Shopify, etc.).\n• You can post **offers** (promos, workshops, launches) to attract customers.\n• You can post **asks** (like \"looking for a tour guide\", \"seeking collaboration\") to find people who can help.\n• You gain trust through verification, visibility, and a consistent professional persona.\n\nIn short: **Aimeo.ai helps you be seen, trusted, and connected — whether you're offering, asking, or building something.**"
  },
  {
    question: "Who can use Aimeo.ai?",
    answer: "• Freelancers\n• Entrepreneurs\n• Small business owners\n• Creators and artists\n• Agencies and service providers\n• Anyone who wants to be discovered online in a trusted, verifiable way"
  },
  {
    question: "What is a digital persona?",
    answer: "A digital persona is an AI-generated profile summary that highlights your key work, skills, offerings, and links. It helps other users or clients understand who you are and what you do — instantly."
  },
  {
    question: "How do I verify my profile?",
    answer: "You can verify your profile by submitting professional public links and following simple in-platform steps. We are building non-intrusive verification options that ensure authenticity without compromising privacy."
  },
  {
    question: "Can I list products or services?",
    answer: "Yes! Aimeo allows you to list your products, services, offers, or even specific requests (asks). This turns your profile into a personal storefront or service board."
  },
  {
    question: "Is Aimeo free to use?",
    answer: "Creating a persona and listing your offerings is free. AI-powered search or pro tools (to boost visibility) may have pay-per-use or subscription options in the future."
  },
  {
    question: "How is Aimeo different from LinkedIn or other marketplaces?",
    answer: "• AI-generated summaries (not self-written bios)\n• Trust-first design with verifiable data\n• Searchable offers, products, and services alongside personas\n• One link to showcase everything you do — professionally"
  },
  {
    question: "How does AI search work?",
    answer: "Buyers or clients can input natural language queries like \"Find a freelance photographer in Cebu with fashion brand experience,\" and our AI matches them with trusted personas and offerings that meet the request."
  },
  {
    question: "What's the difference between Offers and Asks?",
    answer: "• **Offers** are things you're providing — like discounts, services, or promotions.\n• **Asks** are needs or opportunities you're looking for — like hiring, collaborations, or requests."
  },
  {
    question: "How can I share my Aimeo profile?",
    answer: "Each profile gets a unique public link. You can share this on social media, messaging apps, email, or even use it as your online resume/portfolio."
  },
  {
    question: "How do I get updates about Aimeo.ai?",
    answer: "Follow us on our official social media accounts:\n• X (Twitter): <a href=\"https://x.com/aimeo_ai\" target=\"_blank\" rel=\"noopener noreferrer\" className=\"text-blue-600 hover:text-blue-800 underline\">https://x.com/aimeo_ai</a>\n• Facebook: <a href=\"https://facebook.com/aimeoai\" target=\"_blank\" rel=\"noopener noreferrer\" className=\"text-blue-600 hover:text-blue-800 underline\">https://facebook.com/aimeoai</a>\n\nOr join our <a href=\"https://tally.so/r/waXqGy\" target=\"_blank\" rel=\"noopener noreferrer\" className=\"text-blue-600 hover:text-blue-800 underline\">waitlist</a> to stay informed."
  },
  {
    question: "Who owns and operates Aimeo.ai?",
    answer: "Aimeo.ai is currently operated and managed by ONX Epoxy Trading, an e-commerce company based in the Philippines.\n\nFor paid services, your official PayPal invoice will reflect ONX Epoxy Trading. This operational setup is temporary, allowing for faster deployment and service delivery while the formal, dedicated legal entity for Aimeo.ai is established."
  }
];

export const LandingFAQ = () => {
  return (
    <section className="py-16 lg:py-24">
      {/* FAQ Schema for SEO */}
      <FAQSchema faqItems={faqItems} />
      
      <ResponsiveContainer>
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <ResponsiveHeading level={2} className="mb-4">
              Frequently Asked Questions
            </ResponsiveHeading>
            <ResponsiveParagraph className="text-slate-600">
              Everything you need to know about Aimeo.ai
            </ResponsiveParagraph>
          </div>

          <Accordion type="single" collapsible className="space-y-4">
            {faqItems.map((item, index) => (
              <AccordionItem 
                key={index} 
                value={`item-${index}`} 
                className="border border-slate-200 rounded-lg px-6 bg-white"
                itemScope 
                itemType="https://schema.org/Question"
              >
                <AccordionTrigger 
                  className="text-left font-semibold text-slate-900 hover:text-blue-600"
                  itemProp="name"
                >
                  {item.question}
                </AccordionTrigger>
                <AccordionContent 
                  className="text-slate-700 leading-relaxed whitespace-pre-line"
                  itemScope 
                  itemType="https://schema.org/Answer"
                  itemProp="acceptedAnswer"
                >
                  <div itemProp="text" dangerouslySetInnerHTML={{ __html: item.answer }} />
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </ResponsiveContainer>
    </section>
  );
};
