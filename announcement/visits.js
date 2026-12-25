// Public announcement only. Load the provider once after explicit consent.
(() => {
  'use strict'
  const id = 115623125
  const site = 'https://play.harma.cc'
  const key = 'harma.play.analytics.v1'
  const element = name => document.getElementById(name)
  const panel = element('play-consent'), prefs = element('pc-prefs')
  const allow = element('pc-yes'), deny = element('pc-no')
  const status = element('pc-state'), settings = element('pc-settings')
  if (!panel || !prefs || !allow || !deny || !settings || !status ||
      location.origin !== site || !['/', '/index.html', '/o-igre/', '/o-igre/index.html'].includes(location.pathname)) return

  const read = () => { try { return localStorage.getItem(key) } catch { return null } }
  function save(v) {
    try { localStorage.setItem(key, v); return read() === v } catch { return false }
  }
  const sources = ['threads','telegram','challenge']
  const media = ['social','share']
  const content = ['reply','launch','profile','result','day']
  function pageURL() {
    const u = new URL(location.href)
    const clean = new URL(u.pathname.replace(/index\.html$/, ''), site)
    for (const [k,v] of [['utm_source',sources],['utm_medium',media],['utm_campaign',['harma_cat']],['utm_content',content]]) {
      const field = u.searchParams.get(k)
      if (v.includes(field)) clean.searchParams.set(k,field)
    }
    return clean.href
  }
  function originOf(ref) {
    try {
      const u = new URL(ref)
      if (/^https?:$/.test(u.protocol)) return u.origin + '/'
    } catch {}
    return ''
  }
  let enabled = false, started = false, blocked = false
  let tag = null
  let choice = read()
  function update() {
    const on = choice === 'yes'
    prefs.hidden = false
    status.textContent = on ? (blocked ? 'Счётчик недоступен' : 'Разрешена') : choice === 'no' ? 'Выключена' : ''
    panel.hidden = on || choice === 'no'
    settings.setAttribute('aria-expanded',String(!panel.hidden))
    deny.textContent = on ? 'Отключить' : 'Без статистики'
    allow.textContent = on ? 'Оставить включённой' : 'Разрешить'
  }
  function fail() {
    enabled = false
    blocked = true
    if (choice === 'yes') status.textContent = 'Счётчик недоступен'
  }
  function start() {
    if (started || choice !== 'yes' || read() !== 'yes' || window.ym) return
    enabled = started = true
    try {
      window.ym = function () { (window.ym.a = window.ym.a || []).push(arguments) }
      window.ym.l = Date.now()
      tag = document.createElement('script')
      tag.async = true
      tag.referrerPolicy = 'no-referrer'
      tag.src = 'https://mc.yandex.ru/metrika/tag.js?id=' + id
      tag.onerror = fail
      window.ym(id, 'init', {
        ssr:true, url:pageURL(), referrer:originOf(document.referrer),
        webvisor:false, clickmap:false, trackLinks:false, trackHash:false,
        accurateTrackBounce:false, ecommerce:false, disableYtm:true, sendTitle:false
      })
      document.head.append(tag)
    } catch { fail() }
  }
  function stop() {
    enabled = false
    if (!started) return
    try { tag?.remove(); if (Array.isArray(window.ym?.a)) window.ym.a.length = 0 } catch {}
    location.reload()
  }
  settings.addEventListener('click', () => {
    if (panel.parentNode === prefs && !panel.hidden) {
      panel.hidden = true
      settings.setAttribute('aria-expanded', 'false')
      return
    }
    prefs.append(panel)
    panel.hidden = false
    settings.setAttribute('aria-expanded','true')
    panel.scrollIntoView({block:'nearest'})
    allow.focus({preventScroll:true})
  })
  function choose(v) {
    const fromFooter = panel.parentNode === prefs
    const saved = save(v)
    choice = saved ? v : 'no'
    update()
    if (fromFooter) settings.focus({preventScroll:true})
    if (!saved) status.textContent = 'Выбор не сохранён. Статистика выключена.'
    if (choice === 'yes') start()
    else stop()
  }
  allow.addEventListener('click', () => choose('yes'))
  deny.addEventListener('click', () => choose('no'))
  function sync() {
    const current = read()
    if (current === choice) return
    choice = current
    update()
    if (current !== 'yes') stop()
    else start()
  }
  window.addEventListener('storage', e => { if (!e.key || e.key === key) sync() })
  window.addEventListener('pageshow', sync)
  const links = new Map([
    ['#missions', 'cat_plans'], ['/o-igre/', 'cat_about'],
    ['https://t.me/harecrypta', 'cat_telegram'],
    ['https://www.threads.com/@rencrypta/post/DhVa7C_CGar', 'cat_discussion']
  ])
  document.addEventListener('click', e => {
    if (!enabled || choice !== 'yes' || read() !== 'yes' || e.defaultPrevented) return
    const link = e.target.closest?.('a[href]')
    const event = link && links.get(link.getAttribute('href'))
    if (event) try { window.ym(id,'reachGoal',event) } catch { fail() }
  })
  update()
  if (choice === 'yes') start()
})()
