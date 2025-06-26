
import { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { containers } from '@/utils/breakpoints';

interface ResponsiveContainerProps {
  children: ReactNode;
  variant?: keyof typeof containers;
  className?: string;
}

export const ResponsiveContainer = ({ 
  children, 
  variant = 'full',
  className 
}: ResponsiveContainerProps) => {
  return (
    <div className={cn(containers[variant], className)}>
      {children}
    </div>
  );
};

// Specific container components for common use cases
export const PageContainer = ({ children, className }: { children: ReactNode; className?: string }) => (
  <ResponsiveContainer variant="full" className={cn("py-4 sm:py-6 lg:py-8", className)}>
    {children}
  </ResponsiveContainer>
);

export const ContentContainer = ({ children, className }: { children: ReactNode; className?: string }) => (
  <ResponsiveContainer variant="full" className={cn("space-y-6 sm:space-y-8 lg:space-y-12", className)}>
    {children}
  </ResponsiveContainer>
);
