import type { InputHTMLAttributes, ReactNode } from "react";

export function AdminInput({
  label,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & {
  label: string;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-bold text-black/70">{label}</span>
      <input
        {...props}
        placeholder={props.placeholder || label}
        className="h-14 w-full rounded-2xl border border-black/15 bg-white/70 px-4 text-base text-black shadow-inner outline-none transition focus:border-black focus:bg-white placeholder:text-black/50 placeholder:font-normal"
      />
    </label>
  );
}

export function AdminButton({
  children,
  pending
}: {
  children: ReactNode;
  pending: boolean;
}) {
  return (
    <div className="flex justify-center mt-2">
      <button
        type="submit"
        disabled={pending}
        className="h-12 px-5 font-[Arial,sans-serif] text-base font-normal text-red-600 bg-transparent transition-all duration-300 hover:opacity-60 hover:scale-105 disabled:cursor-wait disabled:opacity-50"
      >
        {pending ? "Saving..." : children}
      </button>
    </div>
  );
}
