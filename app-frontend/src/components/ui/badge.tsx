import * as React from 'react';
import { cn } from '@/lib/utils';

const VARIANT: Record<string, string> = {
  default: 'badge',
  secondary: 'badge',
  destructive: 'badge danger',
  outline: 'badge',
  success: 'badge success',
  warning: 'badge warning',
};

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: keyof typeof VARIANT;
}

function Badge({ className, variant = 'default', ...props }: BadgeProps) {
  return <div className={cn(VARIANT[variant], className)} {...props} />;
}

export { Badge };
