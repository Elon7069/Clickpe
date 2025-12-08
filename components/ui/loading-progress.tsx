'use client';

import { useEffect, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

export function LoadingBar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Set loading state when navigation starts
    setIsLoading(true);
    setProgress(0);
    
    // Fast progress to 70%
    const progressTimer = setTimeout(() => setProgress(70), 100);
    
    // Complete progress quickly
    const completeTimer = setTimeout(() => {
      setProgress(100);
      // Hide after completion animation
      setTimeout(() => {
        setIsLoading(false);
        setProgress(0);
      }, 150);
    }, 250);

    return () => {
      clearTimeout(progressTimer);
      clearTimeout(completeTimer);
    };
  }, [pathname, searchParams]);

  if (!isLoading) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-[100] h-0.5 bg-primary/10">
      <div 
        className="h-full bg-primary transition-all duration-200 ease-out shadow-sm shadow-primary/50"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

