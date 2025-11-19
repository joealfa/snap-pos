import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cn } from '@/lib/utils';

// Simplified variant system now that Tailwind is removed.
const VARIANT_STYLES: Record<string, string> = {
  default: 'btn',
  destructive: 'btn',
  outline: 'btn outline',
  secondary: 'btn outline',
  ghost: 'btn ghost',
  link: 'btn ghost',
};
const SIZE_STYLES: Record<string, React.CSSProperties> = {
  default: {},
  sm: { padding: '.5rem .75rem', fontSize: '.75rem' },
  lg: { padding: '.85rem 1.25rem', fontSize: '.95rem' },
  icon: { width: '2.25rem', height: '2.25rem', padding: 0 },
};

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof VARIANT_STYLES;
  size?: keyof typeof SIZE_STYLES;
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'default', size = 'default', asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        className={cn(VARIANT_STYLES[variant], className)}
        ref={ref}
        style={SIZE_STYLES[size]}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';

export { Button };
