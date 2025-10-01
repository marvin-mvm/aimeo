import { ResponsiveContainer } from "@/components/responsive/ResponsiveContainer";
export const EcomHeader = () => {
  return <header className="border-b border-slate-800/50 bg-slate-950/95 backdrop-blur-sm sticky top-0 z-50">
      <ResponsiveContainer className="py-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">
            <a href="/" className="hover:opacity-80 transition-opacity">
              <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                aimeo.ai
              </span>
            </a>
          </h1>
          
          
        </div>
      </ResponsiveContainer>
    </header>;
};