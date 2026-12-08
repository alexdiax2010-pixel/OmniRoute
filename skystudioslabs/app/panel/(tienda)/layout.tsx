import { requerirTienda } from "@/lib/panel/tienda";
import { Pestanas } from "@/components/panel/Pestanas";
import s from "../panel.module.css";

export default async function TiendaLayout({ children }: { children: React.ReactNode }) {
  const t = await requerirTienda();
  return (
    <>
      <header className={s.top}>
        <div className={s.topIn}>
          <span className={s.marca}>
            {t.nombre} <span>· Panel</span>
          </span>
          <form action="/auth/salir" method="post">
            <input type="hidden" name="a" value="panel" />
            <button type="submit" className={s.salir}>
              Salir
            </button>
          </form>
        </div>
        <Pestanas />
      </header>
      <main className={s.main} id="contenido">
        {children}
      </main>
    </>
  );
}
