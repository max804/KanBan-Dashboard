(() => {
  const STORAGE_KEY = 'ai-kanban-layout-v3';
  const shell = document.querySelector('.app-shell');
  const drawer = document.querySelector('#layoutDrawer');
  const themeButton = document.querySelector('[data-action="theme"]');
  const layoutButton = document.querySelector('[data-action="layout"]');
  const restoreTray = document.querySelector('#restoreTray');
  const restoreMenu = document.querySelector('#restoreMenu');
  const restoreItems = document.querySelector('#restoreItems');
  const regionNames = {sidebar:'Navigation',flow:'Orchestrierungs-Flow',kanban:'Kanban-Board',stats:'Performance-Leiste',agents:'Agenten-Toolbar',bottom:'Analyse-Fenster'};
  let state = {theme:'light',hiddenRegions:[],hiddenPanels:[],collapsedPanels:[],panelSizes:{},orders:{kanban:[],stats:[],bottom:[]}};

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || localStorage.getItem('ai-kanban-layout-v2') || 'null');
    if (saved) state = {...state,...saved,panelSizes:{...state.panelSizes,...(saved.panelSizes || {})},orders:{...state.orders,...(saved.orders || {})}};
    else if (matchMedia('(prefers-color-scheme: dark)').matches) state.theme = 'dark';
  } catch (_) {}

  const save = () => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) {} };
  const slug = value => value.toLowerCase().replace(/[^a-z0-9äöüß]+/g,'-').replace(/^-|-$/g,'');

  function decorateRegions(){
    document.querySelectorAll('.flow-heading,.agents-panel>.panel-heading').forEach(head => {
      if (head.querySelector('.region-toolbar')) return;
      const region = head.closest('[data-region]')?.dataset.region;
      if (!region) return;
      const tools = document.createElement('span');
      tools.className = 'region-toolbar';
      tools.innerHTML = `<button class="region-tool" data-hide-region="${region}" title="${regionNames[region]} ausblenden">×</button>`;
      head.appendChild(tools);
    });
  }

  function decoratePanels(){
    [['#kanban','.kanban-column','kanban','.column-title span:first-child'],['#statsRow','.stat-panel','stats','h3'],['#bottomDashboard','.bottom-panel','bottom','h3']].forEach(([containerSelector,panelSelector,group,headingSelector]) => {
      const container = document.querySelector(containerSelector);
      container.querySelectorAll(panelSelector).forEach((panel,index) => {
        const heading = panel.querySelector(headingSelector);
        const title = heading?.textContent.trim() || `Fenster ${index+1}`;
        panel.dataset.panelId ||= `${group}-${slug(title)}`;
        panel.dataset.panelGroup = group;
        panel.dataset.panelTitle = title;
        if (heading) heading.classList.add('panel-title');
        if (!panel.querySelector('.panel-tools')) {
          const tools = document.createElement('span');
          tools.className = 'panel-tools';
          tools.innerHTML = `<button class="panel-tool panel-grip" draggable="true" title="Fenster verschieben" aria-label="Fenster verschieben">⠿</button><button class="panel-tool" data-size-panel title="Breite ändern" aria-label="Breite ändern">1×</button><button class="panel-tool" data-collapse-panel title="Minimieren" aria-label="Minimieren">−</button><button class="panel-tool" data-hide-panel title="Ausblenden" aria-label="Ausblenden">×</button>`;
          panel.appendChild(tools);
          const resizeHandle = document.createElement('span');
          resizeHandle.className = 'panel-resize-handle';
          resizeHandle.dataset.resizeHeight = '';
          resizeHandle.title = 'Höhe ziehen';
          panel.appendChild(resizeHandle);
        }
      });
    });
  }

  function buildPanelToggles(){
    const host = document.querySelector('#panelToggles');
    host.innerHTML = '';
    document.querySelectorAll('[data-panel-id]').forEach(panel => {
      const title = panel.dataset.panelTitle || panel.dataset.panelId;
      const label = document.createElement('label');
      label.innerHTML = `<input type="checkbox" data-panel-toggle="${panel.dataset.panelId}" ${state.hiddenPanels.includes(panel.dataset.panelId)?'':'checked'}><span>${title}</span>`;
      host.appendChild(label);
    });
  }

  function restoreOrder(){
    Object.entries(state.orders).forEach(([group,ids]) => {
      const container = document.querySelector(group === 'kanban' ? '#kanban' : group === 'stats' ? '#statsRow' : '#bottomDashboard');
      ids.forEach(id => { const panel = container.querySelector(`[data-panel-id="${id}"]`); if (panel) container.appendChild(panel); });
    });
  }

  function updateRestoreTray(){
    const entries = [
      ...state.hiddenRegions.map(id => ({type:'region',id,title:regionNames[id] || id,kind:'Bereich'})),
      ...state.hiddenPanels.map(id => {
        const panel = document.querySelector(`[data-panel-id="${id}"]`);
        return {type:'panel',id,title:panel?.dataset.panelTitle || id,kind:'Fenster'};
      })
    ];
    restoreTray.hidden = entries.length === 0;
    document.body.classList.toggle('has-hidden-windows',entries.length > 0);
    document.querySelector('#restoreCount').textContent = entries.length;
    layoutButton.classList.toggle('has-hidden',entries.length > 0);
    layoutButton.dataset.hiddenCount = entries.length;
    restoreItems.innerHTML = '';
    entries.forEach(entry => {
      const button = document.createElement('button');
      button.className = 'restore-item';
      button.dataset[entry.type === 'region' ? 'restoreRegion' : 'restorePanel'] = entry.id;
      const title = document.createElement('span');
      title.textContent = entry.title;
      const kind = document.createElement('small');
      kind.textContent = `↶ ${entry.kind}`;
      button.append(title,kind);
      restoreItems.appendChild(button);
    });
    if (!entries.length) setRestoreMenu(false);
  }

  function setRestoreMenu(open){
    restoreMenu.classList.toggle('open',open);
    restoreMenu.setAttribute('aria-hidden',String(!open));
    document.querySelector('[data-action="restore-tray"]').setAttribute('aria-expanded',String(open));
  }

  function applyState(){
    document.documentElement.dataset.theme = state.theme;
    themeButton.textContent = state.theme === 'dark' ? '☀' : '☾';
    themeButton.title = state.theme === 'dark' ? 'Light Mode' : 'Dark Mode';
    shell.classList.toggle('sidebar-hidden',state.hiddenRegions.includes('sidebar'));
    shell.classList.toggle('agents-hidden',state.hiddenRegions.includes('agents'));
    document.querySelectorAll('[data-region]').forEach(el => el.classList.toggle('region-hidden',state.hiddenRegions.includes(el.dataset.region)));
    document.querySelectorAll('[data-region-toggle]').forEach(input => input.checked = !state.hiddenRegions.includes(input.dataset.regionToggle));
    document.querySelectorAll('[data-panel-id]').forEach(panel => {
      const id = panel.dataset.panelId;
      const size = state.panelSizes[id] || {};
      panel.classList.toggle('panel-hidden',state.hiddenPanels.includes(id));
      panel.classList.toggle('panel-collapsed',state.collapsedPanels.includes(id));
      panel.classList.toggle('panel-wide',size.width === 'wide');
      panel.classList.toggle('panel-full',size.width === 'full');
      panel.classList.toggle('panel-custom-height',Boolean(size.height));
      panel.style.height = size.height ? `${size.height}px` : '';
      const button = panel.querySelector('[data-collapse-panel]');
      if (button) { const collapsed = state.collapsedPanels.includes(id); button.textContent = collapsed ? '+' : '−'; button.title = collapsed ? 'Aufklappen' : 'Minimieren'; }
      const sizeButton = panel.querySelector('[data-size-panel]');
      if (sizeButton) { sizeButton.textContent = size.width === 'wide' ? '2×' : size.width === 'full' ? '↔' : '1×'; sizeButton.title = `Breite: ${size.width === 'wide' ? 'breit' : size.width === 'full' ? 'volle Zeile' : 'normal'} – klicken zum Ändern`; }
    });
    document.querySelectorAll('[data-panel-toggle]').forEach(input => input.checked = !state.hiddenPanels.includes(input.dataset.panelToggle));
    updateRestoreTray();
  }

  function setDrawer(open){
    drawer.classList.toggle('open',open);drawer.setAttribute('aria-hidden',String(!open));layoutButton.setAttribute('aria-expanded',String(open));
    if (open) setRestoreMenu(false);
  }

  function storeOrders(){
    ['kanban','stats','bottom'].forEach(group => {
      const container = document.querySelector(group === 'kanban' ? '#kanban' : group === 'stats' ? '#statsRow' : '#bottomDashboard');
      state.orders[group] = [...container.querySelectorAll('[data-panel-id]')].map(x => x.dataset.panelId);
    });
    save();
  }

  let draggedPanel = null;
  document.addEventListener('dragstart',event => {
    const grip = event.target.closest('.panel-grip');
    if (!grip) return;
    draggedPanel = grip.closest('[data-panel-id]');
    draggedPanel.classList.add('panel-dragging');
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain',draggedPanel.dataset.panelId);
  });
  document.addEventListener('dragover',event => {
    if (!draggedPanel) return;
    const target = event.target.closest(`[data-panel-group="${draggedPanel.dataset.panelGroup}"]`);
    if (!target || target === draggedPanel) return;
    event.preventDefault();
    document.querySelectorAll('.panel-drop-target').forEach(x => x.classList.remove('panel-drop-target'));
    target.classList.add('panel-drop-target');
  });
  document.addEventListener('drop',event => {
    if (!draggedPanel) return;
    const target = event.target.closest(`[data-panel-group="${draggedPanel.dataset.panelGroup}"]`);
    if (!target || target === draggedPanel) return;
    event.preventDefault();
    const rect = target.getBoundingClientRect();
    const sameRow = event.clientY >= rect.top && event.clientY <= rect.bottom;
    const before = sameRow ? event.clientX < rect.left + rect.width/2 : event.clientY < rect.top + rect.height/2;
    target.parentElement.insertBefore(draggedPanel,before ? target : target.nextSibling);
    document.querySelectorAll('.panel-drop-target').forEach(x => x.classList.remove('panel-drop-target'));
    storeOrders();toast('Fensterposition gespeichert');
  });
  document.addEventListener('dragend',() => {
    document.querySelectorAll('.panel-dragging,.panel-drop-target').forEach(x => x.classList.remove('panel-dragging','panel-drop-target'));
    draggedPanel = null;
  });

  let resizeSession = null;
  document.addEventListener('pointerdown',event => {
    const handle = event.target.closest('[data-resize-height]');
    if (!handle) return;
    const panel = handle.closest('[data-panel-id]');
    if (!panel || panel.classList.contains('panel-collapsed')) return;
    event.preventDefault();
    resizeSession = {panel,startY:event.clientY,startHeight:panel.getBoundingClientRect().height};
    panel.classList.add('panel-resizing');
  });
  document.addEventListener('pointermove',event => {
    if (!resizeSession) return;
    const height = Math.max(80,Math.min(720,Math.round(resizeSession.startHeight + event.clientY - resizeSession.startY)));
    resizeSession.panel.style.height = `${height}px`;
    resizeSession.panel.classList.add('panel-custom-height');
  });
  document.addEventListener('pointerup',() => {
    if (!resizeSession) return;
    const panel = resizeSession.panel;
    const id = panel.dataset.panelId;
    const height = Math.round(panel.getBoundingClientRect().height);
    state.panelSizes[id] = {...(state.panelSizes[id] || {}),height};
    panel.classList.remove('panel-resizing');
    resizeSession = null;
    save();toast('Fensterhöhe gespeichert');
  });

  document.addEventListener('click',event => {
    if (event.target.closest('[data-action="theme"]')) { state.theme = state.theme === 'dark' ? 'light' : 'dark';applyState();save();toast(`${state.theme === 'dark'?'Dark':'Light'} Mode aktiviert`); }
    if (event.target.closest('[data-action="layout"]')) setDrawer(!drawer.classList.contains('open'));
    if (event.target.closest('[data-action="restore-tray"]')) { setDrawer(false);setRestoreMenu(!restoreMenu.classList.contains('open')); }
    if (event.target.closest('.drawer-close')) setDrawer(false);
    const hideRegion = event.target.closest('[data-hide-region]')?.dataset.hideRegion;
    if (hideRegion) { if (!state.hiddenRegions.includes(hideRegion)) state.hiddenRegions.push(hideRegion);applyState();save();toast(`${regionNames[hideRegion]} ausgeblendet – unten rechts wieder öffnen`); }
    const hidePanel = event.target.closest('[data-hide-panel]')?.closest('[data-panel-id]');
    if (hidePanel) { state.hiddenPanels = [...new Set([...state.hiddenPanels,hidePanel.dataset.panelId])];applyState();save();toast('Fenster ausgeblendet – unten rechts wieder öffnen'); }
    const collapsePanel = event.target.closest('[data-collapse-panel]')?.closest('[data-panel-id]');
    if (collapsePanel) { const id=collapsePanel.dataset.panelId;state.collapsedPanels=state.collapsedPanels.includes(id)?state.collapsedPanels.filter(x=>x!==id):[...state.collapsedPanels,id];applyState();save(); }
    const sizePanel = event.target.closest('[data-size-panel]')?.closest('[data-panel-id]');
    if (sizePanel) { const id=sizePanel.dataset.panelId,current=state.panelSizes[id]?.width || 'normal',next=current==='normal'?'wide':current==='wide'?'full':'normal';state.panelSizes[id]={...(state.panelSizes[id]||{}),width:next};applyState();save();toast(`Fensterbreite: ${next==='wide'?'breit':next==='full'?'volle Zeile':'normal'}`); }
    const restoreRegion = event.target.closest('[data-restore-region]')?.dataset.restoreRegion;
    if (restoreRegion) { state.hiddenRegions=state.hiddenRegions.filter(x=>x!==restoreRegion);applyState();save();toast(`${regionNames[restoreRegion]} wiederhergestellt`); }
    const restorePanel = event.target.closest('[data-restore-panel]')?.dataset.restorePanel;
    if (restorePanel) { state.hiddenPanels=state.hiddenPanels.filter(x=>x!==restorePanel);applyState();save();toast('Fenster wiederhergestellt'); }
    if (event.target.closest('[data-restore-all]')) { state.hiddenRegions=[];state.hiddenPanels=[];applyState();save();toast('Alle Fenster wiederhergestellt'); }
    if (event.target.closest('[data-layout-reset]')) { state={theme:state.theme,hiddenRegions:[],hiddenPanels:[],collapsedPanels:[],panelSizes:{},orders:{kanban:[],stats:[],bottom:[]}};try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state))}catch(_){} location.reload(); }
  });
  document.addEventListener('change',event => {
    if (event.target.matches('[data-region-toggle]')) { const id=event.target.dataset.regionToggle;state.hiddenRegions=event.target.checked?state.hiddenRegions.filter(x=>x!==id):[...new Set([...state.hiddenRegions,id])];applyState();save(); }
    if (event.target.matches('[data-panel-toggle]')) { const id=event.target.dataset.panelToggle;state.hiddenPanels=event.target.checked?state.hiddenPanels.filter(x=>x!==id):[...new Set([...state.hiddenPanels,id])];applyState();save(); }
  });
  document.addEventListener('keydown',event => { if (event.key === 'Escape') { setDrawer(false);setRestoreMenu(false); } });

  decorateRegions();decoratePanels();restoreOrder();buildPanelToggles();applyState();
})();
