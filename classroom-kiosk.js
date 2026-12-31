/* One classroom input and viewport policy, including the standalone DM screens. */
(function () {
  'use strict';
  const TOLERANCE = 2;
  const MIN_ZOOM = .28;
  const bounded = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
  function fitRatio(width, height, needWidth, needHeight) {
    return bounded(Math.min(width / Math.max(1, needWidth), height / Math.max(1, needHeight), 1), MIN_ZOOM, 1);
  }
  function blockSecondary(event) {
    if (event.type !== 'contextmenu' && event.button !== 2) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  }
  if (typeof module === 'object' && module.exports) {
    module.exports = {fitRatio, blockSecondary};
  }
  if (typeof document === 'undefined') return;
  for (const event of ['contextmenu', 'pointerdown', 'pointerup', 'mousedown', 'mouseup', 'auxclick']) {
    document.addEventListener(event, blockSecondary, {capture:true, passive:false});
  }
  if (!window.CSS || !CSS.supports('zoom', '0.8')) return;

  const panels = [
    'main', '.setup', '.setup-form', '.frz-setup-panel', '.snow-dialog', '.snow-overlay',
    '.arena-overlay', '.battle-quiz', '.battle-win', '.power-card', '.tutorial-visual',
    '.new-animal-card.inspecting', '.song-card', '.delivery-overlay', '.delivery-quiz',
    '.delivery-winner', '.touch-winner', '.garden-game .modal', '.garden-game .overlay',
    '.frenzy-game .modal', '.end-card', '.dialog', '.dm-class-list', '.dm-challenge',
    '.dm-monster-controls', '.dm-monster-main', '.dm-trial-stats', '.dm-pattern-grid',
    '.game[data-view^="dm"] .screen', '.characters', '.activity-lane', '.modal-card',
    '.sg-pause section', '.activity-pause>div', '.snow-ui',
    '.dragon-book-hub .copy', '.hub .step', '.story-copy', '.tutorial',
    '.snow-tutorial', '.snow-tutorial-visual', '.heist-guide', '.guide-content',
    '.pizza-time-setup', '.touch-setup', '.delivery-setup', '.heist-setup',
    '.frz-setup-wrap', '.question-modal', '.new-quiz', '.quiz-panel'
  ].join(',');
  const fitted = new Map();
  const props = ['--classroom-fit-zoom','--classroom-fit-width','--classroom-fit-height'];
  function clear(el) {
    el.removeAttribute('data-classroom-fit');
    props.forEach(p => el.style.removeProperty(p));
    fitted.delete(el);
  }
  function metrics(el) {
    const r = el.getBoundingClientRect();
    const borderX = Math.max(0, el.offsetWidth - el.clientWidth);
    const borderY = Math.max(0, el.offsetHeight - el.clientHeight);
    return {
      r, scale: r.width / Math.max(1, el.offsetWidth),
      needW: Math.max(el.offsetWidth, el.scrollWidth + borderX),
      needH: Math.max(el.offsetHeight, el.scrollHeight + borderY),
      over: el.scrollWidth > el.clientWidth + TOLERANCE || el.scrollHeight > el.clientHeight + TOLERANCE
    };
  }
  function apply(el, width, height, scale, zoom) {
    el.style.setProperty(props[0], zoom.toFixed(5));
    el.style.setProperty(props[1], (width / scale / zoom).toFixed(2) + 'px');
    el.style.setProperty(props[2], (height / scale / zoom).toFixed(2) + 'px');
    el.setAttribute('data-classroom-fit','measuring');
  }
  function fit(el) {
    let m = metrics(el);
    if (m.r.width < 10 || m.r.height < 10 || !el.offsetWidth || !el.offsetHeight) return;
    if (fitted.has(el)) {
      if (!m.over) return;
      clear(el);
      m = metrics(el);
    }
    const root = el.tagName === 'MAIN';
    const style = getComputedStyle(el);
    const scrollable = /auto|scroll/.test(style.overflowX + ' ' + style.overflowY);
    // Only fit real UI containers. An intentionally clipped animation/board
    // should not shrink the whole game when a sprite moves off its edge.
    const contentPanel = el.matches('.snow-ui,.dragon-book-hub .copy,.hub .step,.story-copy');
    if (!root && !scrollable && !contentPanel) return;
    const viewportW = document.documentElement.clientWidth;
    const viewportH = document.documentElement.clientHeight;
    const parent = el.parentElement;
    const pr = parent && parent.getBoundingClientRect();
    const ps = parent && getComputedStyle(parent);
    const inset = (s, key) => parseFloat(s && s[key]) || 0;
    const parentScale = parent && parent.offsetWidth ? pr.width / parent.offsetWidth : 1;
    let width = Math.min(m.r.width, viewportW);
    let height = Math.min(m.r.height, viewportH);
    if (root) {
      width = Math.min(width, viewportW - Math.max(0,m.r.left) - inset(ps,'paddingRight'));
      height = Math.min(height, viewportH - Math.max(0,m.r.top) - inset(ps,'paddingBottom') - inset(style,'marginBottom'));
    } else if (pr && pr.height > 0) {
      width = Math.min(width, Math.max(1, pr.width - (inset(ps,'paddingLeft')+inset(ps,'paddingRight')) * parentScale));
      height = Math.min(height, Math.max(1, pr.height - (inset(ps,'paddingTop')+inset(ps,'paddingBottom')) * parentScale));
    }
    if (width < 10 || height < 10) return;
    const outside = m.r.width > width + TOLERANCE || m.r.height > height + TOLERANCE;
    const flowOutside = root && Array.from(el.children).some(child => {
      const cs = getComputedStyle(child);
      if (cs.display === 'none' || /absolute|fixed/.test(cs.position)) return false;
      const cr = child.getBoundingClientRect();
      return cr.bottom > m.r.bottom + TOLERANCE || cr.right > m.r.right + TOLERANCE;
    });
    if (!outside && (!m.over || (!scrollable && root && /hidden|clip/.test(style.overflowY) && !flowOutside))) return;
    let zoom = fitRatio(width, height, m.needW*m.scale, m.needH*m.scale);
    if (zoom >= .999) return;
    zoom = Math.max(MIN_ZOOM, zoom * .985);
    // CSS layout can change when the available logical width increases.
    // Re-measure rather than assuming a one-pass scale is sufficient.
    for (let attempt=0; attempt<5; attempt++) {
      apply(el,width,height,m.scale,zoom);
      const next = metrics(el);
      if (!next.over) {
        el.setAttribute('data-classroom-fit','complete');
        el.scrollTop = el.scrollLeft = 0;
        fitted.set(el,true);
        return;
      }
      if (zoom <= MIN_ZOOM) break;
      zoom = Math.max(MIN_ZOOM,zoom * fitRatio(el.offsetWidth,el.offsetHeight,next.needW,next.needH) * .985);
    }
    // Keep all controls reachable if an unusually narrow/zoomed viewport
    // cannot accommodate the display even at the minimum scale.
    el.setAttribute('data-classroom-fit','fallback');
    fitted.set(el,true);
  }
  let pending = false, reset = false, previousStage = '';
  const stageAttrs = ['data-phase','data-view','data-stage','data-kind','data-game','data-pizza-phase','data-delivery-phase','data-touch-phase','data-heist-view'];
  function stageKey() {
    return [document.body, document.querySelector('main'), document.querySelector('#snow-ui'), document.querySelector('#screen')].filter(Boolean)
      .map(el => stageAttrs.map(a => el.getAttribute(a)||'').join('|')).join('/') +
      '/' + [...document.querySelectorAll('#screen,#snow-ui,#app,#heist-app')].map(el=> {
        const first=el.firstElementChild;
        return first ? first.tagName+':'+[...first.classList].filter(c=>/setup|menu|battle|play|guide|tutorial|screen|view|win|dm|character|result|stage/.test(c)).join('.') : '';
      }).join('/');
  }
  function refresh() {
    pending = false;
    const nextStage = stageKey();
    if (reset || nextStage !== previousStage) {
      for (const el of fitted.keys()) clear(el);
      reset = false;
      previousStage = nextStage;
    }
    for (const el of fitted.keys()) if (!el.isConnected) fitted.delete(el);
    // Children first, so a single crowded settings panel does not shrink
    // the game viewport or surrounding artwork.
    const nodes = [...document.querySelectorAll(panels)].reverse();
    nodes.forEach(fit);
  }
  function schedule(force = false) {
    reset = reset || force === true;
    if (pending) return;
    pending = true;
    setTimeout(refresh, 70);
  }
  function start() {
    schedule(true);
    new MutationObserver(records => {
      if (records.some(r => r.type === 'attributes' ||
          [...r.addedNodes,...r.removedNodes].some(n => n.nodeType === 1))) schedule();
    }).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden',...stageAttrs]});
    window.addEventListener('resize',()=>schedule(true));
    window.addEventListener('pageshow',()=>schedule(true));
    document.addEventListener('fullscreenchange',()=>schedule(true));
    document.addEventListener('camp-assist-change',()=>schedule(true));
    window.addEventListener('load',()=>schedule(true));
    if (document.fonts) document.fonts.ready.then(()=>schedule(true));
    document.addEventListener('load', e=>{if(e.target.tagName==='IMG')schedule();},true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',start,{once:true});
  else start();
})();
