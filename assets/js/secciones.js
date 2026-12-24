(function () {
  'use strict'
  // Funciones: cada botón enseña su pantalla
  var botones = [].slice.call(document.querySelectorAll('.visor-botones button'))
  botones.forEach(function (boton) {
    boton.addEventListener('click', function () {
      botones.forEach(function (b) {
        b.setAttribute('aria-pressed', String(b === boton))
        document.getElementById(b.getAttribute('aria-controls')).classList.toggle('elegida', b === boton)
      })
    })
  })

  // El WhatsApp flotante se quita donde ya hay un botón de WhatsApp a la vista
  if (window.IntersectionObserver) {
    var flotante = document.querySelector('.flotante')
    var aLaVista = []
    var ojo = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        aLaVista = aLaVista.filter(function (x) { return x !== e.target })
        if (e.isIntersecting) aLaVista.push(e.target)
      })
      flotante.classList.toggle('fuera', aLaVista.length > 0)
    })
    ;[].forEach.call(document.querySelectorAll('.boton-linea, .escena, .tablilla'), function (x) { ojo.observe(x) })
  }

  // De la libreta a Gesnes: al llegar a cada fila pasa el escáner y la cifra sube, una sola vez
  if (!window.IntersectionObserver || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  function miles(n) { return String(n).replace(/\B(?=(\d{3})+$)/g, '.') }
  function contar(el) {
    var fin = Number(el.getAttribute('data-cuenta'))
    var inicio = null
    requestAnimationFrame(function paso(t) {
      if (inicio === null) inicio = t
      var p = Math.min(1, (t - inicio) / 1100)
      el.textContent = miles(Math.round(fin * (1 - Math.pow(1 - p, 3))))
      if (p < 1) requestAnimationFrame(paso)
    })
  }
  var vigia = new IntersectionObserver(function (entradas) {
    entradas.forEach(function (e) {
      if (!e.isIntersecting) return
      vigia.unobserve(e.target)
      e.target.classList.add('visto')
      var cifra = e.target.parentNode.querySelector('[data-cuenta]')
      if (cifra) contar(cifra)
    })
  }, { threshold: 0.4 })
  ;[].forEach.call(document.querySelectorAll('.marco'), function (m) { vigia.observe(m) })
})()
