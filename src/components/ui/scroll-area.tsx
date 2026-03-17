import type { HTMLAttributes } from 'react';
import { forwardRef } from 'react';
import { cn } from '@/lib/utils';

export const ScrollArea = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function ScrollArea(
  { className, ...props },
  ref,
) {
  return <div ref={ref} className={cn('overflow-auto', className)} {...props} />;
});
