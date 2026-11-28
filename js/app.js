(function(){
  'use strict';

  var $ = function(id){return document.getElementById(id)};
  var reducir = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var CFG = window.RETO_CONFIG || {};
  var SOLUCION = CFG.solucionUrl || 'https://wa.link/u45t2s';
  var META = CFG.metaPorHora || 100;

  /* ---------- SONIDO (Web Audio, sin archivos externos) ---------- */
  var ctx = null, silencio = false;
  function audio(){
    if(silencio) return null;
    try{
      if(!ctx){ var AC = window.AudioContext || window.webkitAudioContext; if(!AC) return null; ctx = new AC(); }
      if(ctx.state === 'suspended') ctx.resume();
      return ctx;
    }catch(e){ return null; }
  }
  function tono(freq, ini, dur, tipo, vol, hasta){
    var a = audio(); if(!a) return;
    var t = a.currentTime + (ini||0);
    var o = a.createOscillator(), g = a.createGain();
    o.type = tipo || 'sine';
    o.frequency.setValueAtTime(freq, t);
    if(hasta) o.frequency.exponentialRampToValueAtTime(hasta, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.2, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(a.destination);
    o.start(t); o.stop(t + dur + 0.05);
  }
  function ruido(ini, dur, vol){
    var a = audio(); if(!a) return;
    var t = a.currentTime + (ini||0);
    var n = Math.floor(a.sampleRate * dur);
    var buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
    for(var i=0;i<n;i++) d[i] = (Math.random()*2-1) * (1 - i/n);
    var s = a.createBufferSource(), g = a.createGain(), f = a.createBiquadFilter();
    f.type = 'highpass'; f.frequency.value = 1200;
    g.gain.value = vol || 0.15;
    s.buffer = buf; s.connect(f); f.connect(g); g.connect(a.destination);
    s.start(t);
  }
  var sfx = {
    click: function(){ tono(660,0,.09,'triangle',.18); tono(880,.05,.1,'triangle',.14); },
    paso:  function(){ tono(520,0,.1,'sine',.18); tono(780,.08,.14,'sine',.16); },
    tic:   function(i){ tono(500 + i*40, 0, .05, 'square', .05); },
    error: function(){ tono(220,0,.18,'sawtooth',.12); tono(160,.12,.22,'sawtooth',.12); },
    cuerno:function(){ tono(300,0,.5,'sawtooth',.12,900); tono(305,0,.5,'square',.06,910); },
    pop:   function(){ ruido(0,.12,.2); tono(900,0,.08,'sine',.12,300); },
    triunfo:function(){
      var n = [523.25,659.25,783.99,1046.5,1318.5];
      n.forEach(function(f,i){ tono(f, i*.1, .35, 'triangle', .22); });
      [523.25,659.25,783.99,1046.5].forEach(function(f){ tono(f, .55, .9, 'sine', .14); });
      sfx.cuerno();
      setTimeout(sfx.pop, 120); setTimeout(sfx.pop, 420); setTimeout(sfx.pop, 760);
    }
  };

  $('btnSonido').addEventListener('click', function(){
    silencio = !silencio;
    this.textContent = silencio ? '🔇' : '🔊';
    if(!silencio) sfx.click();
  });

  /* ---------- CONFETI Y EFECTOS DE FIESTA ---------- */
  var cv = $('confeti'), cx = cv.getContext('2d'), parts = [], corriendo = false, W = 0, H = 0, DPR = 1;
  function ajustar(){
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = W * DPR; cv.height = H * DPR;
    cx.setTransform(DPR,0,0,DPR,0,0);
  }
  ajustar();
  window.addEventListener('resize', ajustar);
  var colores = ['#39B54A','#8CC63F','#006837','#F5B82E','#ffffff','#7ddc8a'];
  var emojis = ['🎉','🎊','⭐','💚','🌿','💰','✨','🚀'];

  function rafaga(x, y, n, vel){
    for(var i=0;i<n;i++){
      var ang = Math.random()*Math.PI*2, v = (Math.random()*.6+.4) * vel;
      var esEmoji = Math.random() < .14;
      parts.push({
        x:x, y:y,
        vx:Math.cos(ang)*v, vy:Math.sin(ang)*v - vel*.45,
        g:.22 + Math.random()*.12,
        w:6+Math.random()*7, h:8+Math.random()*10,
        r:Math.random()*6.28, vr:(Math.random()-.5)*.4,
        c:colores[Math.floor(Math.random()*colores.length)],
        e:esEmoji ? emojis[Math.floor(Math.random()*emojis.length)] : null,
        s:esEmoji ? 18+Math.random()*14 : 0,
        vida:0, max:140+Math.random()*80
      });
    }
    if(!corriendo){ corriendo = true; requestAnimationFrame(animar); }
  }
  function animar(){
    cx.clearRect(0,0,W,H);
    for(var i=parts.length-1;i>=0;i--){
      var p = parts[i];
      p.vida++; p.vy += p.g; p.vx *= .992; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      var alfa = Math.max(0, 1 - p.vida/p.max);
      if(alfa <= 0 || p.y > H + 40){ parts.splice(i,1); continue; }
      cx.save(); cx.globalAlpha = alfa; cx.translate(p.x,p.y); cx.rotate(p.r);
      if(p.e){ cx.font = p.s + 'px serif'; cx.textAlign='center'; cx.textBaseline='middle'; cx.fillText(p.e,0,0); }
      else { cx.fillStyle = p.c; cx.fillRect(-p.w/2,-p.h/2,p.w,p.h); }
      cx.restore();
    }
    if(parts.length){ requestAnimationFrame(animar); }
    else { corriendo = false; cx.clearRect(0,0,W,H); }
  }
  function fiesta(){
    if(reducir){ rafaga(W/2, H*.4, 40, 9); return; }
    var cant = W < 500 ? 70 : 110;
    rafaga(W*.5, H*.45, cant, 15);
    setTimeout(function(){ rafaga(W*.15, H*.6, cant*.7, 14); }, 250);
    setTimeout(function(){ rafaga(W*.85, H*.6, cant*.7, 14); }, 450);
    setTimeout(function(){ rafaga(W*.5, H*.3, cant*.8, 13); }, 900);
    // lluvia desde arriba
    var llueve = setInterval(function(){
      rafaga(Math.random()*W, -10, 6, 3);
    }, 140);
    setTimeout(function(){ clearInterval(llueve); }, 2200);
  }

  /* ---------- NAVEGACIÓN ---------- */
  var pasoActual = '1';
  var dialogos = {
    '1': ['🧑‍💼','¡Hola! Te voy a mostrar algo que casi nadie calcula 👀'],
    'rechazo': ['🤗','Sin presiones, aquí te espero cuando quieras 💚'],
    '2': ['🤓','Solo necesito tres datos y hago la magia ✨'],
    '3': ['🥳','¡Listo! Mira lo que encontré 👇']
  };
  function ir(n){
    n = String(n);
    var anterior = $('paso' + pasoActual);
    if(anterior) anterior.classList.remove('activo');
    var nuevo = $('paso' + n);
    nuevo.classList.add('activo');
    pasoActual = n;
    var d = dialogos[n];
    if(d){ $('avatar').textContent = d[0]; $('burbuja').textContent = d[1]; }
    var nivel = (n === '1' || n === 'rechazo') ? 1 : (n === '2' ? 2 : 3);
    var barras = document.querySelectorAll('.progreso b');
    for(var i=0;i<barras.length;i++){ barras[i].classList.toggle('on', i < nivel); }
    if(n === '2'){ setTimeout(function(){ try{ $('monto').focus({preventScroll:true}); }catch(e){} }, 350); }
    var tarjeta = document.querySelector('.card');
    if(tarjeta && tarjeta.getBoundingClientRect().top < 0){ tarjeta.scrollIntoView({behavior: reducir ? 'auto' : 'smooth', block:'start'}); }
  }

  document.querySelectorAll('[data-ir]').forEach(function(b){
    b.addEventListener('click', function(){
      var destino = b.getAttribute('data-ir');
      sfx.paso();
      ir(destino);
    });
  });

  /* ---------- CÁLCULO ---------- */
  function formato(v){
    try{ return v.toLocaleString('es-BO',{minimumFractionDigits:2, maximumFractionDigits:2}); }
    catch(e){ return v.toFixed(2); }
  }
  function mostrarError(txt, campos){
    $('error').textContent = txt;
    ['campoMonto','campoHoras'].forEach(function(id){ $(id).classList.remove('error'); });
    campos.forEach(function(id){ $(id).classList.add('error'); });
    var tarjeta = document.querySelector('.card');
    tarjeta.classList.remove('shake'); void tarjeta.offsetWidth; tarjeta.classList.add('shake');
    sfx.error();
  }
  function textosPorNivel(v){
    if(v >= 100) return {e:'🤩', t:'¡Increíble, ya superas la meta! 🏆', p:'Ya estás por encima de Bs 100 por hora. ¿Y si pudieras tener libertad de tiempo también?'};
    if(v >= 50)  return {e:'😎', t:'¡Vas por buen camino! 💪', p:'Estás a mitad de camino. ¿Quieres ganar Bs 100 por hora?'};
    if(v >= 20)  return {e:'🤔', t:'Puedes valer mucho más 🌱', p:'Tu esfuerzo merece más. ¿Quieres ganar Bs 100 por hora?'};
    return {e:'😮', t:'¡Tu hora vale más de lo que ganas! ⏰', p:'A este paso tu tiempo se está regalando. ¿Quieres ganar Bs 100 por hora?'};
  }

  function calcular(){
    var m = parseFloat($('monto').value);
    var d = parseFloat($('periodo').value);
    var h = parseFloat($('horas').value);

    if(!(m > 0) && !(h > 0)){ return mostrarError('Completa tu ingreso y tus horas de trabajo 🙏', ['campoMonto','campoHoras']); }
    if(!(m > 0)){ return mostrarError('Escribe cuánto ganas (un número mayor a 0) 💰', ['campoMonto']); }
    if(!(h > 0)){ return mostrarError('Escribe cuántas horas trabajas al día ⏰', ['campoHoras']); }
    if(h > 24){ return mostrarError('Un día tiene máximo 24 horas 😅', ['campoHoras']); }

    $('error').textContent = '';
    ['campoMonto','campoHoras'].forEach(function(id){ $(id).classList.remove('error'); });
    sfx.paso();

    var valor = m / (d * h);
    var nivel = textosPorNivel(valor);

    ir(3);
    $('avatar').textContent = nivel.e;
    $('burbuja').textContent = '¡Tadaaaa! 🎉 Mira tu resultado:';
    $('tituloRes').textContent = nivel.t;
    $('textoRes').textContent = nivel.p;
    $('relleno').style.width = '0%';
    $('textoMeta').textContent = 'Meta: Bs ' + META + ' 🎯';

    var duracion = reducir ? 0 : 1500;
    var inicio = null, ultimoTic = -1;
    function paso(ts){
      if(inicio === null) inicio = ts;
      var prog = duracion ? Math.min((ts - inicio) / duracion, 1) : 1;
      var suave = 1 - Math.pow(1 - prog, 3);
      $('precio').innerHTML = '<em>Bs</em>' + formato(valor * suave);
      var tic = Math.floor(prog * 14);
      if(tic !== ultimoTic && prog < 1){ ultimoTic = tic; sfx.tic(tic); }
      if(prog < 1){ requestAnimationFrame(paso); }
      else{
        $('precio').innerHTML = '<em>Bs</em>' + formato(valor);
        sfx.triunfo();
        fiesta();
      }
    }
    requestAnimationFrame(paso);
    setTimeout(function(){
      $('relleno').style.width = Math.min(100, (valor / META) * 100) + '%';
    }, 60);
  }

  $('btnCalcular').addEventListener('click', calcular);
  ['monto','horas'].forEach(function(id){
    $(id).addEventListener('keydown', function(e){ if(e.key === 'Enter'){ e.preventDefault(); calcular(); } });
    $(id).addEventListener('input', function(){ $('error').textContent=''; $('campoMonto').classList.remove('error'); $('campoHoras').classList.remove('error'); });
  });

  $('btnRepetir').addEventListener('click', function(){
    sfx.click();
    $('monto').value = ''; $('horas').value = '';
    ir(2);
  });

  $('btnSolucion').addEventListener('click', function(){
    sfx.click();
    rafaga(W/2, H*.7, 40, 10);
  });
  $('btnSolucion').setAttribute('href', SOLUCION);

})();
