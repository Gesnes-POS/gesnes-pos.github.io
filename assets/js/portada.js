// JavaScript de siempre, sin ?. ni similares: tiene que funcionar en el Chrome 66 de los Android 9 sin actualizar.
(function () {
  'use strict'
  var raiz = document.documentElement
  raiz.classList.add('js')

  var APK = 'descargas/0.22.0/Gesnes-0.22.0.apk'

  // Sistema y peso según el aparato. En Android los botones bajan la APK directamente y la de Windows queda en Descargar;
  // en iPhone y iPad la de Windows se anuncia sin enlace: es de github.com y allí abre la app de GitHub;
  // en Windows hay un enlace a la otra. Si no se reconoce (Mac…), se queda el texto del HTML.
  function ponerNota() {
    var ua = navigator.userAgent
    var android = /Android/i.test(ua)
    var nota = document.getElementById('nota-descarga') // solo está en la portada
    // El iPad dice ser un Mac, pero los Mac no tienen pantalla táctil
    var iphone = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)
    if (iphone) {
      raiz.classList.add('iphone')
      var exe = document.querySelector('.para-windows a[download]') // solo está en Descargar
      if (exe) {
        var aviso = document.createElement('p')
        aviso.className = 'sin-enlace'
        aviso.innerHTML = '<strong>Para bajarla, abre <span>gesnes-pos.github.io</span> en tu computadora.</strong>'
        exe.parentNode.replaceChild(aviso, exe)
      }
    }
    if (android) {
      raiz.classList.add('android')
      ;[].forEach.call(document.querySelectorAll('a[href="descargar.html"]'), function (a) {
        a.setAttribute('href', APK)
        a.setAttribute('download', '')
      })
    }
    if (!nota || !(android || /Windows NT/i.test(ua))) return
    nota.textContent = android ? 'Android 9 o posterior · 19\u00a0MB · ' : 'Windows · 126\u00a0MB · '
    var otro = document.createElement('a')
    otro.href = 'descargar.html'
    otro.textContent = android ? 'También para Windows' : 'También para Android'
    nota.appendChild(otro)
  }

  // En pantallas anchas cada palabra enseña su captura: con el ratón encima, al tocarla o con el teclado.
  // En el teléfono solo se ve la primera parte y el titular es solo texto.
  function prepararLema() {
    var ancha = window.matchMedia('(min-width: 960px)')
    var palabras = [].slice.call(document.querySelectorAll('.palabra'))
    var aviso = document.createElement('p')
    aviso.className = 'solo-lectores'
    aviso.setAttribute('role', 'status')
    document.querySelector('.portada').appendChild(aviso)

    function parteDe(palabra) {
      return document.getElementById('parte-' + palabra.getAttribute('data-parte'))
    }

    function elegir(elegida) {
      palabras.forEach(function (p) {
        p.firstElementChild.setAttribute('aria-pressed', String(p === elegida))
        parteDe(p).classList.toggle('elegida', p === elegida)
      })
    }

    function montar() {
      palabras.forEach(function (palabra) {
        var texto = palabra.textContent
        palabra.textContent = texto
        if (!ancha.matches) return
        var boton = document.createElement('button')
        boton.type = 'button'
        boton.textContent = texto
        boton.setAttribute('aria-controls', parteDe(palabra).id)
        boton.addEventListener('mouseenter', function () {
          elegir(palabra)
        })
        boton.addEventListener('click', function () {
          elegir(palabra)
          aviso.textContent = parteDe(palabra).querySelector('figcaption').textContent
        })
        palabra.textContent = ''
        palabra.appendChild(boton)
      })
      if (ancha.matches) elegir(palabras[0])
    }

    ancha.addListener(montar) // addEventListener aquí no existe en los Safari viejos
    montar()
  }

  function prepararMenu() {
    var boton = document.querySelector('.menu-boton')
    var menu = document.getElementById('menu')

    function abrir(si) {
      menu.classList.toggle('abierto', si)
      boton.setAttribute('aria-expanded', String(si))
    }
    function fuera(destino) {
      return !menu.contains(destino) && !boton.contains(destino)
    }

    boton.addEventListener('click', function () {
      abrir(boton.getAttribute('aria-expanded') !== 'true')
    })
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) abrir(false)
    })
    document.addEventListener('click', function (e) {
      if (fuera(e.target)) abrir(false)
    })
    document.addEventListener('focusin', function (e) {
      if (fuera(e.target)) abrir(false)
    })
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && boton.getAttribute('aria-expanded') === 'true') {
        abrir(false)
        boton.focus()
      }
    })
  }

  // Al tocar una descarga, el cartel dice que ya está bajando y qué hacer después.
  // La pregunta «¿Cómo nos conociste?» sigue oculta: aún no hay adónde mandar la respuesta.
  // Para verla en el PC: abrir descargar.html#cartel y tocar una descarga.
  function prepararCartel() {
    var pregunta = location.protocol === 'file:' && location.hash === '#cartel'
    var iphone = raiz.classList.contains('iphone')
    var cartel = document.createElement('form')
    cartel.className = 'cartel'
    cartel.setAttribute('role', 'dialog')
    cartel.setAttribute('aria-labelledby', 'cartel-titulo')
    cartel.innerHTML = '<h2 id="cartel-titulo" tabindex="-1">Gesnes se está bajando.</h2>' +
      (iphone ? '<p>Gesnes no funciona en iPhone. Pásala a un teléfono Android para instalarla.</p>'
        : '<p>Cuando termine, ábrela para instalarla.</p>') +
      '<p class="solo-android">Te pedirá permiso para instalar apps desde el navegador. Dáselo, instala Gesnes y quítaselo después.</p>' +
      (pregunta ? '<fieldset><legend>¿Cómo nos conociste?</legend>' +
      '<label><input type="radio" name="origen" value="Instagram">Instagram</label>' +
      '<label><input type="radio" name="origen" value="Facebook">Facebook</label>' +
      '<label><input type="radio" name="origen" value="Otro">Otro</label></fieldset>' +
      '<input class="cartel-otro" type="text" name="otro" maxlength="80" aria-label="Otro" placeholder="Por ejemplo, me lo dijo Yanet" hidden>' +
      '<div class="cartel-botones"><button type="submit">Enviar</button>'
        : '<div class="cartel-botones"><a href="tutorial-instalar.html">Cómo instalarla, paso a paso</a>') +
      '<button type="button">Cerrar</button></div>'
    var otro = cartel.querySelector('.cartel-otro')
    var volver
    function cerrar() {
      if (!cartel.parentNode) return
      document.body.removeChild(cartel)
      volver.focus()
    }
    cartel.addEventListener('change', function () {
      if (otro) otro.hidden = !cartel.querySelector('[value="Otro"]').checked
    })
    cartel.addEventListener('submit', function (e) {
      e.preventDefault() // shortcut: no se envía nada; conectarlo cuando haya adónde
      cerrar()
    })
    cartel.querySelector('[type="button"]').addEventListener('click', cerrar)
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') cerrar()
    })
    ;[].forEach.call(document.querySelectorAll('a[download]'), function (a) {
      a.addEventListener('click', function () {
        volver = a
        // En un Android, la de Windows no se abre ahí: hay que llevarla a la computadora
        var ajena = raiz.classList.contains('android') && !!a.closest('.para-windows')
        cartel.classList.toggle('para-pc', ajena)
        if (!iphone) cartel.querySelector('p').textContent = ajena
          ? 'Cuando termine, pásala a una computadora con Windows para instalarla.'
          : 'Cuando termine, ábrela para instalarla.'
        document.body.appendChild(cartel)
        cartel.querySelector('h2').focus()
      })
    })
  }

  document.addEventListener('DOMContentLoaded', function () {
    ponerNota()
    if (document.querySelector('.portada')) prepararLema()
    prepararMenu()
    prepararCartel()
  })
})()
