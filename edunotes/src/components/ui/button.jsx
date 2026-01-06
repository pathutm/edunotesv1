import * as React from "react"
import { cn } from "@/lib/utils"

const Button = React.forwardRef(({ className, variant = "default", size = "default", asChild, ...props }, ref) => {
  const Comp = asChild ? React.Fragment : "button"
  const buttonClassName = cn(
    "inline-flex items-center justify-center rounded-lg font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
    variant === "default" && "bg-slate-900 text-white hover:bg-slate-800",
    variant === "outline" && "border border-slate-300 bg-white hover:bg-slate-50",
    variant === "ghost" && "hover:bg-slate-100",
    size === "default" && "h-10 px-4 py-2",
    size === "sm" && "h-9 px-3 text-sm",
    size === "lg" && "h-11 px-8",
    size === "icon" && "h-10 w-10",
    className
  )

  if (asChild) {
    return React.cloneElement(props.children, { className: buttonClassName, ref })
  }

  return (
    <Comp
      className={buttonClassName}
      ref={ref}
      {...props}
    />
  )
})
Button.displayName = "Button"

export { Button }

