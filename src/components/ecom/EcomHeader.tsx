import { ResponsiveContainer } from "@/components/responsive/ResponsiveContainer";
export const EcomHeader = () => {
  return <header className="border-b border-slate-200/50 bg-white/95 backdrop-blur-sm sticky top-0 z-50 shadow-sm">
      <ResponsiveContainer className="py-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">
            <a href="/" className="hover:opacity-80 transition-opacity">
              <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                aimeo.ai
              </span>
            </a>
          </h1>
          
          
        </div>
      </ResponsiveContainer>
    </header>;
};