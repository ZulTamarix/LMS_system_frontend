import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
};

export default function EmptyRow({ children }: Props) {
  return (
    <li className="rounded-lg border border-dashed border-slate-200 py-8 text-center text-sm text-slate-500">
      {children}
    </li>
  );
}
