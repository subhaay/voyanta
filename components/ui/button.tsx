import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-[#bfa06e] text-white shadow-sm hover:bg-[#a8885a] focus-visible:ring-[#bfa06e] active:scale-[0.98]",
        destructive:
          "bg-red-500 text-white shadow-sm hover:bg-red-600 focus-visible:ring-red-500",
        outline:
          "border border-[#e2e8f0] bg-white text-slate-700 shadow-sm hover:bg-slate-50 hover:border-[#bfa06e] focus-visible:ring-[#bfa06e]",
        secondary:
          "bg-slate-100 text-slate-700 shadow-sm hover:bg-slate-200 focus-visible:ring-slate-500",
        ghost: "text-slate-700 hover:bg-slate-100 focus-visible:ring-slate-500",
        link: "text-[#bfa06e] underline-offset-4 hover:underline focus-visible:ring-[#bfa06e]",
        "dark-outline":
          "border border-white/20 text-white bg-white/5 hover:bg-white/10 backdrop-blur-sm",
        gold: "bg-gradient-to-r from-[#bfa06e] to-[#a8885a] text-white shadow-md hover:shadow-lg hover:from-[#cfba8f] hover:to-[#bfa06e] active:scale-[0.98]",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 rounded-lg px-3 text-xs",
        lg: "h-12 rounded-xl px-8 text-base",
        xl: "h-14 rounded-xl px-10 text-base font-semibold",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
