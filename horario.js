/* Horario del salón (fuente: producao-v7.py, HORARIO y schema HairSalon). Hora siempre de Madrid, no la del móvil.
   Prueba: ?hora=2026-12-05T13:30 simula esa hora local de Madrid. Teste: node horario.test.js */
(function (g) {
  var DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  var H = { 1: [600, 1140], 2: [600, 1140], 3: [600, 1140], 4: [600, 1140], 5: [600, 1140], 6: [600, 840] }; // minutos desde 00:00
  var CERRADO = []; // 'AAAA-MM-DD' de vacaciones o días que Juliana avise que cierra: hoy no hay dato
  // festivos nacionales de fecha fija: no sabemos si ella abre, así que ese día no se afirma «abierto» ni «cerrado» (se muestra solo el horario fijo)
  var FESTIVO = ['01-01', '01-06', '05-01', '08-15', '10-12', '11-01', '12-06', '12-08', '12-25'];

  function hh(min) { return Math.floor(min / 60) + ':' + ('0' + (min % 60)).slice(-2); }
  function diaDe(f) { return new Date(f + 'T12:00:00Z').getUTCDay(); }
  function abiertoEl(f) { return !CERRADO.includes(f) && H[diaDe(f)]; }

  // local = 'AAAA-MM-DDTHH:MM' en hora de Madrid
  function estado(local) {
    var f = local.slice(0, 10), m = +local.slice(11, 13) * 60 + +local.slice(14, 16), h = abiertoEl(f), d = diaDe(f);
    if (FESTIVO.includes(f.slice(5))) return { abierto: false, dia: d, incierto: true };
    if (h && m >= h[0] && m < h[1]) return { abierto: true, dia: d, cierra: h[1], faltan: h[1] - m };
    for (var i = h && m < h[0] ? 0 : 1; i <= 21; i++) {
      var k = new Date(Date.parse(f + 'T12:00:00Z') + i * 864e5).toISOString().slice(0, 10), hk = abiertoEl(k);
      if (hk && FESTIVO.includes(k.slice(5))) return { abierto: false, dia: d };
      if (hk) return { abierto: false, dia: d, en: i, abreDia: diaDe(k), abre: hk[0] };
    }
    return { abierto: false, dia: d };
  }

  function texto(e) {
    if (e.incierto) return '';
    if (e.abierto) return e.faltan <= 45 ? 'Abierto · cierra en ' + e.faltan + ' min' : 'Abierto ahora · hasta las ' + hh(e.cierra);
    if (e.en == null) return 'Cerrado';
    return 'Cerrado · abre ' + (e.en === 0 ? 'hoy' : e.en === 1 ? 'mañana' : 'el ' + DIAS[e.abreDia]) + ' a las ' + hh(e.abre);
  }

  function madrid(now) {
    var p = {};
    new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(now).forEach(function (x) { p[x.type] = x.value; });
    return p.year + '-' + p.month + '-' + p.day + 'T' + p.hour + ':' + p.minute;
  }

  function ahora() {
    var q = typeof location !== 'undefined' && /[?&]hora=(\d{4}-\d\d-\d\dT\d\d:\d\d)/.exec(location.search);
    return q ? q[1] : madrid(new Date());
  }

  var api = { estado: estado, texto: texto, ahora: ahora, madrid: madrid };
  if (typeof module !== 'undefined') module.exports = api; else g.Horario = api;
})(this);
