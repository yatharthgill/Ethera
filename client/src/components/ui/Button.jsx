import { cn } from "../../utils/cn";

const variants = {
  primary: "bg-ink text-white hover:bg-slate-800",
  secondary: "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50",
  accent: "bg-tide text-white hover:bg-teal-700",
  danger: "bg-ember text-white hover:bg-orange-700",
  ghost: "bg-transparent text-slate-600 hover:bg-slate-100"
};

export function Button({
  children,
  className,
  disabled,
  type = "button",
  variant = "primary",
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={cn(
        "inline-flex items-center justify-center rounded-2xl px-4 py-2.5 text-sm font-semibold transition focus:outline-none focus:ring-4 focus:ring-slate-200 disabled:cursor-not-allowed disabled:opacity-60",
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

