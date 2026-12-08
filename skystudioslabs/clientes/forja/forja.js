/* PUNTO CLUB — movimiento (vanilla, sin dependencias). Mismo lenguaje que skystudioslabs.com:
   intro, títulos palabra por palabra, revelados, cinta infinita que se arrastra con impulso,
   parallax, botones magnéticos y cursor con etiqueta. */
(function () {
  'use strict';
  var d = document.documentElement;
  var reduce = false;
  try { reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  var punteroFino = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- Intro ---------- */
  function cerrarIntro() {
    if (!d.classList.contains('intro-on') || d.classList.contains('intro-sale')) return;
    d.classList.add('intro-sale');
    try { sessionStorage.setItem('forja-intro', '1'); } catch (e) {}
    setTimeout(function () { d.classList.remove('intro-on', 'intro-sale'); }, 720);
  }
  if (d.classList.contains('intro-on')) {
    if (window.__introT) clearTimeout(window.__introT);
    setTimeout(cerrarIntro, 2200);
    ['click', 'wheel', 'keydown', 'touchstart'].forEach(function (ev) { window.addEventListener(ev, cerrarIntro, { once: true, passive: true }); });
  }

  /* ---------- Catálogo real (lo inyecta el servidor desde el panel del cliente) ---------- */
  (function () {
    var datos = document.getElementById('sky-catalogo');
    var lista = document.querySelector('[data-productos]');
    if (!datos || !lista) return;
    var items;
    try { items = JSON.parse(datos.textContent || '[]'); } catch (e) { return; }
    if (!Array.isArray(items) || !items.length) return;
    var NOMBRE = { sport: 'Sport', lifestyle: 'Lifestyle' };
    function precio(n) {
      try { return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }).format(n); } catch (e) { return '$' + n; }
    }
    function el(tag, clase, texto) {
      var n = document.createElement(tag);
      if (clase) n.className = clase;
      if (texto != null) n.textContent = texto;
      return n;
    }
    var frag = document.createDocumentFragment();
    items.forEach(function (p) {
      if (!p || typeof p.nombre !== 'string') return;
      var linea = p.linea === 'lifestyle' ? 'lifestyle' : 'sport';
      var li = el('li', 'producto revelar');
      li.setAttribute('data-tipo', linea);
      var a = el('a', 'producto-foto');
      a.href = '#comprar';
      a.setAttribute('data-cursor', 'Pedir');
      var foto = typeof p.foto === 'string' ? p.foto : '';
      if (/^https?:\/\//.test(foto) || /^\/[^/]/.test(foto)) {
        var img = el('img');
        img.src = foto; img.alt = p.nombre; img.loading = 'lazy'; img.width = 900; img.height = 900;
        a.appendChild(img);
      } else {
        a.appendChild(el('span', 'producto-sinfoto', p.marca || 'PUNTO CLUB'));
      }
      a.appendChild(el('span', 'etiqueta', NOMBRE[linea]));
      li.appendChild(a);
      var info = el('div', 'producto-info');
      if (p.marca) info.appendChild(el('p', 'producto-marca', p.marca));
      info.appendChild(el('h3', null, p.nombre));
      if (typeof p.precio === 'number') {
        info.appendChild(el('p', 'precio precio-real', precio(p.precio)));
      } else {
        info.appendChild(el('p', 'precio pendiente', 'Precio por confirmar'));
      }
      var tallas = Array.isArray(p.tallas) ? p.tallas.filter(function (t) { return typeof t === 'string'; }) : [];
      if (tallas.length) info.appendChild(el('p', 'producto-tallas', 'Tallas: ' + tallas.join(' · ')));
      var bt = el('button', 'producto-talla', '¿Qué talla soy?');
      bt.type = 'button';
      bt.setAttribute('data-abrir-talla', '');
      if (tallas.length) bt.setAttribute('data-tallas', tallas.join(','));
      info.appendChild(bt);
      li.appendChild(info);
      frag.appendChild(li);
    });
    if (!frag.childNodes.length) return;
    lista.innerHTML = '';
    lista.appendChild(frag);
    var nota = document.querySelector('[data-nota-catalogo]');
    if (nota) nota.textContent = 'Pregunta por existencias y tallas por WhatsApp: te confirmamos al momento.';
  })();

  /* ---------- Títulos palabra por palabra ---------- */
  document.querySelectorAll('[data-palabras]').forEach(function (el) {
    var i = 0;
    (function partir(nodo) {
      Array.prototype.slice.call(nodo.childNodes).forEach(function (h) {
        if (h.nodeType === 3) {
          var frag = document.createDocumentFragment();
          h.textContent.split(/(\s+)/).forEach(function (w) {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
            var s = document.createElement('span');
            s.className = 'palabra';
            s.style.setProperty('--i', i++);
            s.appendChild(document.createElement('span')).textContent = w;
            frag.appendChild(s);
          });
          h.parentNode.replaceChild(frag, h);
        } else if (h.nodeType === 1) partir(h);
      });
    })(el);
  });

  /* ---------- Revelado ---------- */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 }) : null;
  document.querySelectorAll('.revelar, [data-palabras]').forEach(function (el) {
    if (!io) { el.classList.add('visto'); return; }
    var p = el.parentNode;
    if (p && (p.classList.contains('productos') || p.classList.contains('fits') || p.classList.contains('pasos') || p.classList.contains('mundos-rejilla'))) {
      el.style.setProperty('--d', (Array.prototype.indexOf.call(p.children, el) * 110) + 'ms');
    }
    io.observe(el);
  });

  /* ---------- Cinta infinita con arrastre e impulso ---------- */
  document.querySelectorAll('[data-franja]').forEach(function (zona) {
    var pista = zona.firstElementChild;
    if (!pista) return;
    pista.innerHTML += pista.innerHTML + pista.innerHTML;
    var sentido = Number(zona.getAttribute('data-sentido')) || 1;
    var segundos = Number(zona.getAttribute('data-segundos')) || 40;
    var x = 0, tercio = 0, vel = 0, arr = false, movio = false, x0 = 0, ux = 0, ut = 0, id = null, extra = 0, uy = window.scrollY;
    function medir() { tercio = pista.scrollWidth / 3; }
    medir(); window.addEventListener('resize', medir);
    function envolver() { if (tercio) { while (x <= -tercio) x += tercio; while (x > 0) x -= tercio; } }
    zona.addEventListener('pointerdown', function (e) { arr = true; movio = false; x0 = ux = e.clientX; ut = performance.now(); vel = 0; id = e.pointerId; });
    zona.addEventListener('pointermove', function (e) {
      if (!arr || e.pointerId !== id) return;
      if (!movio && Math.abs(e.clientX - x0) > 6) { movio = true; try { zona.setPointerCapture(id); } catch (er) {} zona.classList.add('arrastrando'); }
      if (!movio) return;
      var t = performance.now(), dx = e.clientX - ux;
      x += dx; envolver(); vel = dx / Math.max(1, t - ut) * 16; ux = e.clientX; ut = t;
    });
    function soltar() { if (!arr) return; arr = false; zona.classList.remove('arrastrando'); vel = Math.max(-90, Math.min(90, vel * 1.8)); }
    zona.addEventListener('pointerup', soltar);
    zona.addEventListener('pointercancel', soltar);
    (function cuadro() {
      if (!arr) {
        var y = window.scrollY, dy = y - uy; uy = y;
        if (!reduce) extra = extra * 0.9 + Math.abs(dy) * 0.1;
        x -= (tercio / (segundos * 60)) * (reduce ? 0.5 : 1) * sentido + extra * sentido - vel;
        vel *= 0.95; if (Math.abs(vel) < 0.05) vel = 0;
        envolver();
      }
      pista.style.transform = 'translate3d(' + x.toFixed(2) + 'px,0,0)';
      requestAnimationFrame(cuadro);
    })();
  });

  /* ---------- Parallax ---------- */
  var imgs = Array.prototype.slice.call(document.querySelectorAll('[data-parallax] img'));
  if (!reduce && imgs.length) {
    var pend = 0;
    var mover = function () {
      pend = 0;
      var vh = window.innerHeight;
      imgs.forEach(function (img) {
        var r = img.parentNode.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        img.style.transform = 'translate3d(0,' + (window.scrollY * 0.18).toFixed(1) + 'px,0) scale(1.12)';
      });
    };
    window.addEventListener('scroll', function () { if (!pend) pend = requestAnimationFrame(mover); }, { passive: true });
    mover();
  }

  /* ---------- Filtros de la colección ---------- */
  var botones = Array.prototype.slice.call(document.querySelectorAll('[data-filtro]'));
  var productos = Array.prototype.slice.call(document.querySelectorAll('[data-productos] .producto'));
  function filtrar(f) {
    botones.forEach(function (b) { var on = b.getAttribute('data-filtro') === f; b.classList.toggle('activo', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    productos.forEach(function (p) {
      var tipos = (p.getAttribute('data-tipo') || '').split(' ');
      var ver = f === 'todo' || tipos.indexOf(f) !== -1;
      p.classList.toggle('oculto', !ver);
      if (ver) p.classList.add('visto');
    });
  }
  botones.forEach(function (b) { b.addEventListener('click', function () { filtrar(b.getAttribute('data-filtro')); }); });
  document.querySelectorAll('[data-filtro-ir]').forEach(function (a) {
    a.addEventListener('click', function () { filtrar(a.getAttribute('data-filtro-ir')); });
  });

  /* ---------- Calculadora de talla (guía orientativa) ---------- */
  (function () {
    var est = document.getElementById('calc-est');
    var peso = document.getElementById('calc-peso');
    var salida = document.getElementById('calc-talla');
    if (!est || !peso || !salida) return;
    var TALLAS = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
    var LIM_EST = [163, 171, 178, 184, 190];   // cm: límite superior de XS..XL
    var LIM_PESO = [57, 66, 76, 87, 99];       // kg
    var NOMBRE_FIT = { ajustado: 'corte ajustado', regular: 'corte regular', oversize: 'corte oversize' };
    var expl = document.getElementById('calc-expl');
    var vEst = document.getElementById('calc-est-v');
    var vPeso = document.getElementById('calc-peso-v');
    var filas = document.querySelectorAll('.calc-tabla tbody tr');
    var previa = '';
    function indice(valor, limites) {
      for (var i = 0; i < limites.length; i++) if (valor <= limites[i]) return i;
      return limites.length;
    }
    function relleno(r) { r.style.setProperty('--p', ((r.value - r.min) / (r.max - r.min) * 100) + '%'); }
    var calcular = function () {
      var cm = +est.value, kg = +peso.value;
      var fitEl = document.querySelector('input[name="calc-fit"]:checked');
      var fit = fitEl ? fitEl.value : 'regular';
      var iE = indice(cm, LIM_EST), iP = indice(kg, LIM_PESO);
      // El peso define el ancho (pecho y cintura); la estatura, el largo. Si difieren por 1, gana la mayor.
      var base = Math.abs(iE - iP) >= 2 ? Math.round((iP * 2 + iE) / 3) : Math.max(iE, iP);
      var i = Math.min(TALLAS.length - 1, base + (fit === 'oversize' ? 1 : 0));
      var t = TALLAS[i];
      vEst.textContent = cm + ' cm';
      vPeso.textContent = kg + ' kg';
      relleno(est); relleno(peso);
      if (t !== previa) {
        salida.textContent = t;
        salida.classList.remove('cambia'); void salida.offsetWidth; salida.classList.add('cambia');
        previa = t;
      }
      var nota = 'Talla ' + t + ' en ' + NOMBRE_FIT[fit] + '.';
      if (fit === 'oversize') nota += ' Subimos una talla para que te quede holgada.';
      else if (fit === 'ajustado') nota += ' Si te gusta muy pegado o estás entre dos tallas, toma la menor.';
      else if (Math.abs(iE - iP) >= 1) nota += ' Estás entre dos tallas: si te gusta con más espacio, toma la mayor.';
      expl.textContent = nota;
      Array.prototype.forEach.call(filas, function (f) { f.classList.toggle('activa', f.getAttribute('data-talla') === t); });
    }
    // Tallas en que viene el producto abierto (del catálogo real); vacío = no sabemos.
    var disp = document.getElementById('calc-disp');
    var prod = document.getElementById('calc-prod');
    var tallasModelo = [];
    function disponibilidad(t) {
      if (!disp) return;
      if (!tallasModelo.length) { disp.hidden = true; return; }
      disp.hidden = false;
      var hay = tallasModelo.indexOf(t) >= 0;
      disp.classList.toggle('falta', !hay);
      disp.textContent = (hay ? 'Este modelo sí viene en ' + t + '.' : 'Este modelo no se maneja en ' + t + '. Pregúntanos por una alternativa.') +
        ' Tallas del modelo: ' + tallasModelo.join(' · ') + '.';
    }
    var calcularBase = calcular;
    calcular = function () { calcularBase(); disponibilidad(salida.textContent); };
    est.addEventListener('input', calcular);
    peso.addEventListener('input', calcular);
    document.querySelectorAll('input[name="calc-fit"]').forEach(function (r) { r.addEventListener('change', calcular); });
    calcular();

    /* Ventana: se abre desde el botón de cada producto */
    var dlg = document.getElementById('tu-talla');
    if (!dlg) return;
    var origen = null;
    function cerrar() { if (dlg.open) dlg.close(); }
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-abrir-talla]');
      if (!b) return;
      e.preventDefault();
      origen = b;
      var card = b.closest('.producto');
      var h = card && card.querySelector('h3');
      if (prod) { prod.hidden = !h; prod.textContent = h ? 'Para: ' + h.textContent : ''; }
      tallasModelo = (b.getAttribute('data-tallas') || '').split(',').filter(Boolean).map(function (t) { return t.trim().toUpperCase(); });
      calcular();
      if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
      document.documentElement.classList.add('sin-scroll');
    });
    dlg.addEventListener('close', function () {
      document.documentElement.classList.remove('sin-scroll');
      if (origen && origen.focus) origen.focus();
    });
    dlg.addEventListener('click', function (e) {
      if (e.target === dlg || (e.target.closest && e.target.closest('[data-cerrar-talla]'))) cerrar();
    });
    var cta = document.getElementById('calc-cta');
    if (cta) cta.addEventListener('click', function () { origen = null; cerrar(); });
  })();

  /* ---------- Magnéticos ---------- */
  if (!reduce && punteroFino) {
    document.querySelectorAll('.iman').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * 0.22).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1) + 'px)';
      });
      b.addEventListener('pointerleave', function () { b.style.transform = ''; });
    });
  }

  /* ---------- Cursor con etiqueta ---------- */
  var cursor = document.querySelector('.cursor');
  if (cursor && punteroFino) {
    var etiqueta = cursor.firstElementChild, cx = 0, cy = 0, tx = 0, ty = 0;
    window.addEventListener('pointermove', function (e) { tx = e.clientX; ty = e.clientY; }, { passive: true });
    (function seguir() {
      cx += (tx - cx) * (reduce ? 1 : 0.2); cy += (ty - cy) * (reduce ? 1 : 0.2);
      cursor.style.transform = 'translate(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px) translate(-50%,-50%)';
      requestAnimationFrame(seguir);
    })();
    document.querySelectorAll('[data-cursor]').forEach(function (el) {
      el.addEventListener('pointerenter', function () { etiqueta.textContent = el.getAttribute('data-cursor'); cursor.classList.add('activo'); });
      el.addEventListener('pointerleave', function () { cursor.classList.remove('activo'); });
    });
  }

  /* ---------- Nav: sólida al bajar, se esconde al bajar rápido y vuelve al subir ---------- */
  var nav = document.querySelector('[data-nav]');
  if (nav) {
    var ultimo = window.scrollY;
    var marcar = function () {
      var y = window.scrollY;
      nav.classList.toggle('solida', y > 40);
      nav.classList.toggle('oculta', y > 400 && y > ultimo + 4);
      if (y < ultimo - 4) nav.classList.remove('oculta');
      ultimo = y;
    };
    window.addEventListener('scroll', marcar, { passive: true });
    marcar();
  }
})();
