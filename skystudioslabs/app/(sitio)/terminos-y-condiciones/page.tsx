import type { Metadata } from "next";
import Link from "next/link";
import { PaginaLegal, Dato } from "@/components/legal/PaginaLegal";
import { SITIO, NUMEROS, formatoTelefono } from "@/config/sitio";
import { alternatesPara, compartirPara } from "@/lib/seo/metadata";

const TITULO = "Términos y condiciones";
const DESC = "Condiciones de uso del sitio y de los servicios de Sky Studios Labs: boceto gratis, cotización, plan mensual y propiedad.";

export const metadata: Metadata = {
  title: TITULO,
  description: DESC,
  alternates: alternatesPara("/terminos-y-condiciones"),
  ...compartirPara("/terminos-y-condiciones", `${TITULO} | Sky Studios Labs`, DESC),
};

export default function Terminos() {
  const tels = NUMEROS.map(formatoTelefono).join(" o ");
  return (
    <PaginaLegal ceja="Legal" titulo="Términos y condiciones">
      <p>
        Al usar {SITIO.dominio} o contratar los servicios de <strong>{SITIO.nombre}</strong> aceptas estos términos. Si no
        estás de acuerdo, por favor no uses el sitio.
      </p>

      <h2 className="t-title">1. Qué ofrecemos</h2>
      <p>
        Diseño y publicación de páginas web, alta y optimización en Google Maps, manejo de redes sociales, chatbots de WhatsApp
        y servicios relacionados para negocios en México, además de cursos. El alcance exacto de cada trabajo es el que
        acordamos contigo por escrito (WhatsApp o correo) antes de empezar.
      </p>

      <h2 className="t-title">2. Boceto gratis y cotización</h2>
      <ul>
        <li>El boceto es gratis y sin compromiso: verlo no te obliga a contratar.</li>
        <li>Antes de empezar te confirmamos el precio final; los precios publicados son de referencia.</li>
        <li>Los &ldquo;proyectos de muestra&rdquo; del sitio son conceptos de demostración de negocios ficticios.</li>
      </ul>

      <h2 className="t-title">3. Pagos y plan mensual</h2>
      <p>
        Las páginas se pagan en una sola exhibición según lo acordado. El plan mensual es opcional, se cobra cada mes y cubre lo
        que se indica en la cotización (por ejemplo, alojamiento, cambios menores y soporte por WhatsApp). Si dejas de pagar el
        plan, podemos pausar el sitio publicado en nuestra plataforma hasta que se regularice.
      </p>

      <h2 className="t-title">4. Tu contenido y la propiedad</h2>
      <ul>
        <li>
          Tú eres responsable de que los textos, fotos, logotipos y datos que nos envías sean tuyos o tengas permiso de usarlos.
        </li>
        <li>Tu marca, tus fotos y tu contenido siguen siendo tuyos.</li>
        <li>
          El diseño, el código y las herramientas que usamos para construir y operar tu sitio son de {SITIO.nombre}, salvo que
          acordemos otra cosa por escrito.
        </li>
      </ul>

      <h2 className="t-title">5. Resultados</h2>
      <p>
        Trabajamos para que tu negocio aparezca y se vea profesional, pero no podemos garantizar posiciones específicas en
        Google, número de visitas ni de ventas, porque dependen de terceros y del mercado.
      </p>

      <h2 className="t-title">6. Uso del sitio</h2>
      <p>
        No está permitido usar el sitio para enviar spam, intentar entrar a áreas privadas o afectar su funcionamiento. Podemos
        actualizar el contenido del sitio en cualquier momento.
      </p>

      <h2 className="t-title">7. Privacidad</h2>
      <p>
        El uso de tus datos personales se explica en nuestro <Link href="/aviso-de-privacidad">aviso de privacidad</Link>.
      </p>

      <h2 className="t-title">8. Ley aplicable y contacto</h2>
      <p>
        Estos términos se rigen por las leyes de los Estados Unidos Mexicanos. Para cualquier duda o aclaración escríbenos por
        WhatsApp al {tels} o a <Dato valor={SITIO.correo} />.
      </p>
    </PaginaLegal>
  );
}
