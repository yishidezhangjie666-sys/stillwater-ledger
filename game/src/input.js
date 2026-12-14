export function controls(action,up) {
  let pointer
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey) return
    const key=e.key.toLowerCase()
    if(![' ','tab','j','p','m','s','1','2','3','w','escape','enter'].includes(key))return
    e.preventDefault()
    if(!e.repeat) action(key===' '?'act':key==='tab'?'j':key)
  })
  window.addEventListener('keyup',e=>{if(e.key===' ')up()})
  document.addEventListener('pointerdown',e=>{
    if(e.button!==0 || !e.isPrimary)return
    const button=e.target.closest('[data-key]')
    if(!button||button.disabled)return
    e.preventDefault()
    if(button.dataset.key==='act') pointer=e.pointerId
    action(button.dataset.key)
  })
  for(const event of ['pointerup','pointercancel'])
    window.addEventListener(event,e=>{
      if(pointer===e.pointerId){pointer=null;up()}
    })
  window.addEventListener('blur',()=>action('blur'))
}
