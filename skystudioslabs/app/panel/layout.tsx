import type { Metadata } from "next";
import s from "./panel.module.css";

export const metadata: Metadata = {
  title: { default: "Panel", template: "%s · Panel" },
  robots: { index: false, follow: false },
};

/** Panel de la tienda del cliente: va con SU marca, sin la de Sky Studios. */
export default function PanelRaiz({ children }: { children: React.ReactNode }) {
  return <div className={s.shell}>{children}</div>;
}
