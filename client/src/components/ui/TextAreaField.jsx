import { cn } from "../../utils/cn";

export function TextAreaField({ label, error, className, ...props }) {
  return (
    <label className="block">
      <span className="field-label">{label}</span>
      <textarea
        className={cn(
          "field min-h-28 resize-y",
          error && "border-ember focus:ring-ember/10",
          className
        )}
        {...props}
      />
      {error ? <span className="mt-2 block text-xs font-medium text-ember">{error}</span> : null}
    </label>
  );
}

