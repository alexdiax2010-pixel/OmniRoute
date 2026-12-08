import { redirect } from "next/navigation";
import { ClaveForm } from "@/components/panel/ClaveForm";
import { obtenerSesion } from "@/lib/auth";
import s from "../panel.module.css";

export const metadata = { title: "Entrar" };

export default async function LoginPanel() {
  const sesion = await obtenerSesion();
  if (sesion?.rol === "cliente") redirect("/panel");
  return (
    <main className={s.login}>
      <h1 className={s.titulo}>
        Panel de tu <em>tienda</em>
      </h1>
      <p className={s.muted}>Entra con el usuario y la contraseña de tu tienda. Ahí registras ventas, ves tus números y actualizas el catálogo.</p>
      <ClaveForm />
      <p className={s.muted}>¿Olvidaste la contraseña? Escríbenos por WhatsApp y te damos una nueva.</p>
    </main>
  );
}
