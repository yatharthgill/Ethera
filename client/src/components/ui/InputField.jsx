import { cn } from "../../utils/cn";

export function InputField({ label, error, className, ...props }) {
  return (
    <label className="block">
      <span className="field-label">{label}</span>
      <input className={cn("field", error && "border-ember focus:ring-ember/10", className)} {...props} />
      {error ? <span className="mt-2 block text-xs font-medium text-ember">{error}</span> : null}
    </label>
  );
}

