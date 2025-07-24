import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ResponsiveLayout } from "@/components/responsive/ResponsiveLayout";
import { ResponsiveHeading, ResponsiveParagraph } from "@/components/responsive/ResponsiveText";
import { ResponsiveContainer } from "@/components/responsive/ResponsiveContainer";
import { Carousel, CarouselContent, CarouselItem } from "@/components/ui/carousel";
import Autoplay from "embla-carousel-autoplay";
import { ArrowRight, CheckCircle, X, Bot, Shield, Search, Globe, Users, Star, Zap, Target, Sparkles, Rocket, Lock, Eye, Brush, Cloud, Building2, UserCheck, Link } from "lucide-react";
import { LandingHeader } from "@/components/landing/LandingHeader";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { WebsiteInput } from "@/components/website-scraper/WebsiteInput";
import { LinkSummaryPopup } from "@/components/website-scraper/LinkSummaryPopup";
import { useWebsiteScraper } from "@/hooks/useWebsiteScraper";
import { supabase } from "@/integrations/supabase/client";
const AiMe = () => {
  const [showSummaryPopup, setShowSummaryPopup] = useState(false);
  const [isGeneratingPersona, setIsGeneratingPersona] = useState(false);
  const [userName, setUserName] = useState('');
  const [userSurname, setUserSurname] = useState('');
  const [linkType, setLinkType] = useState('Personal portfolio website');
  const [generatedPersona, setGeneratedPersona] = useState<string | null>(null);
  const {
    isLoading,
    scrapedData,
    scrapeWebsite,
    setScrapedData
  } = useWebsiteScraper();
  const scrollToSection = (sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({
      behavior: 'smooth'
    });
  };
  const handlePreviewApp = () => {
    window.open('/ai-search', '_blank');
  };
  const handleStartPersona = () => {
    // Navigate to the main app or profile creation
    window.open('/my-profile', '_blank');
  };
  const handleScrapeWebsite = async (url: string) => {
    const result = await scrapeWebsite(url);
    if (result) {
      setShowSummaryPopup(true);
    }
  };
  const handleGeneratePersona = async (name: string, surname: string, linkType: string) => {
    if (!scrapedData) return;
    setIsGeneratingPersona(true);
    try {
      console.log('Generating persona for:', name, surname, 'with link type:', linkType);
      const {
        data,
        error
      } = await supabase.functions.invoke('generate-persona', {
        body: {
          name,
          surname,
          linkType,
          scrapedData
        }
      });
      if (error) {
        console.error('Persona generation error:', error);
        throw new Error(error.message || 'Failed to generate persona');
      }
      if (!data || !data.success) {
        throw new Error(data?.error || 'Failed to generate persona');
      }
      setGeneratedPersona(data.persona);
      console.log('Persona generated successfully');
    } catch (error: any) {
      console.error('Error generating persona:', error);
      // Handle error - could show toast here
    } finally {
      setIsGeneratingPersona(false);
    }
  };
  const handleCompleteProfile = () => {
    // Store comprehensive data in localStorage for the auth flow
    if (generatedPersona && scrapedData) {
      const personaData = {
        name: userName,
        surname: userSurname,
        linkType,
        persona: generatedPersona,
        sourceUrl: scrapedData.url,
        sourceTitle: scrapedData.title || scrapedData.url,
        sourceDescription: linkType,
        scrapedContent: scrapedData.content,
        scrapedDataDescription: scrapedData.description,
        timestamp: Date.now()
      };
      localStorage.setItem('aimeo-generated-persona', JSON.stringify(personaData));
    }

    // Navigate to auth page in signup mode
    window.open('/auth?mode=signup', '_blank');
  };
  return <ResponsiveLayout>
      <LandingHeader onPreviewApp={handlePreviewApp} onJoinWaitlist={handleStartPersona} />
      <main className="flex-1 py-0">
        {/* Hero Section */}
        <section className="pt-12 pb-20 sm:pt-16 sm:pb-28 lg:pt-20 lg:pb-32 relative overflow-hidden">
          {/* Background decoration */}
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/50 via-white to-purple-50/30"></div>
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full opacity-20">
            <div className="absolute top-20 left-10 w-72 h-72 bg-gradient-to-br from-blue-400/20 to-purple-400/20 rounded-full blur-3xl"></div>
            <div className="absolute top-40 right-10 w-96 h-96 bg-gradient-to-br from-pink-400/20 to-indigo-400/20 rounded-full blur-3xl"></div>
          </div>
          
          <ResponsiveContainer className="text-center relative z-10">
            <div className="max-w-5xl mx-auto space-y-8 sm:space-y-10">

              {/* Main Headline */}
              <div className="space-y-4">
                <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold leading-[1.1] tracking-tight text-slate-900">
                  Aimeo —{" "}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600 tracking-tight font-bold">AI's Source</span> of{" "}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 tracking-tight font-bold">Truth</span> About{" "}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-600 to-orange-600 tracking-tight font-bold">You</span>
                  <br />
                  <span className="text-slate-500 text-lg sm:text-3xl">Control your AI persona in the age of AI.</span>
                </h1>
              </div>

              {/* Input and CTA */}
              <div className="pt-8 space-y-4">
                <WebsiteInput onScrape={handleScrapeWebsite} isLoading={isLoading} />
              </div>
            </div>
          </ResponsiveContainer>
        </section>

        {/* Link Summary Popup */}
        <LinkSummaryPopup isOpen={showSummaryPopup} onClose={() => setShowSummaryPopup(false)} scrapedData={scrapedData} onGeneratePersona={handleGeneratePersona} isGenerating={isGeneratingPersona} name={userName} setName={setUserName} surname={userSurname} setSurname={setUserSurname} linkType={linkType} setLinkType={setLinkType} generatedPersona={generatedPersona} onCompleteProfile={handleCompleteProfile} />

        {/* The Shift in Search Section */}
        <section className="py-16 sm:py-24 bg-gradient-to-br from-slate-50 via-white to-slate-100/50 relative overflow-hidden">
          <div className="absolute inset-0 opacity-5">
            <div className="absolute top-10 right-1/4 w-96 h-96 bg-gradient-to-br from-slate-400/30 to-gray-400/30 rounded-full blur-3xl"></div>
          </div>
          
          <ResponsiveContainer className="relative z-10">
            <div className="text-center mb-12 sm:mb-16">
              <ResponsiveHeading level={2} className="mb-6">
                The <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-600 font-bold">Shift</span> in Search
              </ResponsiveHeading>
              <ResponsiveParagraph className="text-slate-600 max-w-3xl mx-auto">
                Traditional SEO is no longer enough. AI is changing how people search for information.
              </ResponsiveParagraph>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
              <Card className="border-slate-200/60 bg-gradient-to-br from-slate-50 to-slate-100/80 backdrop-blur-sm shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                <CardContent className="p-6 sm:p-8 text-center">
                  <div className="space-y-4">
                    <div className="text-3xl sm:text-4xl lg:text-3xl font-bold text-slate-700">1.8B+</div>
                    <p className="text-slate-700 leading-relaxed font-medium text-sm sm:text-base">
                      ChatGPT now receives over 1.8 billion visits per month, proving how fast AI chatbots are replacing search engines as the primary way people access information.
                    </p>
                    <p className="text-xs sm:text-sm text-slate-600 italic">Source: ToolTester</p>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="border-slate-200/60 bg-gradient-to-br from-slate-50 to-slate-100/80 backdrop-blur-sm shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                <CardContent className="p-6 sm:p-8 text-center">
                  <div className="space-y-4">
                    <div className="text-3xl sm:text-4xl lg:text-3xl font-bold text-slate-700">65%</div>
                    <p className="text-slate-700 leading-relaxed font-medium text-sm sm:text-base">
                      Over 65% of Google searches now end with zero clicks, meaning users get their answers directly without visiting any website.
                    </p>
                    <p className="text-xs sm:text-sm text-slate-600 italic">Source: AI Magazine, Search Engine Land</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </ResponsiveContainer>
        </section>

        {/* Problem Section */}
        <section id="problem" className="py-16 sm:py-24 bg-gradient-to-br from-slate-50 via-white to-red-50/30 relative overflow-hidden">
          <div className="absolute inset-0 opacity-5">
            <div className="absolute top-10 left-1/4 w-96 h-96 bg-gradient-to-br from-red-400/30 to-orange-400/30 rounded-full blur-3xl"></div>
          </div>
          
          <ResponsiveContainer className="relative z-10">
            <div className="text-center mb-12">
              <ResponsiveHeading level={2} className="mb-6">
                The <span className="text-red-600 font-bold">Problem</span>
              </ResponsiveHeading>
              <ResponsiveParagraph size="xl" className="text-slate-800 font-semibold max-w-4xl mx-auto mb-8">
                Right now, AI talks about you — but you don't get a say in what it says.
              </ResponsiveParagraph>
            </div>
            
            <div className="max-w-4xl mx-auto">
              <Card className="bg-gradient-to-br from-white to-red-50/50 border-red-100 shadow-lg">
                <CardContent className="p-8 sm:p-12">
                  <div className="space-y-6">
                    <div className="flex items-start space-x-4">
                      <X className="w-6 h-6 text-red-600 mt-1 flex-shrink-0" />
                      <p className="text-slate-700 leading-relaxed font-medium">
                        AI pulls random, outdated, or wrong information about you or your business from the internet.
                      </p>
                    </div>
                    
                    <div className="flex items-start space-x-4">
                      <X className="w-6 h-6 text-red-600 mt-1 flex-shrink-0" />
                      <p className="text-slate-700 leading-relaxed font-medium">
                        You have no easy way to guide or correct what AI shows to others.
                      </p>
                    </div>
                    
                    <div className="flex items-start space-x-4">
                      <X className="w-6 h-6 text-red-600 mt-1 flex-shrink-0" />
                      <p className="text-slate-700 leading-relaxed font-medium">
                        You lose opportunities — and possibly sales — because AI doesn't tell your real story.
                      </p>
                    </div>
                    
                    <div className="flex items-start space-x-4">
                      <X className="w-6 h-6 text-red-600 mt-1 flex-shrink-0" />
                      <p className="text-slate-700 leading-relaxed font-medium">
                        People are getting answers from AI without ever visiting your website — even if you rank #1, you're still invisible.
                      </p>
                    </div>
                    
                    <div className="flex items-start space-x-4">
                      <X className="w-6 h-6 text-red-600 mt-1 flex-shrink-0" />
                      <p className="text-slate-700 leading-relaxed font-medium">
                        For small businesses, freelancers, and everyday professionals… it's like you don't exist in the new AI world.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </ResponsiveContainer>
        </section>

        {/* Solution Section */}
        <section id="solution" className="py-16 sm:py-24 bg-gradient-to-br from-white via-purple-50/30 to-blue-50/50 relative overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-20 right-1/4 w-80 h-80 bg-gradient-to-br from-purple-400/30 to-blue-400/30 rounded-full blur-3xl"></div>
          </div>
          
          <ResponsiveContainer className="relative z-10">
            <div className="text-center">
              <ResponsiveHeading level={2} className="mb-6">
                Join the AI Shift — Take{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600 font-bold">Control</span>
                {" "}with Aimeo
              </ResponsiveHeading>
              <ResponsiveParagraph size="xl" className="max-w-3xl mx-auto font-medium mb-16">
                Why should AI guess about you — when you can simply tell it?
              </ResponsiveParagraph>
              
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-16">
                <div className="text-center space-y-6 group">
                  <div className="mx-auto w-16 h-16 bg-gradient-to-br from-purple-100 to-purple-200 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg">
                    <UserCheck className="w-8 h-8 text-purple-600 stroke-[1.5]" />
                  </div>
                  <div className="space-y-3">
                    <h3 className="text-xl font-bold text-slate-900 leading-tight">Build your trusted AI persona</h3>
                    <p className="text-slate-600 leading-relaxed text-sm">Your verified, AI-readable public profile.</p>
                  </div>
                </div>
                
                <div className="text-center space-y-6 group">
                  <div className="mx-auto w-16 h-16 bg-gradient-to-br from-blue-100 to-blue-200 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg">
                    <Brush className="w-8 h-8 text-blue-600 stroke-[1.5]" />
                  </div>
                  <div className="space-y-3">
                    <h3 className="text-xl font-bold text-slate-900 leading-tight">Control your narrative</h3>
                    <p className="text-slate-600 leading-relaxed text-sm">Control the narrative and story AI knows about you.</p>
                  </div>
                </div>
                
                <div className="text-center space-y-6 group">
                  <div className="mx-auto w-16 h-16 bg-gradient-to-br from-green-100 to-green-200 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg">
                    <Target className="w-8 h-8 text-green-600 stroke-[1.5]" />
                  </div>
                  <div className="space-y-3">
                    <h3 className="text-xl font-bold text-slate-900 leading-tight">AI-structured listings</h3>
                    <p className="text-slate-600 leading-relaxed text-sm">Add your services, products, and projects in AI structured, trusted formats.</p>
                  </div>
                </div>
                
                <div className="text-center space-y-6 group">
                  <div className="mx-auto w-16 h-16 bg-gradient-to-br from-indigo-100 to-indigo-200 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg">
                    <Eye className="w-8 h-8 text-indigo-600 stroke-[1.5]" />
                  </div>
                  <div className="space-y-3">
                    <h3 className="text-xl font-bold text-slate-900 leading-tight">Be found by AI</h3>
                    <p className="text-slate-600 leading-relaxed text-sm">Be found by AI, starting inside Aimeo's internal AI assistant — and soon, across AI tools and search engines.</p>
                  </div>
                </div>
              </div>
            </div>
          </ResponsiveContainer>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="py-16 sm:py-24 bg-gradient-to-br from-slate-50 via-white to-blue-50/30 relative overflow-hidden">
          <div className="absolute inset-0 opacity-5">
            <div className="absolute top-32 left-1/3 w-96 h-96 bg-gradient-to-br from-blue-400/20 to-green-400/20 rounded-full blur-3xl"></div>
          </div>
          
          <ResponsiveContainer className="relative z-10">
            <div className="text-center mb-16">
              <ResponsiveHeading level={2} className="mb-6">
                Start with Aimeo in{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 font-bold">3 Simple Steps</span>
              </ResponsiveHeading>
            </div>
            
            <div className="grid sm:grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-16">
              <div className="text-center space-y-6 group">
                <div className="mx-auto">
                  <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center mx-auto shadow-xl group-hover:scale-110 transition-all duration-300">
                    <span className="text-3xl font-bold text-white">1</span>
                  </div>
                </div>
                <div className="space-y-3">
                  <h3 className="text-xl font-bold text-slate-900 leading-tight">Paste Your Main Link</h3>
                  <p className="text-slate-600 leading-relaxed">Shopify, WooCommerce, Portfolio, or Bio.</p>
                </div>
              </div>
              
              <div className="text-center space-y-6 group">
                <div className="mx-auto">
                  <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center mx-auto shadow-xl group-hover:scale-110 transition-all duration-300">
                    <span className="text-3xl font-bold text-white">2</span>
                  </div>
                </div>
                <div className="space-y-3">
                  <h3 className="text-xl font-bold text-slate-900 leading-tight">We pre-fill your AI Persona</h3>
                  <p className="text-slate-600 leading-relaxed">From your website or bio.</p>
                </div>
              </div>
              
              <div className="text-center space-y-6 group">
                <div className="mx-auto">
                  <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-purple-600 rounded-full flex items-center justify-center mx-auto shadow-xl group-hover:scale-110 transition-all duration-300">
                    <span className="text-3xl font-bold text-white">3</span>
                  </div>
                </div>
                <div className="space-y-3">
                  <h3 className="text-xl font-bold text-slate-900 leading-tight">You edit, complete, and publish</h3>
                  <p className="text-slate-600 leading-relaxed">Your AI-readable profile with products, services, social links, and more.</p>
                </div>
              </div>
            </div>
          </ResponsiveContainer>
        </section>

        {/* Who is Aimeo for */}
        <section className="py-16 sm:py-24 bg-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-5">
            <div className="absolute top-32 right-1/3 w-96 h-96 bg-gradient-to-br from-indigo-400/20 to-blue-400/20 rounded-full blur-3xl"></div>
          </div>
          
          <ResponsiveContainer className="relative z-10">
            <div className="text-center mb-12 sm:mb-16">
              <ResponsiveHeading level={2} className="mb-6">
                Who is{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 font-bold">Aimeo</span> for?
              </ResponsiveHeading>
            </div>
            
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
              <Card className="border-blue-200/60 bg-gradient-to-br from-blue-50 to-blue-100/80 backdrop-blur-sm shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 text-center">
                <CardContent className="p-6 space-y-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl mx-auto flex items-center justify-center">
                    <Users className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-lg font-bold text-blue-900">Professionals</h3>
                  <p className="text-blue-800 text-sm leading-relaxed">Lawyers, doctors, consultants, and other professionals who want AI to show their expertise correctly.</p>
                </CardContent>
              </Card>
              
              <Card className="border-purple-200/60 bg-gradient-to-br from-purple-50 to-purple-100/80 backdrop-blur-sm shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 text-center">
                <CardContent className="p-6 space-y-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl mx-auto flex items-center justify-center">
                    <Star className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-lg font-bold text-purple-900">Solopreneurs</h3>
                  <p className="text-purple-800 text-sm leading-relaxed">Freelancers, creators, and independent business owners who need AI to represent their brand accurately.</p>
                </CardContent>
              </Card>
              
              <Card className="border-green-200/60 bg-gradient-to-br from-green-50 to-green-100/80 backdrop-blur-sm shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 text-center">
                <CardContent className="p-6 space-y-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-xl mx-auto flex items-center justify-center">
                    <Building2 className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-lg font-bold text-green-900">Store Owners</h3>
                  <p className="text-green-800 text-sm leading-relaxed">Shopify, WooCommerce, and other e-commerce business owners who want their products discovered by AI.</p>
                </CardContent>
              </Card>
              
              <Card className="border-indigo-200/60 bg-gradient-to-br from-indigo-50 to-indigo-100/80 backdrop-blur-sm shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 text-center">
                <CardContent className="p-6 space-y-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-xl mx-auto flex items-center justify-center">
                    <Globe className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-lg font-bold text-indigo-900">Anyone Online</h3>
                  <p className="text-indigo-800 text-sm leading-relaxed">Anyone with an online presence who wants control over how AI represents them to the world.</p>
                </CardContent>
              </Card>
            </div>
          </ResponsiveContainer>
        </section>

        {/* What Makes Aimeo Unique */}
        <section className="py-16 sm:py-24 bg-gradient-to-br from-slate-50 via-white to-blue-50/30 relative overflow-hidden">
          <div className="absolute inset-0 opacity-5">
            <div className="absolute top-32 left-1/3 w-96 h-96 bg-gradient-to-br from-blue-400/20 to-green-400/20 rounded-full blur-3xl"></div>
          </div>
          
          <ResponsiveContainer className="relative z-10">
            <div className="text-center mb-16">
              <ResponsiveHeading level={2} className="mb-6">
                What Makes Aimeo{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600 font-bold">Unique</span>
              </ResponsiveHeading>
              <ResponsiveParagraph size="lg" className="max-w-2xl mx-auto text-slate-600">
                Leading the revolution in personal AI representation and control
              </ResponsiveParagraph>
            </div>
            
            <div className="relative">
              <Carousel opts={{
              align: "start",
              slidesToScroll: 1,
              loop: true
            }} plugins={[Autoplay({
              delay: 3000,
              stopOnInteraction: false
            })]} className="w-full max-w-6xl mx-auto">
                <CarouselContent className="-ml-2 md:-ml-4">
                  {/* Item 1 */}
                  <CarouselItem className="pl-2 md:pl-4 md:basis-1/3">
                    <div className="text-center space-y-6 group py-4">
                      <div className="mx-auto w-16 h-16 bg-gradient-to-br from-blue-100 to-blue-200 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg overflow-visible">
                        <Shield className="w-8 h-8 text-blue-600 stroke-[1.5]" />
                      </div>
                      <div className="space-y-4">
                        <h3 className="text-xl font-bold text-slate-900 leading-tight">You, as the source of truth</h3>
                        <p className="text-slate-600 leading-relaxed">You control your narrative and provide the facts directly to AI systems.</p>
                      </div>
                    </div>
                  </CarouselItem>
                  
                  {/* Item 2 */}
                  <CarouselItem className="pl-2 md:pl-4 md:basis-1/3">
                    <div className="text-center space-y-6 group py-4">
                      <div className="mx-auto w-16 h-16 bg-gradient-to-br from-green-100 to-green-200 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg overflow-visible">
                        <Bot className="w-8 h-8 text-green-600 stroke-[1.5]" />
                      </div>
                      <div className="space-y-4">
                        <h3 className="text-xl font-bold text-slate-900 leading-tight">Structured profiles designed for AI reading</h3>
                        <p className="text-slate-600 leading-relaxed">Purpose-built formats that AI systems can easily understand and process.</p>
                      </div>
                    </div>
                  </CarouselItem>
                  
                  {/* Item 3 */}
                  <CarouselItem className="pl-2 md:pl-4 md:basis-1/3">
                    <div className="text-center space-y-6 group py-4">
                      <div className="mx-auto w-16 h-16 bg-gradient-to-br from-purple-100 to-purple-200 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg overflow-visible">
                        <Rocket className="w-8 h-8 text-purple-600 stroke-[1.5]" />
                      </div>
                      <div className="space-y-4">
                        <h3 className="text-xl font-bold text-slate-900 leading-tight">First-mover in personal AI presence control</h3>
                        <p className="text-slate-600 leading-relaxed">Leading the way in helping individuals control their AI representation.</p>
                      </div>
                    </div>
                  </CarouselItem>
                  
                  {/* Item 4 */}
                  <CarouselItem className="pl-2 md:pl-4 md:basis-1/3">
                    <div className="text-center space-y-6 group py-4">
                      <div className="mx-auto w-16 h-16 bg-gradient-to-br from-indigo-100 to-indigo-200 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg overflow-visible">
                        <Eye className="w-8 h-8 text-indigo-600 stroke-[1.5]" />
                      </div>
                      <div className="space-y-4">
                        <h3 className="text-xl font-bold text-slate-900 leading-tight">Direct visibility inside our AI chat from day one</h3>
                        <p className="text-slate-600 leading-relaxed">Immediate discoverability in Aimeo's AI assistant with expansion planned.</p>
                      </div>
                    </div>
                  </CarouselItem>
                  
                  {/* Item 5 */}
                  <CarouselItem className="pl-2 md:pl-4 md:basis-1/3">
                    <div className="text-center space-y-6 group py-4">
                      <div className="mx-auto w-16 h-16 bg-gradient-to-br from-orange-100 to-orange-200 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg overflow-visible">
                        <Search className="w-8 h-8 text-orange-600 stroke-[1.5]" />
                      </div>
                      <div className="space-y-4">
                        <h3 className="text-xl font-bold text-slate-900 leading-tight">Built for future AI discovery beyond traditional SEO</h3>
                        <p className="text-slate-600 leading-relaxed">Preparing for the next generation of AI-powered search and discovery.</p>
                      </div>
                    </div>
                  </CarouselItem>
                  
                  {/* Item 6 */}
                  <CarouselItem className="pl-2 md:pl-4 md:basis-1/3">
                    <div className="text-center space-y-6 group py-4">
                      <div className="mx-auto w-16 h-16 bg-gradient-to-br from-teal-100 to-teal-200 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg overflow-visible">
                        <Sparkles className="w-8 h-8 text-teal-600 stroke-[1.5]" />
                      </div>
                      <div className="space-y-4">
                        <h3 className="text-xl font-bold text-slate-900 leading-tight">Direct platform connection</h3>
                        <p className="text-slate-600 leading-relaxed">Seamless integration with existing business tools and platforms.</p>
                      </div>
                    </div>
                  </CarouselItem>
                  
                  {/* Item 7 - P2P Marketplace */}
                  <CarouselItem className="pl-2 md:pl-4 md:basis-1/3">
                    <div className="text-center space-y-6 group py-4">
                      <div className="mx-auto w-16 h-16 bg-gradient-to-br from-pink-100 to-pink-200 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg overflow-visible">
                        <Users className="w-8 h-8 text-pink-600 stroke-[1.5]" />
                      </div>
                      <div className="space-y-4">
                        <h3 className="text-xl font-bold text-slate-900 leading-tight">Transact directly with no platform fees</h3>
                        <p className="text-slate-600 leading-relaxed">Like a peer-to-peer (P2P) marketplace — our goal is to get you found, and you guide your customer to your own checkout or form link.</p>
                      </div>
                    </div>
                  </CarouselItem>
                </CarouselContent>
              </Carousel>
            </div>
          </ResponsiveContainer>
        </section>

        {/* Pricing */}
        <section id="pricing" className="py-16 sm:py-24 bg-gradient-to-br from-slate-50 via-white to-blue-50/30 relative overflow-hidden">
          <div className="absolute inset-0 opacity-5">
            <div className="absolute top-32 left-1/3 w-96 h-96 bg-gradient-to-br from-blue-400/20 to-green-400/20 rounded-full blur-3xl"></div>
          </div>
          <ResponsiveContainer className="relative z-10">
            <div className="text-center mb-12">
              <ResponsiveHeading level={2} className="mb-4">
                Simple{" "}
                <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent font-bold">Pricing</span>
              </ResponsiveHeading>
              <ResponsiveParagraph size="lg" className="text-slate-600 max-w-2xl mx-auto">
                Start free, upgrade when you need more features.
              </ResponsiveParagraph>
            </div>
            
            <div className="grid lg:grid-cols-2 gap-8 max-w-4xl mx-auto">
                <Card className="bg-gradient-to-br from-white to-slate-50/50 hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                <CardContent className="p-8">
                  <h3 className="text-2xl font-bold text-slate-900 mb-2">Free</h3>
                  <div className="text-3xl font-bold text-slate-900 mb-6">$0<span className="text-lg font-normal text-slate-600">/month</span></div>
                  <div className="space-y-3 mb-8">
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span className="text-slate-700">Basic profile and link listings</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span className="text-slate-700">Persona searchable inside Aimeo AI</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span className="text-slate-700">Manual links</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span className="text-slate-700">Basic AI markdown</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span className="text-slate-700">Internal AI chatbot discovery</span>
                    </div>
                  </div>
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => window.open('/auth?mode=signup', '_blank')}
                  >
                    Sign up for free
                  </Button>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-purple-50/60 via-pink-50/40 to-purple-100/60 hover:shadow-lg transition-all duration-300 hover:-translate-y-1 relative border-purple-200/50">
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <Badge className="bg-gradient-to-r from-purple-600 to-pink-600 text-white text-sm sm:text-base px-4 py-1 sm:px-6 sm:py-2 shadow-lg whitespace-nowrap">
                    50% OFF Launch Sale
                  </Badge>
                </div>
                <CardContent className="p-8">
                  <h3 className="text-2xl font-bold text-slate-900 mb-2">Starter</h3>
                  <div className="text-3xl font-bold text-slate-900 mb-2">$7<span className="text-lg font-normal text-slate-600">/month</span></div>
                  <div className="text-sm text-slate-600 mb-6">Regular price $14/month</div>
                  <div className="space-y-3 mb-8">
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span className="text-slate-700">Everything in Free, plus Products, Services, Asks, Offers, and Projects listings</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span className="text-slate-700">All your listings searchable inside Aimeo AI</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span className="text-slate-700">Future OAuth Verification</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span className="text-slate-700">Rich markdown + schema for AI optimization</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span className="text-slate-700">Priority AI visibility with future external discovery readiness</span>
                    </div>
                  </div>
                  <Button 
                    className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                    onClick={() => window.open('/billing', '_blank')}
                  >
                    Subscribe to Starter
                  </Button>
                </CardContent>
              </Card>
            </div>
          </ResponsiveContainer>
        </section>

        {/* Journey/Phases */}
        <section className="py-16 sm:py-24 bg-gradient-to-br from-slate-50 via-white to-purple-50/20 relative overflow-hidden">
          <div className="absolute inset-0 opacity-5">
            <div className="absolute top-20 right-1/3 w-96 h-96 bg-gradient-to-br from-purple-400/20 to-blue-400/20 rounded-full blur-3xl"></div>
          </div>
          
          <ResponsiveContainer className="relative z-10">
            <div className="text-center mb-16">
              <ResponsiveHeading level={2} className="mb-6">
                Our Journey:{" "}
                <span className="text-purple-600 font-bold">Phases</span> of Aimeo
              </ResponsiveHeading>
              <ResponsiveParagraph size="lg" className="max-w-2xl mx-auto text-slate-600">
                We're building Aimeo in strategic phases to deliver maximum value at each step
              </ResponsiveParagraph>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
              {/* Phase 1 - Highlighted with gradient */}
              <Card className="bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-200/50 hover:shadow-lg transition-all duration-300 hover:-translate-y-1 relative overflow-hidden">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-full flex items-center justify-center">
                      <Rocket className="w-4 h-4 text-white" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                      Phase 1
                      <Badge className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs">ACTIVE</Badge>
                    </h3>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-start space-x-3">
                      <CheckCircle className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                      <span className="text-slate-700 text-sm font-medium leading-relaxed">AI Persona Pages</span>
                    </div>
                    <div className="flex items-start space-x-3">
                      <CheckCircle className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                      <span className="text-slate-700 text-sm font-medium leading-relaxed">Link + Profile Listings</span>
                    </div>
                    <div className="flex items-start space-x-3">
                      <CheckCircle className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                      <span className="text-slate-700 text-sm font-medium leading-relaxed">Markdown Pages for AI Readability</span>
                    </div>
                    <div className="flex items-start space-x-3">
                      <CheckCircle className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                      <span className="text-slate-700 text-sm font-medium leading-relaxed">Internal AI Chatbot Search</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-white to-blue-50/30 hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                      <Sparkles className="w-4 h-4 text-white" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                      Phase 2
                      <Badge variant="outline" className="border-blue-600 text-blue-600 text-xs">NEXT</Badge>
                    </h3>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-start space-x-3">
                      <div className="w-4 h-4 rounded-full border-2 border-blue-600 mt-0.5 flex-shrink-0"></div>
                      <span className="text-slate-700 text-sm font-medium leading-relaxed">OAuth Verification for Social Links</span>
                    </div>
                    <div className="flex items-start space-x-3">
                      <div className="w-4 h-4 rounded-full border-2 border-blue-600 mt-0.5 flex-shrink-0"></div>
                      <span className="text-slate-700 text-sm font-medium leading-relaxed">Richer AI-readable schema markup</span>
                    </div>
                    <div className="flex items-start space-x-3">
                      <div className="w-4 h-4 rounded-full border-2 border-blue-600 mt-0.5 flex-shrink-0"></div>
                      <span className="text-slate-700 text-sm font-medium leading-relaxed">Enhanced AI index prioritization</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-white to-slate-50/50 hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center">
                      <Cloud className="w-4 h-4 text-white" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900">Phase 3</h3>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-start space-x-3">
                      <div className="w-4 h-4 rounded-full border-2 border-purple-600 mt-0.5 flex-shrink-0"></div>
                      <span className="text-slate-700 text-sm font-medium leading-relaxed">Public API and AI Assistant Plugins</span>
                    </div>
                    <div className="flex items-start space-x-3">
                      <div className="w-4 h-4 rounded-full border-2 border-purple-600 mt-0.5 flex-shrink-0"></div>
                      <span className="text-slate-700 text-sm font-medium leading-relaxed">Indexing support for external AI agents like ChatGPT</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-white to-slate-50/50 hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-8 h-8 bg-orange-600 rounded-full flex items-center justify-center">
                      <Building2 className="w-4 h-4 text-white" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900">Phase 4</h3>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-start space-x-3">
                      <div className="w-4 h-4 rounded-full border-2 border-orange-600 mt-0.5 flex-shrink-0"></div>
                      <span className="text-slate-700 text-sm font-medium leading-relaxed">B2B and Pro Tools for recruitment, lead generation, and AI data feeds.</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </ResponsiveContainer>
        </section>

        {/* Final CTA */}
        <section className="py-16 sm:py-24">
          <ResponsiveContainer>
            <div className="text-center py-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-3xl text-white">
              <ResponsiveHeading level={2} className="mb-6 text-white">
                Ready to Take{" "}
                <span className="font-bold">Control?</span>
              </ResponsiveHeading>
              <ResponsiveParagraph size="lg" className="mb-8 text-white/90">
                Paste your main link below — we'll scan it and help you build your AI Persona instantly.
              </ResponsiveParagraph>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-lg mx-auto mb-6">
                <WebsiteInput onScrape={handleScrapeWebsite} isLoading={isLoading} />
              </div>
              
              {/* Early Adopter Component */}
              
            </div>
          </ResponsiveContainer>
        </section>
      </main>
      <LandingFooter />
    </ResponsiveLayout>;
};
export default AiMe;