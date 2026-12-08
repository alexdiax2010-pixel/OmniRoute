import { redirect } from "next/navigation";

/** El catálogo ahora vive en el panel de la tienda. */
export default function Catalogo() {
  redirect("/panel/catalogo");
}
