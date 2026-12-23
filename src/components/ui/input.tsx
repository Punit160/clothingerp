import * as React from "react";
import { cn } from "@/lib/utils";

export const controlClass =
  "h-control w-full rounded-md border border-input bg-background px-3 text-erp text-foreground outline-none transition-colors duration-75 placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring disabled:bg-muted disabled:opacity-70 aria-[invalid=true]:border-destructive";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => <input ref={ref} className={cn(controlClass, className)} {...props} />,
);
Input.displayName = "Input";
