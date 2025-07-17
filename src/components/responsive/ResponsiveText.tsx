
import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface ResponsiveHeadingProps {
  children: ReactNode;
  level?: 1 | 2 | 3 | 4;
  className?: string;
  gradient?: boolean;
}

export const ResponsiveHeading = ({ 
  children, 
  level = 1, 
  className,
  gradient = false 
}: ResponsiveHeadingProps) => {
  const baseClasses = "font-bold leading-[1.2] tracking-tight";
  const gradientClasses = gradient 
    ? "text-transparent bg-clip-text bg-gradient-to-r from-slate-900 via-blue-900 to-purple-900"
    : "text-slate-900";

  const sizeClasses = {
    1: "text-4xl sm:text-4xl lg:text-5xl xl:text-6xl", // 20% bigger on mobile (was text-3xl, now text-4xl)
    2: "text-3xl sm:text-3xl lg:text-4xl xl:text-5xl", // 20% bigger on mobile (was text-2xl, now text-3xl)
    3: "text-xl sm:text-2xl lg:text-3xl",
    4: "text-lg sm:text-xl lg:text-2xl",
  };

  const Component = `h${level}` as keyof JSX.IntrinsicElements;

  return (
    <Component className={cn(baseClasses, gradientClasses, sizeClasses[level], className)}>
      {children}
    </Component>
  );
};

interface ResponsiveParagraphProps {
  children: ReactNode;
  size?: 'sm' | 'base' | 'lg' | 'xl';
  className?: string;
}

export const ResponsiveParagraph = ({ 
  children, 
  size = 'base',
  className 
}: ResponsiveParagraphProps) => {
  const sizeClasses = {
    sm: "text-sm sm:text-base",
    base: "text-base sm:text-lg",
    lg: "text-lg sm:text-xl",
    xl: "text-lg sm:text-2xl", // 10% smaller on mobile (was text-xl)
  };

  return (
    <p className={cn(
      "text-slate-600 font-medium leading-relaxed max-w-4xl mx-auto",
      sizeClasses[size],
      className
    )}>
      {children}
    </p>
  );
};
