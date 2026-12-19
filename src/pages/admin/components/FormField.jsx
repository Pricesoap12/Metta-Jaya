/**
 * Reusable labelled form field for admin modals.
 *
 * Props:
 *   label    — string
 *   required — boolean
 *   children — input/select/textarea element
 *   hint     — optional help text
 */
export function FormField({ label, required, children, hint }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-neutral-300">
        {label}
        {required && <span className="text-red-400 ml-1">*</span>}
      </label>
      {children}
      {hint && <p className="text-xs text-neutral-500">{hint}</p>}
    </div>
  );
}

// ── Shared input / textarea / select style helpers ────────────────────────────

export const inputCls =
  'w-full bg-neutral-700/50 border border-neutral-600 rounded-lg px-3 py-2 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition';

export const selectCls =
  'w-full bg-neutral-700/50 border border-neutral-600 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition appearance-none';

export const textareaCls =
  'w-full bg-neutral-700/50 border border-neutral-600 rounded-lg px-3 py-2 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition resize-none';
