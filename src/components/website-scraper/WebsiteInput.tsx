import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ArrowRight, Loader2 } from 'lucide-react';
interface WebsiteInputProps {
  onScrape: (url: string) => Promise<void>;
  isLoading: boolean;
}
export const WebsiteInput = ({
  onScrape,
  isLoading
}: WebsiteInputProps) => {
  const [url, setUrl] = useState('');
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onScrape(url);
  };
  return <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-4 justify-center max-w-md mx-auto">
      <Input type="url" placeholder="Paste your website URL" value={url} onChange={e => setUrl(e.target.value)} className="w-[85%] sm:flex-1 mx-auto sm:mx-0 bg-white/80 backdrop-blur-sm border-slate-200" disabled={isLoading} />
      <Button type="submit" size="default" disabled={isLoading || !url.trim()} className="w-24 sm:w-auto mx-auto sm:mx-0 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-700 hover:via-purple-700 hover:to-pink-700 text-white border-none px-4 sm:px-6 py-3 text-base font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 text-center">
        {isLoading ? <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Analyzing...
          </> : <>
            Start
            <ArrowRight className="w-4 h-4 ml-2" />
          </>}
      </Button>
    </form>;
};