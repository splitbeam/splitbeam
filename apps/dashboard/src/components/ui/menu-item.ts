import { cva } from 'class-variance-authority';

/**
 * Rows in the ⋮ action menus.
 * destructive (Delete, Archive, Regenerate key): red text, and on hover or
 * keyboard focus the whole row turns solid red with white text.
 */
export const menuItemVariants = cva(
  'flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm outline-none transition-colors disabled:pointer-events-none disabled:opacity-60',
  {
    variants: {
      variant: {
        default: 'hover:bg-foreground/[0.06] focus-visible:bg-foreground/[0.06]',
        destructive:
          'text-destructive hover:bg-destructive-fill hover:text-white focus-visible:bg-destructive-fill focus-visible:text-white',
      },
    },
    defaultVariants: { variant: 'default' },
  }
);
