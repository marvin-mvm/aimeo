
import { ResponsiveContainer } from "@/components/responsive/ResponsiveContainer";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { FAQSchema } from "@/components/seo/SchemaOrg";

const faqItems = [
  {
    question: "How much is Aimeo.ai if there's a 0% commission fee?",
    answer: "Aimeo allows you to transact directly with your customers, with no platform commissions. We'll offer monthly subscription plans based on feature access, with free tiers available for basic persona and product listings. Pricing is still to be announced, but the biggest factor will be AI compute cost."
  },
  {
    question: "What's the difference between Aimeo, ChatGPT, Gemini, and Perplexity?",
    answer: "While ChatGPT, Gemini, and Perplexity are general-purpose AI assistants designed to answer broad queries by pulling from the open web, Aimeo is a purpose-built marketplace. Aimeo's AI only searches its own verified database of personas, offers, and listings — delivering focused, high-quality, and human-contextual results tailored for real-world transactions. Think of it as a smart local guide, not a general encyclopedia."
  },
  {
    question: "Is there a benefit for beta testers or early adopters?",
    answer: "Yes — joining early gives you exclusive access, influence on product direction, and early-bird benefits when we launch. While exact rewards are still being finalized, waitlist members will receive perks that won't be available after the public launch."
  },
  {
    question: "When is the launch date?",
    answer: "We're currently in the testing phase with waitlisters and collecting feedback to polish Aimeo for launch. There's no fixed launch date yet, but we're working to roll it out as soon as possible. Joining the waitlist ensures you're among the first to try it."
  }
];

export const EcomFAQ = () => {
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
                  className="text-left text-lg font-semibold text-white hover:text-indigo-400 transition-colors"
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
