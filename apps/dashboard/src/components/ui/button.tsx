import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { Loader2 } from "lucide-react"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "relative inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40 disabled:shadow-none [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow hover:bg-primary/90",
        destructive:
          "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90",
        outline:
          "border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground",
        secondary:
          "bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-link underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-4 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-10 rounded-md px-8",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

type ButtonContentProps = {
  /** undefined = this button never loads, so no room is kept for a spinner */
  loading?: boolean
  children?: React.ReactNode
}

// Fast actions finish before this, so they never flash a spinner
const SPINNER_DELAY_MS = 400

function useDelayedFlag(on: boolean, delayMs: number) {
  const [shown, setShown] = React.useState(false)
  React.useEffect(() => {
    if (!on) {
      setShown(false)
      return
    }
    const timer = setTimeout(() => setShown(true), delayMs)
    return () => clearTimeout(timer)
  }, [on, delayMs])
  return shown
}

const Spinner = () => (
  <Loader2 className="animate-spin motion-reduce:animate-[spin_2s_linear_infinite]" aria-hidden />
)

/**
 * Loading shows a spinner next to the label, and the button never changes size:
 * - Leading icon (e.g. <Rocket /> Start): the spinner takes the icon's place.
 *   Icons are 16px, the same as the spinner.
 * - No icon: an invisible copy of "spinner + label" keeps the room for the
 *   spinner at all times, so the box is already sized for loading.
 */
export function ButtonContent({ loading, children }: ButtonContentProps) {
  const showSpinner = useDelayedFlag(Boolean(loading), SPINNER_DELAY_MS)

  if (loading === undefined) return <>{children}</>

  const parts = React.Children.toArray(children)
  const hasLeadingIcon = React.isValidElement(parts[0])

  if (hasLeadingIcon) {
    return <>{showSpinner ? [<Spinner key="spinner" />, ...parts.slice(1)] : children}</>
  }

  return (
    <span className="inline-grid">
      <span aria-hidden className="invisible col-start-1 row-start-1 inline-flex items-center gap-2">
        <Spinner />
        {children}
      </span>
      <span className="col-start-1 row-start-1 inline-flex items-center justify-center gap-2">
        {showSpinner && <Spinner />}
        {children}
      </span>
    </span>
  )
}

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
  loading?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, loading, disabled, children, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        // Loading is disabled too, but stays clearly visible (disabled alone fades to 40%)
        className={cn(buttonVariants({ variant, size }), loading && "disabled:opacity-80", className)}
        ref={ref}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        {...props}
      >
        {/* Slot takes exactly one child, so asChild buttons render as-is — they
            can still be disabled, but get no spinner. */}
        {asChild ? children : <ButtonContent loading={loading}>{children}</ButtonContent>}
      </Comp>
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
