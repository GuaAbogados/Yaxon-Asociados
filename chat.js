(() => {
  const WA = '50235726405';
  const $ = s => document.querySelector(s);
  const fab = $('#chatFab'), panel = $('#chat'), log = $('#chatLog'), quick = $('#chatQuick'),
        form = $('#chatForm'), input = $('#chatInput'), closeBtn = $('#chatClose');

  const norm = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9ñ\s]/g, ' ');
  const esc = t => t.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const CTA = '¿Desea que le envíe su consulta al Licenciado por WhatsApp?';

  // Base de conocimiento: palabras clave -> respuesta
  const KB = [
    { id: 'saludo', k: ['hola', 'buenas', 'buenos dias', 'buenas tardes', 'buenas noches', 'saludos', 'hey'],
      a: 'Hola, bienvenido al despacho del Lic. Mariano Yaxón, Abogado y Notario. ¿En qué puedo orientarle hoy?', q: ['Agendar cita', 'Servicios notariales', 'Áreas de práctica'] },
    { id: 'gracias', k: ['gracias', 'muy amable', 'perfecto', 'excelente', 'ok gracias'],
      a: 'Con gusto. Si necesita algo más, aquí estaré. También puede escribirle directamente al Licenciado por WhatsApp.', q: ['Enviar mensaje por WhatsApp', 'Agendar cita'] },
    { id: 'cita', k: ['cita', 'agendar', 'reservar', 'reunion', 'reunirme', 'consulta presencial', 'atender', 'atencion', 'visita', 'turno'],
      a: 'Puede agendar su cita de dos formas: con el formulario "Agendar Cita" de esta página (solo nombre y teléfono) o aquí mismo. Si gusta, le pido sus datos y le preparo el mensaje para WhatsApp.', q: ['Agendar por aquí', 'Ir al formulario'] },
    { id: 'horario', k: ['horario', 'hora', 'abren', 'cierran', 'dias', 'sabado', 'domingo', 'atienden'],
      a: 'El horario de atención es de Lunes a Viernes, de 8:00 a 17:00 hrs, siempre previa cita.', q: ['Agendar cita', 'Enviar mensaje por WhatsApp'] },
    { id: 'ubicacion', k: ['donde', 'ubicacion', 'direccion', 'oficina', 'llegar', 'ubicados', 'zona'],
      a: 'La atención es en Ciudad de Guatemala, previa cita. Al confirmar su cita por WhatsApp se le indican los detalles para la reunión.', q: ['Agendar cita', 'Enviar mensaje por WhatsApp'] },
    { id: 'contacto', k: ['telefono', 'numero', 'whatsapp', 'correo', 'email', 'contacto', 'llamar', 'comunicarme'],
      a: 'Puede comunicarse al +(502) 3572-6405 (teléfono y WhatsApp) o al correo licmarianoyaxon@gmail.com.', q: ['Enviar mensaje por WhatsApp', 'Agendar cita'] },
    { id: 'costo', k: ['costo', 'precio', 'cobra', 'cuanto', 'honorarios', 'tarifa', 'pagar', 'cuesta', 'vale', 'gratis'],
      a: 'Los honorarios dependen del tipo de asunto y de su complejidad, por eso se definen después de conocer su caso. En la primera reunión se le explican con claridad los costos, tiempos y riesgos antes de iniciar.', q: ['Enviar mensaje por WhatsApp', 'Agendar cita'] },
    { id: 'virtual', k: ['virtual', 'en linea', 'online', 'videollamada', 'zoom', 'distancia', 'extranjero', 'llamada'],
      a: 'Puede iniciar su consulta por WhatsApp. Según el caso, el Licenciado le indicará si puede avanzar a distancia o si se requiere una reunión presencial, por ejemplo para firmas notariales.', q: ['Enviar mensaje por WhatsApp'] },
    { id: 'confidencial', k: ['confidencial', 'privado', 'secreto', 'reserva', 'datos personales'],
      a: 'Toda la información que comparta se trata con estricta reserva profesional. El secreto profesional es parte esencial del ejercicio de la abogacía y el notariado.', q: ['Agendar cita'] },
    { id: 'urgente', k: ['urgente', 'urgencia', 'emergencia', 'detenido', 'capturado', 'arrestado', 'detuvieron', 'capturaron', 'policia'],
      a: 'Si se trata de una situación urgente, como una detención, escriba de inmediato por WhatsApp al +(502) 3572-6405 indicando su nombre y lo sucedido. Le preparo el mensaje si lo desea.', q: ['Enviar mensaje por WhatsApp'] },

    // Notariado
    { id: 'notariado', k: ['notario', 'notarial', 'notariales', 'notariado', 'escritura', 'escrituras'],
      a: 'En el área notarial se atienden: escrituras públicas, compraventas, mandatos, actas notariales, auténticas de firmas y documentos, y procesos de jurisdicción voluntaria. ¿Sobre cuál desea saber más?', q: ['Compraventa', 'Auténtica de firma', 'Mandato o poder', 'Acta notarial'] },
    { id: 'compraventa', k: ['compraventa', 'comprar', 'vender', 'venta', 'compra', 'terreno', 'casa', 'inmueble', 'propiedad', 'lote', 'finca', 'vehiculo', 'carro'],
      a: 'Una compraventa de inmueble se formaliza en escritura pública y luego se inscribe en el Registro General de la Propiedad para que quede a su nombre. Normalmente se requiere el DPI de las partes y la documentación registral del inmueble. Antes de firmar conviene revisar que la finca esté libre de gravámenes o anotaciones.', q: ['Enviar mensaje por WhatsApp', 'Agendar cita'] },
    { id: 'autentica', k: ['autentica', 'autenticas', 'legalizar', 'legalizacion', 'firma', 'fotocopia', 'copia', 'autenticar'],
      a: 'Una auténtica da fe de que una firma fue puesta o reconocida ante el Notario, o de que una copia es fiel a su original. Para auténticas de firma, la persona firmante debe presentarse con su DPI vigente.', q: ['Agendar cita', 'Enviar mensaje por WhatsApp'] },
    { id: 'mandato', k: ['mandato', 'poder', 'representar', 'representacion', 'apoderado', 'representante'],
      a: 'El mandato permite que otra persona actúe en su nombre para fines específicos o generales. Se otorga en escritura pública y, según el caso, se inscribe en el Registro de Poderes. Es útil si usted vive fuera del país o no puede realizar un trámite personalmente.', q: ['Agendar cita', 'Enviar mensaje por WhatsApp'] },
    { id: 'acta', k: ['acta', 'actas', 'declaracion jurada', 'supervivencia', 'notificacion', 'requerimiento'],
      a: 'Las actas notariales dejan constancia de hechos que el Notario presencia: declaraciones juradas, actas de supervivencia, nombramientos, entre otras. Cuéntenos qué necesita hacer constar y le orientamos.', q: ['Enviar mensaje por WhatsApp'] },
    { id: 'jurisdiccion', k: ['jurisdiccion voluntaria', 'identificacion de persona', 'cambio de nombre', 'rectificacion', 'partida', 'asiento'],
      a: 'En jurisdicción voluntaria el Notario puede tramitar asuntos sin controversia, como identificación de persona, rectificación de partidas o procesos sucesorios extrajudiciales, lo que suele ser más ágil que la vía judicial.', q: ['Enviar mensaje por WhatsApp', 'Agendar cita'] },

    // Familia
    { id: 'divorcio', k: ['divorcio', 'divorciar', 'separacion', 'separarme', 'divorciarme', 'esposo', 'esposa', 'matrimonio'],
      a: 'En Guatemala el divorcio puede tramitarse por mutuo acuerdo, que suele ser más rápido, o por causa determinada cuando no hay acuerdo. En ambos casos se resuelve lo relativo a los hijos, la pensión alimenticia y los bienes. El Licenciado puede evaluar cuál vía le conviene.', q: ['Pensión alimenticia', 'Guarda y custodia', 'Enviar mensaje por WhatsApp'] },
    { id: 'pension', k: ['pension', 'alimentos', 'alimenticia', 'manutencion', 'no paga', 'mensualidad', 'hijo', 'hija', 'hijos'],
      a: 'La pensión alimenticia se reclama mediante un juicio oral de alimentos ante el juzgado de familia y puede solicitarse una pensión provisional desde el inicio. También se puede pedir aumento, rebaja o ejecutar pensiones atrasadas.', q: ['Enviar mensaje por WhatsApp', 'Agendar cita'] },
    { id: 'custodia', k: ['custodia', 'guarda', 'visitas', 'patria potestad', 'menor', 'menores', 'tenencia'],
      a: 'La guarda y custodia determina con quién viven los hijos menores, y el régimen de visitas garantiza la relación con el otro progenitor. El juez decide siempre con base en el interés superior del niño.', q: ['Enviar mensaje por WhatsApp', 'Agendar cita'] },
    { id: 'herencia', k: ['herencia', 'heredar', 'testamento', 'sucesion', 'sucesorio', 'intestado', 'fallecio', 'murio', 'difunto', 'herederos', 'heredero'],
      a: 'Si la persona dejó testamento se tramita un proceso sucesorio testamentario; si no, uno intestado. Muchos casos pueden llevarse ante Notario por la vía extrajudicial cuando no hay conflicto entre herederos. También se puede otorgar testamento para prevenir problemas a futuro.', q: ['Enviar mensaje por WhatsApp', 'Agendar cita'] },

    // Civil y mercantil
    { id: 'civil', k: ['civil', 'mercantil', 'contrato', 'contratos', 'arrendamiento', 'alquiler', 'inquilino', 'desalojo'],
      a: 'En materia civil y mercantil se redactan y revisan contratos (arrendamiento, compraventa, servicios, préstamos), se resuelven conflictos patrimoniales y se tramitan desalojos y cobros. Un contrato bien redactado es la mejor prevención.', q: ['Cobro de deudas', 'Constituir empresa', 'Enviar mensaje por WhatsApp'] },
    { id: 'cobro', k: ['cobro', 'cobrar', 'deuda', 'debe', 'deben', 'prestamo', 'pagare', 'cheque', 'letra de cambio', 'ejecutivo'],
      a: 'Si cuenta con un título como pagaré, cheque, letra de cambio o contrato en escritura pública, puede promoverse un juicio ejecutivo, que es una vía más directa para recuperar el dinero e incluso embargar bienes. Antes conviene revisar los documentos y plazos.', q: ['Enviar mensaje por WhatsApp', 'Agendar cita'] },
    { id: 'sociedad', k: ['sociedad', 'empresa', 'constituir', 'negocio', 'sociedad anonima', 'patente', 'registro mercantil', 'emprender', 'socio', 'socios'],
      a: 'Se asesora en la constitución de sociedades (por ejemplo, sociedad anónima), su inscripción en el Registro Mercantil, nombramientos de representante legal, modificaciones y contratos entre socios.', q: ['Enviar mensaje por WhatsApp', 'Agendar cita'] },

    // Penal
    { id: 'penal', k: ['penal', 'delito', 'denuncia', 'denunciar', 'ministerio publico', 'mp', 'fiscalia', 'audiencia', 'juez', 'acusado', 'acusan', 'demanda penal', 'querella', 'estafa', 'robo', 'amenazas', 'violencia'],
      a: 'En materia penal se brinda defensa técnica, acompañamiento en audiencias y representación ante el Ministerio Público y los tribunales, tanto para quien es señalado de un delito como para la víctima que desea denunciar. Actuar pronto es clave.', q: ['Enviar mensaje por WhatsApp', 'Agendar cita'] },

    // Laboral
    { id: 'laboral', k: ['laboral', 'trabajo', 'despido', 'despidieron', 'indemnizacion', 'prestaciones', 'liquidacion', 'patrono', 'jefe', 'renuncia', 'aguinaldo', 'bono 14', 'vacaciones', 'igss', 'empleado', 'trabajador'],
      a: 'En Guatemala, si un trabajador es despedido sin causa justificada, tiene derecho a indemnización (por regla general, un salario por cada año trabajado) además de prestaciones como aguinaldo, bono 14 y vacaciones proporcionales. Se asesora tanto a trabajadores como a patronos.', q: ['Enviar mensaje por WhatsApp', 'Agendar cita'] },

    { id: 'areas', k: ['areas', 'servicios', 'que hacen', 'especialidad', 'materias', 'ayuda', 'casos'],
      a: 'El despacho atiende Derecho Civil y Mercantil, Derecho Penal y Procesal, Derecho Laboral, Derecho de Familia y Servicios de Notariado. ¿Cuál es su caso?', q: ['Servicios notariales', 'Divorcio', 'Despido laboral', 'Herencia'] },
    { id: 'licenciado', k: ['licenciado', 'abogado', 'quien es', 'experiencia', 'trayectoria', 'linkedin', 'colegiado', 'mariano'],
      a: 'El Lic. Mariano Yaxón es Abogado y Notario colegiado activo, con más de 12 años de ejercicio profesional y 10 años al frente de su propio despacho en Ciudad de Guatemala. Atiende personalmente asuntos civiles, mercantiles, laborales, penales, de familia y notariales. Puede conocer más en su perfil de LinkedIn.', q: ['Ver LinkedIn', 'Agendar cita'] }
  ];

  const QUICK_MAP = {
    'Agendar cita': () => handle('Quiero agendar una cita'),
    'Agendar por aquí': () => startHandoff('cita'),
    'Ir al formulario': () => { closeChat(); document.getElementById('agendar').scrollIntoView({ behavior: 'smooth' }); setTimeout(() => document.getElementById('nombre').focus({ preventScroll: true }), 700); },
    'Enviar mensaje por WhatsApp': () => startHandoff('consulta'),
    'Hablar con el Licenciado': () => startHandoff('consulta'),
    'Ver LinkedIn': () => { window.open('https://www.linkedin.com/in/mariano-yax%C3%B3n-97a579394', '_blank', 'noopener'); },
    'Servicios notariales': () => handle('servicios notariales'),
    'Áreas de práctica': () => handle('areas'),
    'Compraventa': () => handle('compraventa'),
    'Auténtica de firma': () => handle('autentica de firma'),
    'Mandato o poder': () => handle('mandato'),
    'Acta notarial': () => handle('acta notarial'),
    'Pensión alimenticia': () => handle('pension alimenticia'),
    'Guarda y custodia': () => handle('guarda y custodia'),
    'Cobro de deudas': () => handle('cobro de deuda'),
    'Constituir empresa': () => handle('constituir empresa'),
    'Divorcio': () => handle('divorcio'),
    'Despido laboral': () => handle('despido'),
    'Herencia': () => handle('herencia'),
    'Horario': () => handle('horario'),
    'Costos': () => handle('costo'),
    'Sí, enviar': () => startHandoff('consulta'),
    'Sí, agendar cita': () => startHandoff('cita'),
    'Seguir preguntando': () => bot('Con gusto. Escriba su pregunta cuando guste.', ['Servicios notariales', 'Áreas de práctica']),
    'No, gracias': () => bot('Entendido. Puede seguir preguntando lo que necesite.', ['Agendar cita', 'Áreas de práctica'])
  };

  const state = { mode: 'idle', name: '', phone: '', topic: '', kind: 'consulta', lastQuestion: '', lastTopic: '', history: [] };

  function scoreMatch(text) {
    const t = ' ' + norm(text) + ' ';
    let best = null, bestScore = 0;
    for (const item of KB) {
      let sc = 0;
      for (const k of item.k) {
        const kk = norm(k);
        if (t.includes(' ' + kk + ' ')) sc += 2 + kk.split(' ').length;
        else if (kk.length > 4 && t.includes(kk)) sc += 1.5;
      }
      if (sc > bestScore) { bestScore = sc; best = item; }
    }
    return bestScore >= 1.5 ? best : null;
  }

  function addMsg(who, html) {
    const d = document.createElement('div');
    d.className = 'msg msg--' + who;
    d.innerHTML = html;
    log.appendChild(d);
    log.scrollTop = log.scrollHeight;
    return d;
  }
  function setQuick(opts = []) {
    quick.innerHTML = '';
    opts.forEach(o => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = o;
      b.addEventListener('click', () => { addMsg('user', esc(o)); setQuick(); (QUICK_MAP[o] || (() => handle(o)))(); });
      quick.appendChild(b);
    });
  }
  function bot(text, opts, extraHtml = '') {
    const typing = addMsg('bot', '<span class="typing"><i></i><i></i><i></i></span>');
    const delay = Math.min(1100, 350 + text.length * 6);
    setTimeout(() => {
      typing.innerHTML = esc(text).replace(/\n/g, '<br>') + extraHtml;
      log.scrollTop = log.scrollHeight;
      setQuick(opts);
    }, delay);
  }

  function startHandoff(kind) {
    state.kind = kind;
    state.suggested = true;
    const n = document.getElementById('nombre');
    if (!state.name && n && n.value.trim().length >= 3) state.name = n.value.trim();
    if (state.name) { state.mode = 'phone'; bot(`Perfecto, ${state.name}. ¿Cuál es su número de teléfono?`); }
    else { state.mode = 'name'; bot('Con gusto le agendo una cita con el Licenciado. ¿Cuál es su nombre?'); }
  }

  function finishHandoff() {
    state.mode = 'idle';
    const tema = state.lastTopic && state.lastTopic !== 'URGENTE' ? ` sobre ${state.lastTopic.toLowerCase()}` : '';
    const urg = state.lastTopic === 'URGENTE' ? ' Es un asunto urgente.' : '';
    const msg = `Hola, soy ${state.name}. Tengo una consulta${tema} y me gustaría agendar una cita.${urg} Mi número es ${state.phone}.`;
    const url = `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
    bot('Listo. Toque el botón para enviar su mensaje al WhatsApp del Licenciado.', ['Áreas de práctica', 'Horario'],
      `<a class="msg__wa" href="${url}" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 8.5c0 3.6 2.9 6.5 6.5 6.5l1-1.6-2-1-1 .9a4 4 0 0 1-2.3-2.3l.9-1-1-2z" fill="currentColor"/></svg>Enviar a WhatsApp</a>`);
  }

  function maybeSuggest() {
    if (state.suggested || state.mode !== 'idle') return;
    state.suggested = true;
    setTimeout(() => {
      if (state.mode !== 'idle') return;
      bot('¿Le gustaría agendar una cita con el Licenciado? Solo necesito su nombre y su número de teléfono.', ['Sí, agendar cita', 'Seguir preguntando']);
    }, 1400);
  }

  const TOPIC_NAMES = { compraventa: 'Compraventa', autentica: 'Auténtica de firma o documento', mandato: 'Mandato / poder', acta: 'Acta notarial', jurisdiccion: 'Jurisdicción voluntaria', notariado: 'Servicios notariales', divorcio: 'Divorcio', pension: 'Pensión alimenticia', custodia: 'Guarda y custodia', herencia: 'Herencia / proceso sucesorio', civil: 'Derecho civil y mercantil', cobro: 'Cobro de deuda', sociedad: 'Constitución de sociedad', penal: 'Derecho penal', laboral: 'Derecho laboral', urgente: 'URGENTE' };

  function handle(text) {
    const raw = text.trim();
    if (!raw) return;
    state.history.push(raw);

    if (state.mode === 'name') {
      const nm = raw.replace(/^(me llamo|soy|mi nombre es)\s+/i, '').trim();
      if (nm.length < 3) { bot('¿Me podría indicar su nombre completo, por favor?'); return; }
      state.name = nm.toLowerCase().replace(/(^|\s)(\p{L})/gu, (m, a, c) => a + c.toUpperCase());
      state.mode = 'phone';
      bot(`Gracias, ${state.name}. ¿A qué número de teléfono o WhatsApp le podemos contactar?`);
      return;
    }
    if (state.mode === 'phone') {
      if (raw.replace(/\D/g, '').length < 8) { bot('Parece que el número está incompleto. Escríbalo con al menos 8 dígitos, por ejemplo 5555-5555.'); return; }
      state.phone = raw;
      finishHandoff();
      return;
    }

    const nt = norm(raw);
    if (/(hablar con|comunicar(me)? con|contactar(lo|le)?|enviar(le)? (un )?mensaje|mandar(le)? (un )?mensaje|escribir(le)?|asesor humano|persona real|pasar(me)? con)/.test(nt)) {
      startHandoff('consulta'); return;
    }
    if (/(agendar|reservar|programar|sacar|quiero|necesito|solicitar).{0,12}cita/.test(nt)) { startHandoff('cita'); return; }
    const m = scoreMatch(raw);
    if (m) {
      if (TOPIC_NAMES[m.id]) { state.lastTopic = TOPIC_NAMES[m.id]; if (raw.split(/\s+/).length > 3) state.lastQuestion = raw; }
      if (m.id === 'cita') { startHandoff('cita'); return; }
      bot(m.a, m.q || ['Agendar cita']);
      maybeSuggest();
    } else {
      state.lastQuestion = raw;
      state.suggested = true;
      bot('Esa consulta es mejor revisarla directamente con el Licenciado. ¿Desea agendar una cita? Solo necesito su nombre y teléfono.', ['Sí, agendar cita', 'No, gracias']);
    }
  }

  // Apertura / cierre
  let greeted = false;
  function openChat() {
    panel.hidden = false;
    requestAnimationFrame(() => panel.classList.add('open'));
    fab.setAttribute('aria-expanded', 'true');
    fab.setAttribute('aria-label', 'Cerrar asistente virtual');
    fab.classList.add('is-open');
    if (!greeted) {
      greeted = true;
      bot('Hola, soy el asistente del despacho del Lic. Mariano Yaxón. Puedo resolver dudas generales sobre trámites notariales, familia, laboral, penal y civil, y enviar su mensaje al WhatsApp del Licenciado.',
        ['Agendar cita', 'Servicios notariales', 'Áreas de práctica', 'Hablar con el Licenciado']);
    }
    setTimeout(() => input.focus(), 250);
  }
  function closeChat() {
    panel.classList.remove('open');
    fab.setAttribute('aria-expanded', 'false');
    fab.setAttribute('aria-label', 'Abrir asistente virtual');
    fab.classList.remove('is-open');
    setTimeout(() => { panel.hidden = true; }, 300);
  }
  fab.addEventListener('click', () => (panel.hidden ? openChat() : closeChat()));
  closeBtn.addEventListener('click', () => { closeChat(); fab.focus(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) { closeChat(); fab.focus(); } });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const v = input.value.trim();
    if (!v) return;
    addMsg('user', esc(v));
    input.value = '';
    setQuick();
    handle(v);
  });
  window.openChat = openChat;
})();
