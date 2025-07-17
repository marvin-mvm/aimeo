import { ResponsiveContainer } from "@/components/responsive/ResponsiveContainer";
import { ResponsiveHeading, ResponsiveParagraph } from "@/components/responsive/ResponsiveText";

export const LandingVideo = () => {
  return (
    <section className="py-16 lg:py-24 bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900">
      <ResponsiveContainer>
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <ResponsiveHeading level={2} className="mb-4 text-white">
              See Aimeo.ai in Action
            </ResponsiveHeading>
            <ResponsiveParagraph className="text-blue-100 max-w-2xl mx-auto">
              Watch how our AI-powered platform connects people, builds trust, and creates opportunities
            </ResponsiveParagraph>
          </div>

          <div className="relative">
            {/* Video container with elegant styling */}
            <div className="relative bg-white/10 backdrop-blur-sm rounded-2xl p-2 shadow-2xl">
              <div className="relative overflow-hidden rounded-xl shadow-inner">
                <div style={{padding:"53.68% 0 0 0", position:"relative"}}>
                  <iframe 
                    src="https://player.vimeo.com/video/1099226393?title=0&byline=0&portrait=0&badge=0&autopause=0&player_id=0&app_id=58479" 
                    frameBorder="0" 
                    allow="autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media; web-share" 
                    style={{position:"absolute", top:0, left:0, width:"100%", height:"100%"}} 
                    title="Week3 Lovable Shipped Update Report"
                    className="rounded-xl"
                  />
                </div>
              </div>
            </div>
            
            {/* Decorative elements */}
            <div className="absolute -top-4 -left-4 w-8 h-8 bg-blue-400/20 rounded-full blur-sm"></div>
            <div className="absolute -bottom-6 -right-6 w-12 h-12 bg-purple-400/20 rounded-full blur-sm"></div>
            <div className="absolute top-1/2 -left-8 w-6 h-6 bg-indigo-400/30 rounded-full blur-sm"></div>
          </div>
        </div>
      </ResponsiveContainer>
      
      <script src="https://player.vimeo.com/api/player.js"></script>
    </section>
  );
};