
import { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { ResponsiveContainer } from './ResponsiveContainer';

interface ResponsiveLayoutProps {
  children: ReactNode;
  className?: string;
}

export const ResponsiveLayout = ({ children, className }: ResponsiveLayoutProps) => {
  return (
    <div className={cn("min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100", className)}>
      {children}
    </div>
  );
};

interface ResponsiveMainProps {
  children: ReactNode;
  className?: string;
}

export const ResponsiveMain = ({ children, className }: ResponsiveMainProps) => {
  return (
    <main className={cn("flex-1", className)}>
      <ResponsiveContainer className="py-6 sm:py-8 lg:py-12 space-y-6 sm:space-y-8 lg:space-y-12">
        {children}
      </ResponsiveContainer>
    </main>
  );
};

// Page section component with consistent spacing
interface ResponsiveSectionProps {
  children: ReactNode;
  className?: string;
  spacing?: 'tight' | 'normal' | 'loose';
}

export const ResponsiveSection = ({ 
  children, 
  className, 
  spacing = 'normal' 
}: ResponsiveSectionProps) => {
  const spacingClasses = {
    tight: 'space-y-4 sm:space-y-6',
    normal: 'space-y-6 sm:space-y-8 lg:space-y-12',
    loose: 'space-y-8 sm:space-y-12 lg:space-y-16',
  };

  return (
    <section className={cn(spacingClasses[spacing], className)}>
      {children}
    </section>
  );
};
