/* YŌKA — movimiento (vanilla, sin dependencias).
   Mismo lenguaje de movimiento que skystudioslabs.com: franjas infinitas que se arrastran con el
   dedo y salen disparadas, títulos que aparecen palabra por palabra, revelados al hacer scroll,
   botones magnéticos y partículas. Con "reducir movimiento" las franjas siguen, más lentas. */
(function () {
  'use strict';
  var d = document.documentElement;
  var reduce = false;
  try { reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  /* ---------- Sabores (del reel oficial: nombre y colores de cada PushRoll) ---------- */
  var SABORES = [
    { n: 'Osaka', fondo: '#c9d3f5', rollo: '#d8352a', relleno: '#f6c445' },
    { n: 'Yōka', fondo: '#f7d6dc', rollo: '#d99a3a', relleno: '#f3e3b0' },
    { n: 'Sakura', fondo: '#f7efb8', rollo: '#ef7fa6', relleno: '#2b2b2b' },
    { n: 'Mekishiko', fondo: '#cdeedd', rollo: '#c9852f', relleno: '#f3c645' },
    { n: 'Nara', fondo: '#ddd3f2', rollo: '#6dbb4a', relleno: '#f0d79a' },
    { n: 'Kioto', fondo: '#cfe8f5', rollo: '#efece4', relleno: '#f4c63d', ajonjoli: true },
    { n: 'Flaming', fondo: '#f9d5d2', rollo: '#e0432b', relleno: '#f6c445' },
    { n: 'Fuji', fondo: '#cdeee6', rollo: '#f5f3ec', relleno: '#f6b93b' },
    { n: 'Tokio', fondo: '#e2d5f1', rollo: '#1f1f1f', relleno: '#f08c6b' },
    { n: 'Shibuya', fondo: '#fbd9c6', rollo: '#f6f3ec', relleno: '#e9a64a' }
  ];

  function tuboHTML(s) {
    return '<div class="tubo tubo-chico" style="--rollo:' + s.rollo + ';--relleno:' + s.relleno + '">' +
      '<div class="tubo-rollo' + (s.ajonjoli ? ' ajonjoli' : '') + '"><span class="rollo-capa"></span></div>' +
      '<div class="tubo-cuerpo"><span class="tubo-marca">YŌKA</span><span class="tubo-vert">PUSHROLL</span></div>' +
      '<div class="tubo-palo"></div></div>';
  }

  var lista = document.querySelector('[data-sabores]');
  if (lista) {
    var html = '';
    SABORES.forEach(function (s, i) {
      html += '<li class="sabor" style="--fondo:' + s.fondo + '">' +
        '<button type="button" class="sabor-btn" aria-label="' + s.n + ' Roll: toca para verlo subir">' +
        '<span class="sabor-num">' + String(i + 1).padStart(2, '0') + '</span>' +
        '<span class="sabor-nombre">' + s.n + ' Roll</span>' + tuboHTML(s) + '</button></li>';
    });
    lista.innerHTML = html;
  }
  var textoSabores = document.querySelector('[data-lista-sabores]');
  if (textoSabores) textoSabores.textContent = SABORES.map(function (s) { return s.n; }).join(' · ');

  /* ---------- Intro ---------- */
  function cerrarIntro() {
    if (!d.classList.contains('intro-on')) return;
    d.classList.add('intro-sale');
    try { sessionStorage.setItem('yoka-intro', '1'); } catch (e) {}
    setTimeout(function () { d.classList.remove('intro-on', 'intro-sale'); }, 650);
  }
  if (d.classList.contains('intro-on')) {
    if (window.__introT) clearTimeout(window.__introT);
    setTimeout(cerrarIntro, 2300);
    var intro = document.querySelector('.intro');
    if (intro) intro.addEventListener('click', cerrarIntro);
    ['wheel', 'keydown', 'touchstart'].forEach(function (ev) { window.addEventListener(ev, cerrarIntro, { once: true, passive: true }); });
  }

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
            s.innerHTML = '<span></span>';
            s.firstChild.textContent = w;
            frag.appendChild(s);
          });
          h.parentNode.replaceChild(frag, h);
        } else if (h.nodeType === 1) partir(h);
      });
    })(el);
  });

  /* ---------- Revelado al entrar en pantalla ---------- */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 }) : null;
  document.querySelectorAll('.revelar, [data-palabras], .paso, [data-armar]').forEach(function (el, i) {
    if (!io) { el.classList.add('visto'); return; }
    if (el.classList.contains('paso')) el.style.setProperty('--d', (Array.prototype.indexOf.call(el.parentNode.children, el) * 120) + 'ms');
    io.observe(el);
  });

  /* ---------- Franjas infinitas: arrastre con impulso ---------- */
  function franja(zona) {
    var pista = zona.firstElementChild;
    if (!pista) return;
    // Duplicar el contenido para el bucle sin costura.
    var copia = pista.innerHTML;
    pista.innerHTML = copia + copia;
    Array.prototype.slice.call(pista.children, pista.children.length / 2).forEach(function (n) {
      n.setAttribute('aria-hidden', 'true');
      n.querySelectorAll('button, a').forEach(function (b) { b.tabIndex = -1; });
    });
    var sentido = Number(zona.getAttribute('data-sentido')) || 1;
    var segundos = Number(zona.getAttribute('data-segundos')) || 60;
    var esCinta = zona.classList.contains('cinta');
    var x = 0, mitad = 0, vel = 0, arrastrando = false, movio = false, inicioX = 0, ultX = 0, ultT = 0, idP = null;
    var extraScroll = 0, ultimoScroll = window.scrollY, pausa = false;
    function medir() { mitad = pista.scrollWidth / 2; }
    medir();
    window.addEventListener('resize', medir);
    function base() { return (mitad / (segundos * 60)) * (reduce ? 0.55 : 1) * sentido; }
    function envolver() { if (mitad) { while (x <= -mitad) x += mitad; while (x > 0) x -= mitad; } }

    zona.addEventListener('pointerdown', function (e) {
      arrastrando = true; movio = false; inicioX = ultX = e.clientX; ultT = performance.now(); vel = 0; idP = e.pointerId;
    });
    zona.addEventListener('pointermove', function (e) {
      if (!arrastrando || e.pointerId !== idP) return;
      var dx = e.clientX - ultX;
      if (!movio && Math.abs(e.clientX - inicioX) > 6) { movio = true; try { zona.setPointerCapture(idP); } catch (er) {} zona.classList.add('arrastrando'); }
      if (!movio) return;
      var t = performance.now();
      x += dx; envolver();
      vel = dx / Math.max(1, t - ultT) * 16;
      ultX = e.clientX; ultT = t;
    });
    function soltar() {
      if (!arrastrando) return;
      arrastrando = false; zona.classList.remove('arrastrando');
      vel = Math.max(-90, Math.min(90, vel * 1.8));
      if (movio) setTimeout(function () { movio = false; }, 0);
    }
    zona.addEventListener('pointerup', soltar);
    zona.addEventListener('pointercancel', soltar);
    zona.addEventListener('click', function (e) { if (movio) { e.preventDefault(); e.stopPropagation(); } }, true);
    if (!esCinta) {
      zona.addEventListener('mouseenter', function () { pausa = true; });
      zona.addEventListener('mouseleave', function () { pausa = false; });
    }

    function cuadro() {
      if (!arrastrando) {
        var y = window.scrollY, dy = y - ultimoScroll; ultimoScroll = y;
        if (esCinta && !reduce) extraScroll = extraScroll * 0.9 + Math.abs(dy) * 0.12;
        var b = base() * (pausa ? 0.25 : 1);
        x -= b + extraScroll * sentido + (-vel);
        vel *= 0.95; if (Math.abs(vel) < 0.05) vel = 0;
        envolver();
      }
      pista.style.transform = 'translate3d(' + x.toFixed(2) + 'px,0,0)';
      if (esCinta && !reduce) zona.style.setProperty('--incl', (Math.max(-1, Math.min(1, extraScroll / 12)) * sentido).toFixed(3));
      requestAnimationFrame(cuadro);
    }
    requestAnimationFrame(cuadro);
  }
  document.querySelectorAll('[data-franja]').forEach(franja);

  /* ---------- Toca un sabor: el rollo sube ---------- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.sabor-btn');
    if (!b) return;
    b.classList.remove('arriba'); void b.offsetWidth; b.classList.add('arriba');
  });

  /* ---------- Tubo del hero: cambia de sabor y sube con el scroll ---------- */
  var tubo = document.querySelector('[data-tubo]');
  var hero = document.querySelector('.hero');
  if (tubo && hero) {
    var k = 0;
    setInterval(function () {
      if (document.hidden) return;
      k = (k + 1) % SABORES.length;
      tubo.classList.add('cambia');
      setTimeout(function () {
        tubo.style.setProperty('--rollo', SABORES[k].rollo);
        tubo.style.setProperty('--relleno', SABORES[k].relleno);
        hero.style.setProperty('--sabor', '"' + SABORES[k].n + ' Roll"');
        tubo.classList.remove('cambia');
      }, 260);
    }, 2400);
    var raf = 0;
    function alScroll() {
      raf = 0;
      var p = Math.max(0, Math.min(1, window.scrollY / (hero.offsetHeight * 0.8)));
      tubo.style.setProperty('--empuje', p.toFixed(3));
    }
    window.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(alScroll); }, { passive: true });
    alScroll();
  }

  /* ---------- Arma tu wrap: los pasos se encienden en secuencia ---------- */
  var armar = document.querySelector('[data-armar]');
  if (armar) {
    var pasos = armar.children, j = 0;
    setInterval(function () {
      if (!armar.classList.contains('visto')) return;
      for (var q = 0; q < pasos.length; q++) pasos[q].classList.toggle('activo', q === j);
      j = (j + 1) % pasos.length;
    }, reduce ? 2600 : 1400);
  }

  /* ---------- Botones magnéticos ---------- */
  if (!reduce && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.iman').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * 0.25).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * 0.35).toFixed(1) + 'px)';
      });
      b.addEventListener('pointerleave', function () { b.style.transform = ''; });
    });
  }

  /* ---------- Semillas de ajonjolí flotando ---------- */
  document.querySelectorAll('.semillas').forEach(function (c) {
    var n = window.innerWidth < 700 ? 14 : 26, h = '';
    for (var s = 0; s < n; s++) {
      h += '<i style="left:' + (Math.random() * 100).toFixed(1) + '%;top:' + (Math.random() * 100).toFixed(1) + '%;--r:' + Math.round(Math.random() * 180) + 'deg;--t:' + (6 + Math.random() * 8).toFixed(1) + 's;--dl:-' + (Math.random() * 8).toFixed(1) + 's"></i>';
    }
    c.innerHTML = h;
  });

  /* ---------- Barra de navegación sólida al bajar ---------- */
  var nav = document.querySelector('[data-nav]');
  if (nav) {
    var marcar = function () { nav.classList.toggle('solida', window.scrollY > 40); };
    window.addEventListener('scroll', marcar, { passive: true });
    marcar();
  }
})();
