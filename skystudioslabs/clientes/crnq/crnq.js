/* CRNQ — estilo de The Glow, en español, inglés y alemán.
   El español está en index.html; inglés y alemán aquí abajo. El cambio de idioma no recarga la página
   y se recuerda en este navegador. Movimiento suave: el titular entra una vez, la barra sube al bajar
   y las secciones aparecen al llegar. Con "reducir movimiento" todo queda quieto. */
(function () {
  'use strict';
  var d = document.documentElement;
  var TEL = '523334432223';
  function wa(t) { return 'https://wa.me/' + TEL + '?text=' + encodeURIComponent(t); }

  /* ---------------- Textos ---------------- */
  var EN = {
    _title: 'Center for Non-Surgical Knee Care · Dr. Cary H. Rothenberg, D.C. · Zapopan',
    _desc: 'Knee treatment without surgery in Ciudad del Sol, Zapopan. A first assessment of about an hour and a half with Dr. Cary H. Rothenberg, a chiropractor with more than 45 years of practice.',
    _wa: 'Hello Dr. Cary, I would like to book a knee assessment.',
    _wa_sint: 'Hello Dr. Cary, I would like a knee assessment. This is what I feel: ',
    _trad: 'Reviews and quotes translated from Spanish.',
    _hoy: 'today',
    _dias: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    _cerrado: 'Closed',
    aviso: 'A proposal by Sky Studios Labs for the Center for Non-Surgical Knee Care. This is not the official website.',
    saltar: 'Skip to content',
    marca_sub: 'Center for Non-Surgical Knee Care',
    nav_aria: 'Main',
    nav1: 'The first visit', nav2: 'Sound familiar?', nav3: 'The doctor', nav4: 'Patients', nav5: 'Getting here',
    cta: 'Book an assessment <span aria-hidden="true">↗</span>',
    h1a: 'Your', h1b: 'knee,', h1c: 'without', h1d: 'surgery.', desde: 'Since 2007',
    alt1: 'Dr. Cary works on a patient’s leg in his office',
    voz: '“Before I treat your knee, I want to understand it. That is why the first visit takes about an hour and a half.”',
    btn_wa: 'Message us on WhatsApp',
    llame: 'or call 33 3443 2223',
    datos_aria: 'About the clinic',
    d1: '<b>4.6</b> on Google, from 45 reviews',
    d2: '<b>45+</b> years of practice',
    d3: 'Sees patients in <b>Spanish, English and German</b>',
    d4: 'Adults and children',
    e1: '01 — The first visit',
    cifra_nota: 'approximately, with the doctor himself.',
    v1_titulo: 'No one will hand you a treatment ten minutes after meeting you.',
    v1_1: '<span class="n">I</span><b>Your history</b><span class="d">When the pain started, what makes it worse and what you have stopped doing because of it.</span>',
    v1_2: '<span class="n">II</span><b>The examination</b><span class="d">The doctor checks your knee, how it moves and how it carries your weight.</span>',
    v1_3: '<span class="n">III</span><b>Your imaging</b><span class="d">If you bring X-rays or an MRI, you go through them together.</span>',
    v1_4: '<span class="n">IV</span><b>The plan</b><span class="d">You leave knowing what you have and what can be done without surgery.</span>',
    e2: '02 — Sound familiar?',
    ls_titulo: 'Tick what you are going through.',
    ls_texto: 'We tell you what it is often related to and leave a message ready for the doctor. Only the assessment confirms the cause.',
    sint_aria: 'Symptoms',
    s_escaleras: 'It hurts going up or down stairs',
    s_rigidez: 'It is stiff in the morning or hard to get going',
    s_cede: 'It feels like it gives way',
    s_giro: 'It hurts when I twist, or it popped',
    s_inflama: 'It swells after walking',
    s_cirugia: 'I was told I need surgery',
    sin_wa: 'Send this to the doctor on WhatsApp',
    urg: '<b>Go to the emergency room instead</b> if you cannot put weight on the leg after a fall, if the knee looks deformed or swelled up suddenly, or if it is locked and you cannot bend or straighten it.',
    e3: '03 — What he treats',
    at_titulo: 'Conditions he treats',
    at1: '<span class="n">01</span><b>Knee osteoarthritis</b><span class="d">Joint wear, stiffness and pain when walking.</span>',
    at2: '<span class="n">02</span><b>Meniscus</b><span class="d">Pain when twisting, popping, a knee that locks.</span>',
    at3: '<span class="n">03</span><b>Chondromalacia</b><span class="d">Pain behind the kneecap, especially on stairs.</span>',
    at4: '<span class="n">04</span><b>Tendinitis</b><span class="d">Pain that comes with exercise or when kneeling.</span>',
    at5: '<span class="n">05</span><b>Sports injuries</b><span class="d">To get back to running, playing or training.</span>',
    at6: '<span class="n">06</span><b>Rehabilitation</b><span class="d">Strengthening the leg so the improvement lasts.</span>',
    alt2: 'Dr. Cary H. Rothenberg positions a patient during an assessment',
    doc_cap: 'Dr. Cary during an assessment.',
    e4: '04 — Who will see you',
    doc_titulo: 'Cary H. Rothenberg, <i>Doctor of Chiropractic.</i>',
    cita: '“My philosophy is not only to relieve the pain, but to find and correct the cause for a lasting result.”',
    fuente: 'From his Doctoralia profile',
    f1: 'Training', f2: 'Practice', f2d: 'More than 45 years, in the United States and Mexico',
    f3: 'In Zapopan', f3d: 'Since 2007', f4: 'Languages', f4d: 'Spanish, English and German', f5: 'License no.',
    dicho: 'What he tells his patients: <i>“When you feel bad, tell me. When you feel much better, tell everyone.”</i>',
    e5: '05 — What people say on Google',
    pac_titulo: 'Patient reviews',
    pac_nota: '<b>4.6</b> out of 5 · 45 reviews, 39 of them five stars',
    rg_q: '“I improved from the very first session. Now I am just continuing to strengthen my knee. Thanks to this treatment I no longer need surgery.”',
    rg_c: '· the doctor replied: “You had an excellent result from our treatment.”',
    q1: '“After several therapy sessions I have felt a lot of improvement. I am already back to exercising and I am only on my fifth session.”',
    q2: '“Yesterday I went to my first appointment and I am surprised by the improvement: I was able to sleep and rest, and the pain went down. Grateful to Dr. Cary and to his assistant Ray.”',
    q3: '“Two years of suffering a lot of pain in my left knee. I feel much better.”',
    q4: '“In three sessions I have noticed the change; little by little the pain is going away.”',
    alt3: 'A patient on the spinal decompression table',
    e_ap: 'Also',
    col_titulo: 'Does your back hurt too?',
    col_texto: 'The same doctor treats herniated discs, sciatica, low back pain and neck pain with non-surgical spinal decompression.',
    col_link: 'See his spine website ↗',
    e6: '06 — Before you come',
    faq_titulo: 'What we are asked most.',
    fq1: 'Do I need to bring my imaging?',
    fa1: 'It is not required, but it helps. If you have X-rays or an MRI of your knee, bring them and the doctor will go through them with you.',
    fq2: 'Do you accept medical insurance?',
    fa2: 'No. Consultations are private and can be paid in cash, by card or by bank transfer.',
    fq3: 'Do you see children?',
    fa3: 'Yes, the doctor sees adults and children.',
    fq4: 'I live in another city. What should I do?',
    fa4: 'Message us on WhatsApp before you travel and we will explain how to arrange your first visit.',
    fq5: 'Will I be operated on?',
    fa5: 'No. No surgery is done here. If the assessment shows your case needs a surgeon, the doctor will tell you clearly.',
    e7: '07 — Getting here',
    ll_texto: '45050 Zapopan, Jalisco. Near the Glorieta del Águila roundabout.',
    maps: 'Open in Google Maps ↗',
    horario_aria: 'Opening hours',
    tel_label: 'Phone',
    pie1: 'CRNQ · Center for Non-Surgical Knee Care',
    pie2: 'Responsible professional: Cary H. Rothenberg, D.C. · Professional license 15265498 · COFEPRIS advertising notice: <span class="pendiente">to be confirmed</span>',
    pie3: 'The information on this page is for guidance only and does not replace an assessment.',
    SIN: {
      escaleras: ['Pain going up or down stairs', 'It is often related to wear of the cartilage behind the kneecap (chondromalacia) or to osteoarthritis.'],
      rigidez: ['Stiffness in the morning or when getting going', 'It is common in knee osteoarthritis, especially after resting.'],
      cede: ['The knee gives way', 'It can be related to a ligament injury or to weakness in the muscles that support it.'],
      giro: ['Pain when twisting, or a pop', 'A common cause is a meniscus injury. It is worth having it checked soon.'],
      inflama: ['Swelling after walking', 'It can be overload of the joint or a meniscus injury.'],
      cirugia: ['You were told you need surgery', 'Bring your imaging: the doctor goes through it with you and explains your options before you decide.']
    }
  };

  var DE = {
    _title: 'Zentrum für nicht-operative Kniebehandlung · Dr. Cary H. Rothenberg, D.C. · Zapopan',
    _desc: 'Kniebehandlung ohne Operation in Ciudad del Sol, Zapopan. Erstuntersuchung von etwa anderthalb Stunden bei Dr. Cary H. Rothenberg, Chiropraktiker mit über 45 Jahren Praxis.',
    _wa: 'Hallo Dr. Cary, ich möchte einen Termin für eine Knieuntersuchung vereinbaren.',
    _wa_sint: 'Hallo Dr. Cary, ich möchte eine Knieuntersuchung. Das spüre ich: ',
    _trad: 'Bewertungen und Zitate aus dem Spanischen übersetzt.',
    _hoy: 'heute',
    _dias: ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'],
    _cerrado: 'Geschlossen',
    aviso: 'Ein Entwurf von Sky Studios Labs für das Zentrum für nicht-operative Kniebehandlung. Dies ist nicht die offizielle Website.',
    saltar: 'Zum Inhalt springen',
    marca_sub: 'Zentrum für nicht-operative Kniebehandlung',
    nav_aria: 'Hauptmenü',
    nav1: 'Der erste Termin', nav2: 'Kommt Ihnen das bekannt vor?', nav3: 'Der Arzt', nav4: 'Patienten', nav5: 'Anfahrt',
    cta: 'Termin vereinbaren <span aria-hidden="true">↗</span>',
    h1a: 'Ihr', h1b: 'Knie,', h1c: 'ohne', h1d: 'Operation.', desde: 'Seit 2007',
    alt1: 'Dr. Cary behandelt das Bein eines Patienten in seiner Praxis',
    voz: '„Bevor ich Ihr Knie behandle, möchte ich es verstehen. Deshalb dauert der erste Termin etwa anderthalb Stunden.“',
    btn_wa: 'Per WhatsApp schreiben',
    llame: 'oder rufen Sie an: 33 3443 2223',
    datos_aria: 'Über die Praxis',
    d1: '<b>4,6</b> bei Google, aus 45 Bewertungen',
    d2: '<b>45+</b> Jahre Praxis',
    d3: 'Behandelt auf <b>Spanisch, Englisch und Deutsch</b>',
    d4: 'Erwachsene und Kinder',
    e1: '01 — Der erste Termin',
    cifra_nota: 'ungefähr, beim Arzt persönlich.',
    v1_titulo: 'Niemand verordnet Ihnen eine Behandlung zehn Minuten nach dem Kennenlernen.',
    v1_1: '<span class="n">I</span><b>Ihre Vorgeschichte</b><span class="d">Wann der Schmerz begann, was ihn verschlimmert und worauf Sie seinetwegen verzichten.</span>',
    v1_2: '<span class="n">II</span><b>Die Untersuchung</b><span class="d">Der Arzt untersucht Ihr Knie, wie es sich bewegt und wie es Ihr Gewicht trägt.</span>',
    v1_3: '<span class="n">III</span><b>Ihre Befunde</b><span class="d">Wenn Sie Röntgenbilder oder ein MRT mitbringen, sehen Sie sie gemeinsam durch.</span>',
    v1_4: '<span class="n">IV</span><b>Der Plan</b><span class="d">Sie gehen und wissen, was Sie haben und was sich ohne Operation tun lässt.</span>',
    e2: '02 — Kommt Ihnen das bekannt vor?',
    ls_titulo: 'Kreuzen Sie an, was Sie spüren.',
    ls_texto: 'Wir sagen Ihnen, womit es oft zusammenhängt, und bereiten eine Nachricht an den Arzt vor. Nur die Untersuchung bestätigt die Ursache.',
    sint_aria: 'Beschwerden',
    s_escaleras: 'Es schmerzt beim Treppensteigen',
    s_rigidez: 'Morgens steif oder schwer in Gang zu kommen',
    s_cede: 'Ich habe das Gefühl, es knickt weg',
    s_giro: 'Es schmerzt beim Drehen, oder es hat geknackt',
    s_inflama: 'Es schwillt nach dem Gehen an',
    s_cirugia: 'Man hat mir gesagt, ich brauche eine Operation',
    sin_wa: 'Per WhatsApp an den Arzt senden',
    urg: '<b>Gehen Sie lieber in die Notaufnahme</b>, wenn Sie das Bein nach einem Sturz nicht belasten können, wenn das Knie verformt aussieht oder plötzlich angeschwollen ist, oder wenn es blockiert ist und Sie es weder beugen noch strecken können.',
    e3: '03 — Was er behandelt',
    at_titulo: 'Behandelte Beschwerden',
    at1: '<span class="n">01</span><b>Kniearthrose</b><span class="d">Gelenkverschleiß, Steifheit und Schmerzen beim Gehen.</span>',
    at2: '<span class="n">02</span><b>Meniskus</b><span class="d">Schmerzen beim Drehen, Knacken, ein Knie, das blockiert.</span>',
    at3: '<span class="n">03</span><b>Chondromalazie</b><span class="d">Schmerzen hinter der Kniescheibe, vor allem auf Treppen.</span>',
    at4: '<span class="n">04</span><b>Sehnenentzündung</b><span class="d">Schmerzen beim Sport oder beim Knien.</span>',
    at5: '<span class="n">05</span><b>Sportverletzungen</b><span class="d">Um wieder laufen, spielen oder trainieren zu können.</span>',
    at6: '<span class="n">06</span><b>Rehabilitation</b><span class="d">Das Bein kräftigen, damit die Besserung anhält.</span>',
    alt2: 'Dr. Cary H. Rothenberg lagert einen Patienten während einer Untersuchung',
    doc_cap: 'Dr. Cary während einer Untersuchung.',
    e4: '04 — Wer Sie behandelt',
    doc_titulo: 'Cary H. Rothenberg, <i>Doktor der Chiropraktik.</i>',
    cita: '„Meine Philosophie ist, nicht nur den Schmerz zu lindern, sondern die Ursache zu finden und zu korrigieren, für ein dauerhaftes Ergebnis.“',
    fuente: 'Aus seinem Doctoralia-Profil',
    f1: 'Ausbildung', f2: 'Praxis', f2d: 'Über 45 Jahre, in den USA und in Mexiko',
    f3: 'In Zapopan', f3d: 'Seit 2007', f4: 'Sprachen', f4d: 'Spanisch, Englisch und Deutsch', f5: 'Zulassungs-Nr.',
    dicho: 'Was er seinen Patienten sagt: <i>„Wenn es Ihnen schlecht geht, sagen Sie es mir. Wenn es Ihnen viel besser geht, sagen Sie es allen.“</i>',
    e5: '05 — Was Patienten bei Google sagen',
    pac_titulo: 'Patientenbewertungen',
    pac_nota: '<b>4,6</b> von 5 · 45 Bewertungen, davon 39 mit fünf Sternen',
    rg_q: '„Schon ab der ersten Sitzung ging es mir besser. Jetzt kräftige ich nur noch mein Knie. Dank dieser Behandlung brauche ich keine Operation mehr.“',
    rg_c: '· der Arzt antwortete: „Du hattest ein ausgezeichnetes Ergebnis mit unserer Behandlung.“',
    q1: '„Nach mehreren Therapiesitzungen geht es meinem Knie viel besser. Ich treibe schon wieder Sport und bin erst bei der fünften Sitzung.“',
    q2: '„Gestern hatte ich meinen ersten Termin und bin überrascht, wie viel besser es ist: Ich konnte schlafen und mich ausruhen, der Schmerz hat nachgelassen. Dankbar an Dr. Cary und an seinen Assistenten Ray.“',
    q3: '„Zwei Jahre lang starke Schmerzen im linken Knie. Mir geht es viel besser.“',
    q4: '„Nach drei Sitzungen habe ich die Veränderung bemerkt; nach und nach verschwindet der Schmerz.“',
    alt3: 'Ein Patient auf dem Dekompressionstisch für die Wirbelsäule',
    e_ap: 'Außerdem',
    col_titulo: 'Tut Ihnen auch der Rücken weh?',
    col_texto: 'Derselbe Arzt behandelt Bandscheibenvorfälle, Ischias, Kreuzschmerzen und Nackenschmerzen mit nicht-operativer Dekompression der Wirbelsäule.',
    col_link: 'Zu seiner Website für die Wirbelsäule ↗',
    e6: '06 — Vor Ihrem Besuch',
    faq_titulo: 'Was wir am häufigsten gefragt werden.',
    fq1: 'Muss ich meine Befunde mitbringen?',
    fa1: 'Das ist nicht nötig, hilft aber. Wenn Sie Röntgenbilder oder ein MRT Ihres Knies haben, bringen Sie sie mit, und der Arzt sieht sie mit Ihnen durch.',
    fq2: 'Nehmen Sie Krankenversicherungen an?',
    fa2: 'Nein. Die Behandlung ist privat und wird bar, mit Karte oder per Überweisung bezahlt.',
    fq3: 'Behandeln Sie auch Kinder?',
    fa3: 'Ja, der Arzt behandelt Erwachsene und Kinder.',
    fq4: 'Ich wohne in einer anderen Stadt. Was tun?',
    fa4: 'Schreiben Sie uns vor der Reise per WhatsApp, und wir erklären Ihnen, wie Sie Ihren ersten Termin planen.',
    fq5: 'Werde ich operiert?',
    fa5: 'Nein. Hier wird nicht operiert. Wenn die Untersuchung zeigt, dass Ihr Fall einen Chirurgen braucht, sagt Ihnen der Arzt das klar.',
    e7: '07 — Anfahrt',
    ll_texto: '45050 Zapopan, Jalisco. In der Nähe des Kreisverkehrs Glorieta del Águila.',
    maps: 'In Google Maps öffnen ↗',
    horario_aria: 'Öffnungszeiten',
    tel_label: 'Telefon',
    pie1: 'CRNQ · Zentrum für nicht-operative Kniebehandlung',
    pie2: 'Verantwortlich: Cary H. Rothenberg, D.C. · Berufszulassung 15265498 · COFEPRIS-Werbehinweis: <span class="pendiente">noch zu bestätigen</span>',
    pie3: 'Die Informationen auf dieser Seite dienen der Orientierung und ersetzen keine Untersuchung.',
    SIN: {
      escaleras: ['Schmerzen beim Treppensteigen', 'Das hängt oft mit Knorpelverschleiß hinter der Kniescheibe (Chondromalazie) oder mit Arthrose zusammen.'],
      rigidez: ['Steifheit am Morgen oder beim Losgehen', 'Das ist bei Kniearthrose häufig, vor allem nach dem Ruhen.'],
      cede: ['Das Knie knickt weg', 'Das kann mit einer Bandverletzung oder mit schwachen Muskeln zusammenhängen, die das Knie stützen.'],
      giro: ['Schmerzen beim Drehen oder ein Knacken', 'Eine häufige Ursache ist eine Meniskusverletzung. Es lohnt sich, das bald untersuchen zu lassen.'],
      inflama: ['Schwellung nach dem Gehen', 'Das kann eine Überlastung des Gelenks oder eine Meniskusverletzung sein.'],
      cirugia: ['Man hat Ihnen eine Operation empfohlen', 'Bringen Sie Ihre Befunde mit: Der Arzt sieht sie mit Ihnen durch und erklärt Ihnen Ihre Möglichkeiten, bevor Sie entscheiden.']
    }
  };

  var ES = {
    _wa: 'Hola Dr. Cary, quiero agendar una valoración de rodilla.',
    _wa_sint: 'Hola Dr. Cary, quiero una valoración de rodilla. Esto es lo que siento: ',
    _trad: '',
    _hoy: 'hoy',
    _dias: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'],
    _cerrado: 'Cerrado',
    SIN: {
      escaleras: ['Dolor al subir o bajar escaleras', 'Suele relacionarse con desgaste del cartílago detrás de la rótula (condromalacia) o con artrosis.'],
      rigidez: ['Rigidez al despertar o al arrancar', 'Es común en la artrosis de rodilla, sobre todo después de estar en reposo.'],
      cede: ['La rodilla se va o falla', 'Puede relacionarse con una lesión de ligamento o con debilidad de los músculos que la sostienen.'],
      giro: ['Dolor al girar o un tronido', 'Una causa frecuente es una lesión de menisco. Conviene revisarla pronto.'],
      inflama: ['Inflamación después de caminar', 'Puede ser sobrecarga de la articulación o una lesión de menisco.'],
      cirugia: ['Le dijeron que necesita cirugía', 'Traiga sus estudios: el doctor los revisa con usted y le explica qué opciones tiene antes de decidir.']
    }
  };
  /* El español se toma del propio HTML, para que haya una sola fuente. */
  ES._title = document.title;
  var metaDesc = document.querySelector('meta[name="description"]');
  ES._desc = metaDesc ? metaDesc.getAttribute('content') : '';
  document.querySelectorAll('[data-t]').forEach(function (el) { ES[el.getAttribute('data-t')] = el.innerHTML; });
  document.querySelectorAll('[data-t-alt]').forEach(function (el) { ES[el.getAttribute('data-t-alt')] = el.getAttribute('alt'); });
  document.querySelectorAll('[data-t-aria]').forEach(function (el) {
    var k = el.getAttribute('data-t-aria');
    if (!(k in ES)) ES[k] = el.getAttribute('aria-label');
  });

  var IDIOMAS = { es: ES, en: EN, de: DE };
  var LANG_HTML = { es: 'es-MX', en: 'en', de: 'de' };
  var actual = 'es';
  var elegidos = [];

  function texto(k) { var t = IDIOMAS[actual]; return (t && t[k] != null) ? t[k] : ES[k]; }
  /* aria-label no lleva marcas: se quita cualquier etiqueta del texto */
  function plano(s) { var x = document.createElement('div'); x.innerHTML = s || ''; return x.textContent.trim(); }

  function pintarWa() {
    document.querySelectorAll('[data-wa]').forEach(function (a) {
      a.href = wa(texto('_wa')); a.target = '_blank'; a.rel = 'noopener noreferrer';
    });
  }

  var tabla = document.querySelector('[data-horario]');
  var HORAS = ['9:00 – 19:00', '9:00 – 19:00', '9:00 – 19:00', '9:00 – 19:00', '9:00 – 19:00', '9:00 – 14:00', null];
  function pintarHorario() {
    if (!tabla) return;
    var hoy = (new Date().getDay() + 6) % 7, dias = texto('_dias');
    tabla.innerHTML = '<tbody>' + HORAS.map(function (h, i) {
      return '<tr' + (i === hoy ? ' class="hoy"' : '') + '><td' + (i === hoy ? ' data-hoy="' + texto('_hoy') + '"' : '') + '>' + dias[i] + '</td><td>' + (h || texto('_cerrado')) + '</td></tr>';
    }).join('') + '</tbody>';
  }

  var ul = document.querySelector('[data-sin-lista]');
  var btnWa = document.querySelector('[data-sin-wa]');
  function pintarSintomas() {
    if (!ul || !btnWa) return;
    var SIN = texto('SIN');
    ul.innerHTML = elegidos.map(function (k) { return '<li><b>' + SIN[k][0] + '</b><span>' + SIN[k][1] + '</span></li>'; }).join('');
    btnWa.hidden = elegidos.length === 0;
    if (elegidos.length) {
      var msg = texto('_wa_sint') + elegidos.map(function (k) { return SIN[k][0].toLowerCase(); }).join('; ') + '.';
      btnWa.href = wa(msg); btnWa.target = '_blank'; btnWa.rel = 'noopener noreferrer';
    }
  }

  function aplicar(lang, guardar) {
    if (!IDIOMAS[lang]) lang = 'es';
    actual = lang;
    d.lang = LANG_HTML[lang];
    document.title = texto('_title');
    if (metaDesc) metaDesc.setAttribute('content', texto('_desc'));
    document.querySelectorAll('[data-t]').forEach(function (el) { el.innerHTML = texto(el.getAttribute('data-t')); });
    document.querySelectorAll('[data-t-alt]').forEach(function (el) { el.setAttribute('alt', texto(el.getAttribute('data-t-alt'))); });
    document.querySelectorAll('[data-t-aria]').forEach(function (el) { el.setAttribute('aria-label', plano(texto(el.getAttribute('data-t-aria')))); });
    var trad = document.querySelector('[data-trad]');
    if (trad) { trad.textContent = texto('_trad'); trad.hidden = !texto('_trad'); }
    document.querySelectorAll('.idiomas [data-lang]').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-lang') === lang ? 'true' : 'false');
    });
    pintarWa(); pintarHorario(); pintarSintomas();
    if (guardar) { try { localStorage.setItem('crnq-idioma', lang); } catch (e) {} }
  }

  document.querySelectorAll('.idiomas [data-lang]').forEach(function (b) {
    b.addEventListener('click', function () { aplicar(b.getAttribute('data-lang'), true); });
  });

  /* ¿Le suena? — síntomas y mensaje para el doctor */
  document.querySelectorAll('.sint').forEach(function (b) {
    b.addEventListener('click', function () {
      var s = b.getAttribute('data-s');
      var i = elegidos.indexOf(s);
      if (i === -1) elegidos.push(s); else elegidos.splice(i, 1);
      b.setAttribute('aria-pressed', i === -1 ? 'true' : 'false');
      pintarSintomas();
    });
  });

  var guardado = 'es';
  try { guardado = localStorage.getItem('crnq-idioma') || 'es'; } catch (e) {}
  aplicar(guardado, false);

  /* Portada: entra una sola vez */
  var portada = document.querySelector('.stage');
  if (portada) requestAnimationFrame(function () { portada.classList.add('listo'); });

  /* Barra en píldora: sube un poco al bajar */
  var nav = document.getElementById('nav');
  if (nav) {
    var marcar = function () { nav.classList.toggle('up', window.scrollY > 30); };
    window.addEventListener('scroll', marcar, { passive: true });
    marcar();
  }

  /* Secciones: aparecen al entrar en pantalla */
  var piezas = document.querySelectorAll('.envoltura > section, .pie');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.08 });
    piezas.forEach(function (el) { el.classList.add('aparecer'); io.observe(el); });
  }
})();
