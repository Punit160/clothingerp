import * as React from "react";
import { controlClass } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export const Select = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, ...props }, ref) => <select ref={ref} className={cn(controlClass, "pr-6", className)} {...props} />,
);
Select.displayName = "Select";
