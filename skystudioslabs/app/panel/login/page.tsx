import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/LoginForm";
import { enviarEnlacePortal } from "@/app/auth/acciones";
import { obtenerSesion } from "@/lib/auth";
import s from "../panel.module.css";

export const metadata = { title: "Entrar" };

export default async function LoginPanel({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const sesion = await obtenerSesion();
  if (sesion?.rol === "cliente") redirect("/panel");
  const { error } = await searchParams;
  return (
    <main className={s.login}>
      <h1 className={s.titulo}>
        Panel de tu <em>tienda</em>
      </h1>
      <p className={s.muted}>Escribe el correo de la tienda y te mandamos un enlace para entrar. Ahí registras ventas, ves tus números y actualizas el catálogo.</p>
      {error === "enlace" && (
        <p className={s.error} role="alert">
          El enlace no es válido o ya venció. Pide uno nuevo.
        </p>
      )}
      <LoginForm accion={enviarEnlacePortal} />
    </main>
  );
}
