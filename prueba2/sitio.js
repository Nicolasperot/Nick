/* Nick Perot · comportamiento compartido */
(function(){
  /* CONFIGURACIÓN
     AGENDA  pegá acá la dirección de tu agenda de 30 minutos (Google Calendar, Cal.com, Calendly)
             y los botones "Agendar una primera conversación" pasan a abrirla. */
  var AGENDA = "";
  var ENVIO = "https://script.google.com/macros/s/AKfycbx0BLyUwZZXaGh8hqsRaKnth571244ekabk9Bb7Bq6D5_6laIC-Lu2GUlNz-ElToF9LJg/exec";
  var CLAVE = "6Lc4A28sAAAAAA5iWDiguVk_O2KZNR4KBycQKv0k";

  var d = document, $ = function(s,c){return (c||d).querySelector(s)}, $$ = function(s,c){return Array.prototype.slice.call((c||d).querySelectorAll(s))};
  d.documentElement.classList.add("js");

  /* menú */
  var nav = $(".nav"), boton = $(".menu");
  function fijar(){ nav.classList.toggle("fija", scrollY > 24); }
  addEventListener("scroll", fijar, {passive:true}); fijar();
  function abrir(si){ nav.classList.toggle("abierta", si); boton.setAttribute("aria-expanded", si); boton.textContent = si ? "Cerrar" : "Menú"; d.body.style.overflow = si ? "hidden" : ""; }
  boton.addEventListener("click", function(){ abrir(!nav.classList.contains("abierta")); });
  $$(".nav a").forEach(function(a){ a.addEventListener("click", function(){ abrir(false); }); });
  addEventListener("keydown", function(e){ if(e.key === "Escape" && nav.classList.contains("abierta")){ abrir(false); boton.focus(); } });
  matchMedia("(min-width:1001px)").addEventListener("change", function(){ abrir(false); });

  /* agenda */
  if(AGENDA) $$("[data-agenda]").forEach(function(a){ a.href = AGENDA; a.target = "_blank"; a.rel = "noopener"; });

  /* publicaciones */
  var MES = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
  function el(t,c,x){ var n = d.createElement(t); if(c) n.className = c; if(x) n.textContent = x; return n; }
  function ficha(p){
    var a = el("article","pub"), m = el("div","meta"), h = el("h3"), l = el("a","",p.titulo), f = p.fecha.split("-"), t = el("time","",MES[f[1]-1] + " " + f[0]);
    t.dateTime = p.fecha.slice(0,7); m.append(el("b","",p.categoria), t); l.href = p.url; h.append(l);
    var s = el("span","seguir",p.categoria === "Materiales académicos" ? "Abrir material" : "Continuar leyendo"); s.setAttribute("aria-hidden","true");
    a.append(m, h, el("p","",p.texto), s); return a;
  }
  var todas = window.PUBLICACIONES || [], MAT = "Materiales académicos";
  var orden = function(a,b){ return a.fecha < b.fecha ? 1 : a.fecha > b.fecha ? -1 : 0; };
  var notas = todas.filter(function(p){return p.categoria !== MAT}).sort(orden), mats = todas.filter(function(p){return p.categoria === MAT});
  var tres = $("#destacadas");
  if(tres){
    var fijas = notas.filter(function(p){return p.destacada});
    fijas.concat(notas.filter(function(p){return !p.destacada})).slice(0,3).forEach(function(p){ tres.append(ficha(p)); });
  }
  var lista = $("#listado");
  if(lista){
    var clave = {"inteligencia-artificial":"Inteligencia artificial","educacion":"Educación","derecho":"Derecho y tecnología","materiales":MAT};
    var ver = function(id){
      var c = clave[id]; lista.textContent = "";
      (c === MAT ? mats : c ? notas.filter(function(p){return p.categoria === c}) : notas.concat(mats)).forEach(function(p){ lista.append(ficha(p)); });
      $$(".filtros button").forEach(function(b){ b.setAttribute("aria-pressed", b.dataset.f === (c ? id : "todas")); });
    };
    $$(".filtros button").forEach(function(b){ b.addEventListener("click", function(){ history.replaceState(null,"", b.dataset.f === "todas" ? location.pathname : "#" + b.dataset.f); ver(b.dataset.f); }); });
    addEventListener("hashchange", function(){ ver(location.hash.slice(1)); }); ver(location.hash.slice(1));
  }

  /* aparición suave */
  if("IntersectionObserver" in window){
    var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add("on"); io.unobserve(e.target); } }); }, {rootMargin:"0px 0px -6% 0px"});
    $$(".rv").forEach(function(n){ io.observe(n); });
  } else $$(".rv").forEach(function(n){ n.classList.add("on"); });

  /* método CAEI, se enciende con el desplazamiento */
  var caei = $(".caei");
  if(caei){
    var pasos = $$(".pasos li"), zona = $(".pasos");
    var pinta = function(){
      var r = zona.getBoundingClientRect(), v = innerHeight, p = Math.max(0, Math.min(1, (v*.86 - r.top) / (v*.5)));
      caei.style.setProperty("--p", p.toFixed(3));
      pasos.forEach(function(li,i){ var t = li.getBoundingClientRect().top; li.classList.toggle("on", innerWidth > 1000 ? p > (i+.4)/4 : t < v*.74); });
    };
    addEventListener("scroll", pinta, {passive:true}); addEventListener("resize", pinta); pinta();
  }

  /* índice de capítulos de Sobre Nick */
  var caps = $(".caps");
  if(caps){
    var ls = $$("a",caps), sec = ls.map(function(a){ return $(a.getAttribute("href")); }), rot = $(".caps-n");
    var ubicar = function(){
      var k = -1; sec.forEach(function(x,i){ if(x.getBoundingClientRect().top < innerHeight*.45) k = i; });
      caps.classList.toggle("ver", k >= 0 && $("footer.dark").getBoundingClientRect().top > innerHeight - 40);
      ls.forEach(function(a,i){ if(i === k) a.setAttribute("aria-current","true"); else a.removeAttribute("aria-current"); });
      if(k >= 0) rot.textContent = "Capítulo " + (k+1) + " de " + ls.length;
    };
    addEventListener("scroll", ubicar, {passive:true}); addEventListener("resize", ubicar); ubicar();
    ls.forEach(function(a){ a.addEventListener("click", function(){ caps.open = false; }); });
    d.addEventListener("click", function(e){ if(!caps.contains(e.target)) caps.open = false; });
    addEventListener("keydown", function(e){ if(e.key === "Escape" && caps.open){ caps.open = false; $("summary",caps).focus(); } });
  }

  /* Método CAEI interactivo */
  var tabs = $$(".letras [role=tab]");
  if(tabs.length){
    var act = 0, ir = function(k,foco){
      act = (k + tabs.length) % tabs.length;
      tabs.forEach(function(b,i){ var si = i === act; b.setAttribute("aria-selected",si); b.tabIndex = si ? 0 : -1; $("#et-"+i).hidden = !si; });
      $("#sig").textContent = act === tabs.length-1 ? "Volver a empezar el ciclo" : "Siguiente etapa";
      if(foco) tabs[act].focus();
    };
    tabs.forEach(function(b,i){ b.addEventListener("click", function(){ ir(i); }); b.addEventListener("keydown", function(e){ if(e.key === "ArrowRight"){ e.preventDefault(); ir(act+1,true); } if(e.key === "ArrowLeft"){ e.preventDefault(); ir(act-1,true); } }); });
    $("#sig").addEventListener("click", function(){ ir(act+1); }); ir(0);
  }

  /* actividades con fecha confirmada */
  var ag = $("#actividades"), hoy = new Date(); hoy = hoy.getFullYear() + "-" + ("0"+(hoy.getMonth()+1)).slice(-2) + "-" + ("0"+hoy.getDate()).slice(-2);
  var prox = (window.ACTIVIDADES || []).filter(function(a){ return a.fecha >= hoy; }).sort(function(a,b){ return a.fecha < b.fecha ? -1 : 1; });
  if(ag && prox.length){
    ag.textContent = ""; var ul = el("ul","fechas");
    prox.forEach(function(a){ var f = a.fecha.split("-"), li = el("li"), s = el("span"); li.append(el("b","",+f[2] + " de " + MES[f[1]-1].toLowerCase())); s.append(a.tipo + ". "); if(a.url){ var l = el("a","",a.titulo); l.href = a.url; s.append(l); } else s.append(a.titulo); if(a.lugar) s.append(" (" + a.lugar + ")"); li.append(s); ul.append(li); });
    ag.append(ul);
  }

  /* formularios. reCAPTCHA se carga recién cuando alguien empieza a completar uno */
  var cap;
  function captcha(){
    if(!cap) cap = new Promise(function(ok,no){
      var s = d.createElement("script"); s.src = "https://www.google.com/recaptcha/api.js?render=" + CLAVE;
      s.onload = function(){ grecaptcha.ready(ok); }; s.onerror = function(){ cap = null; no(new Error("captcha")); }; d.head.append(s);
    });
    return cap;
  }
  var limpio = function(s){ return String(s || "").replace(/[<>]/g,"").trim(); };
  function enviar(accion, datos){
    return captcha().then(function(){ return grecaptcha.execute(CLAVE,{action:accion}); }).then(function(tk){
      datos.action = accion; datos["g-recaptcha-response"] = tk;
      return fetch(ENVIO,{method:"POST",body:new URLSearchParams(datos)});
    }).then(function(r){ return r.text().then(function(t){ if(!r.ok || /^\s*error/i.test(t)) throw new Error(t.slice(0,80)); return t; }); });
  }
  function montar(id, accion, armar, bien, mal){
    var f = $(id); if(!f) return;
    var e = $(".estado",f), b = $("button[type=submit]",f), txt = b.textContent;
    f.noValidate = true;
    f.addEventListener("focusin", function(){ captcha().catch(function(){}); }, {once:true});
    f.addEventListener("input", function(v){ v.target.removeAttribute("aria-invalid"); });
    f.addEventListener("submit", function(ev){
      ev.preventDefault(); if(b.disabled) return;
      var malos = $$("input,select,textarea",f).filter(function(c){ var x = !c.checkValidity() || (c.required && !c.value.trim()); if(x) c.setAttribute("aria-invalid","true"); return x; });
      if(malos.length){ e.className = "estado mal"; e.textContent = malos[0].type === "email" && malos[0].value ? "Revisá el correo electrónico." : "Completá los campos marcados."; malos[0].focus(); return; }
      if(f.sitio && f.sitio.value) return;
      b.disabled = true; b.textContent = "Enviando"; e.className = "estado"; e.textContent = "";
      enviar(accion, armar(f)).then(function(){ e.textContent = bien; f.reset(); }, function(){ e.className = "estado mal"; e.textContent = mal; }).then(function(){ b.disabled = false; b.textContent = txt; });
    });
  }
  montar("#form-contacto","contact",function(f){
    var org = limpio(f.institucion.value);
    return {name:limpio(f.nombre.value), email:limpio(f.correo.value), reason:limpio(f.motivo.value), message:(org ? "Institución u organización: " + org + "\n\n" : "") + limpio(f.mensaje.value)};
  },"Gracias por escribirme. Tu mensaje llegó y te respondo dentro de las 24 a 48 horas hábiles.","El mensaje quedó sin enviar. Probá de nuevo o escribime a contacto@nickperot.com.");
  montar("#form-newsletter","newsletter",function(f){ return {email:limpio(f.correo.value)}; },
    "Listo, recibimos tu suscripción.","La suscripción quedó sin completar. Podés hacerla en nickperot.substack.com.");

  /* botones que eligen el motivo de contacto */
  $$("[data-motivo]").forEach(function(a){ a.addEventListener("click", function(){ var s = $("#motivo"); if(s) s.value = a.dataset.motivo; }); });
})();
