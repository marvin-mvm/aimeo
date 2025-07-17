import { ResponsiveContainer } from "@/components/responsive/ResponsiveContainer";
import { ResponsiveHeading, ResponsiveParagraph } from "@/components/responsive/ResponsiveText";

export const EcomAbout = () => {
  return (
    <section className="py-16 sm:py-20 bg-white">
      <ResponsiveContainer>
        <div className="text-center max-w-4xl mx-auto space-y-8">
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-gradient-to-r from-slate-100 to-slate-50 border border-slate-200">
            <span className="text-sm font-medium text-slate-700">💡 What is Aimeo.ai?</span>
          </div>
          
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 leading-tight">
            A P2P social marketplace powered by{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">
              AI personas
            </span>
          </h2>
          
          <p className="text-lg sm:text-xl text-slate-600 leading-relaxed font-medium">
            Build trust, connect with the right people, and sell your products or services — all through verified, AI-generated personas that showcase your expertise and credibility.
          </p>
        </div>
      </ResponsiveContainer>
    </section>
  );
};