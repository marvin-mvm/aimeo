import { ResponsiveContainer } from "@/components/responsive/ResponsiveContainer";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { FAQSchema } from "@/components/seo/SchemaOrg";

const faqItems = [
  {
    question: "How much is Aimeo.ai if there's a 0% commission fee?",
    answer: "Aimeo allows you to transact directly with your customers, with no platform commissions. You just need to copy your product links from your existing shops even from different sources (Shopify, Lazada, Amazon, TikTok Shop, etc.). We offer a launching discount of $5 monthly subscription plan based on feature access, with free tiers available for basic persona and product listings."
  },
  {
    question: "What's the difference between Aimeo, ChatGPT, Gemini, and Perplexity?",
    answer: "While ChatGPT, Gemini, and Perplexity are general-purpose AI assistants designed to answer broad queries by pulling from the open web, Aimeo is a purpose-built marketplace. Aimeo's AI only searches its own verified database of personas, offers, and listings — delivering focused, high-quality, and human-contextual results tailored for real-world transactions. Think of it as a smart local guide, not a general encyclopedia."
  },
  {
    question: "Who owns and operates Aimeo.ai?",
    answer: "Aimeo.ai is currently operated and managed by ONX Epoxy Trading, an e-commerce company based in the Philippines.\n\nFor paid services, your official PayPal invoice will reflect ONX Epoxy Trading. This operational setup is temporary, allowing for faster deployment and service delivery while the formal, dedicated legal entity for Aimeo.ai is established."
  }
];

export const October3FAQ = () => {
  return (
    <section className="py-16 sm:py-20 bg-slate-900/50">
      {/* FAQ Schema for SEO */}
      <FAQSchema faqItems={faqItems} />
      
      <ResponsiveContainer>
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight mb-6">
              Frequently Asked Questions
            </h2>
            <p className="text-lg sm:text-xl text-slate-400 leading-relaxed font-medium">
              Everything you need to know about Aimeo.ai
            </p>
          </div>

          <Accordion type="single" collapsible className="space-y-4">
            {faqItems.map((item, index) => (
              <AccordionItem 
                key={index} 
                value={`item-${index}`}
                className="bg-slate-800/50 rounded-2xl border border-slate-700/50 px-6 backdrop-blur-sm"
                itemScope 
                itemType="https://schema.org/Question"
              >
                <AccordionTrigger 
                  className="text-left text-lg font-semibold text-white hover:text-orange-400 transition-colors"
                  itemProp="name"
                >
                  {item.question}
                </AccordionTrigger>
                <AccordionContent 
                  className="text-slate-400 leading-relaxed pt-2 pb-4"
                  itemScope 
                  itemType="https://schema.org/Answer"
                  itemProp="acceptedAnswer"
                >
                  <div itemProp="text">{item.answer}</div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </ResponsiveContainer>
    </section>
  );
};
