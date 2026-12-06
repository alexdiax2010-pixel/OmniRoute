import type { Metadata } from "next";
import Link from "next/link";
import { PaginaLegal, Dato } from "@/components/legal/PaginaLegal";
import { SITIO, NUMEROS, formatoTelefono } from "@/config/sitio";
import { alternatesPara, compartirPara } from "@/lib/seo/metadata";

const TITULO = "Aviso de privacidad";
const DESC = "Cómo Sky Studios Labs recaba, usa y protege tus datos personales, y cómo ejercer tus derechos ARCO.";

export const metadata: Metadata = {
  title: TITULO,
  description: DESC,
  alternates: alternatesPara("/aviso-de-privacidad"),
  ...compartirPara("/aviso-de-privacidad", `${TITULO} | Sky Studios Labs`, DESC),
};

export default function AvisoPrivacidad() {
  const tels = NUMEROS.map(formatoTelefono).join(" o ");
  return (
    <PaginaLegal ceja="Legal" titulo="Aviso de privacidad integral">
      <p>
        Este aviso se emite conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares y su
        normativa aplicable en México.
      </p>

      <h2 className="t-title">1. Quién es responsable de tus datos</h2>
      <p>
        <strong>{SITIO.nombre}</strong> ({SITIO.dominio}), con domicilio en <Dato valor={SITIO.domicilio} />, es responsable
        del tratamiento de tus datos personales. Puedes contactarnos por WhatsApp o llamada al {tels}, o por correo a{" "}
        <Dato valor={SITIO.correo} />.
      </p>

      <h2 className="t-title">2. Qué datos recabamos</h2>
      <ul>
        <li>
          <strong>Cuando nos escribes o llenas el formulario:</strong> tu nombre, el nombre de tu negocio y tu número de
          WhatsApp.
        </li>
        <li>
          <strong>Si eres cliente:</strong> además, el correo con el que entras a tu portal, los datos de tu plan y las
          solicitudes de cambios (textos y fotos) que nos envías.
        </li>
        <li>
          <strong>Datos públicos de negocios:</strong> nombre, giro, dirección y teléfono que el propio negocio publica en
          fuentes abiertas (por ejemplo, su ficha de Google Maps), para ofrecerle nuestros servicios.
        </li>
        <li>
          <strong>Datos de navegación:</strong> estadísticas anónimas de visitas (páginas vistas, dispositivo, país). Para
          evitar envíos abusivos guardamos una huella cifrada de tu dirección IP, nunca la IP tal cual.
        </li>
      </ul>
      <p>No recabamos datos personales sensibles ni datos financieros: los pagos se acuerdan directamente contigo.</p>

      <h2 className="t-title">3. Para qué los usamos</h2>
      <p>
        <strong>Finalidades necesarias:</strong> responder a tu solicitud, preparar tu boceto y tu cotización, darte el
        servicio contratado (diseño, publicación, plan mensual y soporte) y atender tus cambios.
      </p>
      <p>
        <strong>Finalidades adicionales:</strong> enviarte por WhatsApp información de nuevos servicios y medir cómo se usa el
        sitio para mejorarlo. Si no quieres que usemos tus datos para estas finalidades, escríbenos y lo registramos; eso no
        afecta el servicio que nos pediste.
      </p>

      <h2 className="t-title">4. Con quién los compartimos</h2>
      <p>
        No vendemos ni rentamos tus datos. Los guardan y procesan, por cuenta nuestra, proveedores que nos dan servicios
        tecnológicos: alojamiento del sitio (Vercel), base de datos (Supabase), mensajería (WhatsApp) y, si se activa,
        estadísticas (Google Analytics). Solo los compartiríamos con autoridades cuando una ley lo exija.
      </p>

      <h2 className="t-title">5. Cookies y tecnologías similares</h2>
      <p>
        Las estadísticas básicas del sitio no usan cookies. Si activamos Google Analytics, te pediremos permiso con un aviso en
        pantalla antes de usar sus cookies; puedes rechazarlas y el sitio funciona igual. También puedes borrarlas o
        bloquearlas desde tu navegador.
      </p>

      <h2 className="t-title">6. Tus derechos (ARCO) y cómo ejercerlos</h2>
      <p>
        Puedes <strong>acceder</strong> a tus datos, <strong>rectificarlos</strong>, <strong>cancelarlos</strong> u{" "}
        <strong>oponerte</strong> a su uso, así como revocar tu consentimiento o pedir que no te contactemos. Envíanos tu
        solicitud por WhatsApp al {tels} o por correo a <Dato valor={SITIO.correo} /> con tu nombre, lo que pides y un medio
        para responderte. Te contestaremos en un máximo de 20 días hábiles.
      </p>
      <p>
        Si eres un negocio que recibió un mensaje nuestro y no quieres más contacto, basta con responder &ldquo;no&rdquo; o
        &ldquo;baja&rdquo; y te sacamos de nuestra lista.
      </p>

      <h2 className="t-title">7. Cuánto tiempo los guardamos</h2>
      <p>
        Mientras dure la relación contigo y el tiempo que exijan las leyes aplicables. Después los borramos o los dejamos
        anónimos.
      </p>

      <h2 className="t-title">8. Cambios a este aviso</h2>
      <p>
        Si cambiamos este aviso, publicaremos la versión nueva en esta misma página con su fecha. Consulta también nuestros{" "}
        <Link href="/terminos-y-condiciones">términos y condiciones</Link>.
      </p>
    </PaginaLegal>
  );
}
