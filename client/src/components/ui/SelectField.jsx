import { cn } from "../../utils/cn";

export function SelectField({ label, error, className, children, ...props }) {
  return (
    <label className="block">
      <span className="field-label">{label}</span>
      <select
        className={cn("field", error && "border-ember focus:ring-ember/10", className)}
        {...props}
      >
        {children}
      </select>
      {error ? <span className="mt-2 block text-xs font-medium text-ember">{error}</span> : null}
    </label>
  );
}

