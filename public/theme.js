// Light or dark, decided before the page paints so it never flashes the
// wrong one. A visitor's own choice (the sun/moon button) wins; until they
// make one, the page follows their system setting, and keeps following it
// if that changes while the page is open. A separate file because the
// site's security policy runs no inline scripts.
(function () {
  var root = document.documentElement
  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: light)') : null
  function saved() {
    try { var t = localStorage.getItem('theme'); return t === 'light' || t === 'dark' ? t : null } catch (e) { return null }
  }
  function apply() {
    var t = saved() || (mq && mq.matches ? 'light' : 'dark')
    root.setAttribute('data-theme', t)
    var meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', t === 'light' ? '#f6f4ef' : '#100f0f')
  }
  apply()
  if (mq) {
    var onChange = function () { if (!saved()) apply() }
    if (mq.addEventListener) mq.addEventListener('change', onChange)
    else if (mq.addListener) mq.addListener(onChange)
  }
})()
