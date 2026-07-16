const flow = [
  {type:'card',tone:'blue',title:'1. Import',nodes:[['▤','Markdown','5'],['⌘','Hermes','7'],['●','GitHub','11']],meta:'Gesamt: 23'},
  {type:'arrow'},
  {type:'card',tone:'purple',title:'2. Orchestrierung (GrafNet)',nodes:[['▣','Wissens-Lookup','23  · 95%'],['◈','Agenten-Entscheidungen','18  · 78%'],['➤','Telegram Fallback','5  · Manuell']],meta:'Erfolgsquote: 87%'},
  {type:'arrow'},
  {type:'single',tone:'blue',title:'3. Kanban Verarbeitung',icon:'◉',label:'In Arbeit',value:'18',progress:68,meta:'Durchsatz: 34/h'},
  {type:'arrow'},
  {type:'single',tone:'orange',title:'4. Ausführung',icon:'⚙',label:'Agenten arbeiten',value:'12',progress:38,meta:'Aktive Tasks'},
  {type:'arrow'},
  {type:'card',tone:'green',title:'5. Synchronisation & Outputs',nodes:[['●','GitHub','9'],['⌘','Hermes','6'],['➤','Telegram','8']],meta:'Gesamt: 23'}
];

const columns = [
  {name:'Importiert',count:'9/5',done:'5 / 5',queue:0,progress:82,tasks:[
    ['IMP-101','Markdown: Anforderungen Utteen-Agent','Wissens-Agent',100,'synced',''],
    ['IMP-102','Hermes Endpoint Validierung','Wissens-Agent',100,'synced',''],
    ['IMP-103','Sync Basis R12 GitHub-Scan (Traces)','Coding-Agent',100,'synced',''] ]},
  {name:'Analyse',count:'4/5',done:'4 / 6',queue:2,progress:66,tasks:[
    ['ANA-201','Anforderungs-Klassifizierung','Wissens-Agent',78,'1  ♧2','orange'],
    ['ANA-202','Abhängigkeiten Graph bauen','Wissens-Agent',65,'♧2  ◴2','orange'],
    ['ANA-203','Impact-Analyse Kostencheck','Wissens-Agent',83,'♧1  ◴1','orange'] ]},
  {name:'Rückfragen',count:'3/4',done:'2 / 4',queue:2,progress:50,tasks:[
    ['RFQ-312','Unklare Authentifizierung Methode?','Telegram-Agent',0,'◷ 2h','blue','Telegram Rückfrage'],
    ['RFQ-313','Datenmodell Felder Datenschutz?','Telegram-Agent',0,'◷ 2h','blue','Telegram Rückfrage'] ]},
  {name:'Planung',count:'3 / 5',done:'3 / 5',queue:1,progress:60,tasks:[
    ['PLN-401','Umsetzungsplan API-Integration','Planungs-Agent',90,'◷2  ♧5','blue'],
    ['PLN-402','Datenmodell-Schema anpassen','Planungs-Agent',80,'♧2  ◴4','blue'],
    ['PLN-403','Technik definieren Review','Planungs-Agent',60,'♧2  ◴3','blue'] ]},
  {name:'Umsetzung',count:'5/5',done:'4 / 6',queue:1,progress:72,tasks:[
    ['DEV-501','API-Endpoint entwickeln','Coding-Agent',75,'♧3  ◴3','red','Lokales Modell'],
    ['DEV-502','Datenmigration implementieren','Coding-Agent',75,'♧4  ◴4','red'],
    ['DEV-503','Unit Tests schreiben','Coding-Agent',90,'♧2  ◴2','red'],
    ['DEV-504','Dokumentation aktualisieren','Wissens-Agent',0,'♧2  ◴2','red'] ]},
  {name:'Review',count:'3 / 5',done:'3 / 5',queue:2,progress:58,tasks:[
    ['REV-601','Code Review API Performance','Review-Agent',65,'♧2  ◴4','red'],
    ['REV-602','Security Review','GitHub-Agent',40,'♧2  ◴2','orange'],
    ['REV-603','Test & Coverage Prüfen','Review-Agent',70,'♧2  ◴2','red','Externe LLM'] ]},
  {name:'Erledigt',count:'4 / 4',done:'4 / 4',queue:0,progress:100,tasks:[
    ['DONE-701','Dokumentation aktualisieren','Wissens-Agent',100,'✓1  ◴1',''],
    ['DONE-702','Release Notes erstellen','Planungs-Agent',100,'✓1  ◴1',''],
    ['DONE-703','Deployment ausführen','Coding-Agent',100,'✓1  ◴1',''] ]}
];

const agents = [
  ['◈','GrafNet-Agent',100,92,'48,2K / 60K','#f2e7f3'],['▤','Wissens-Agent',100,88,'18,6K / 30K','#fff1bd'],
  ['</>','Coding-Agent',98,90,'216K / 350K','#def0db'],['⌕','Research-Agent',96,84,'98K / 150K','#ede8ff'],
  ['●','GitHub-Agent',100,96,'39,4K / 60K','#edf0f2'],['➤','Telegram-Agent',100,86,'28,3K / 60K','#dff4ff'],
  ['♙','Planungs-Agent',97,88,'44,3K / 100K','#e1f2e3']
];

function renderFlow(){
  document.querySelector('#flowRow').innerHTML=flow.map(item=>{
    if(item.type==='arrow') return '<div class="flow-arrow">→</div>';
    if(item.type==='single') return `<div class="flow-card single ${item.tone}"><h3>${item.title}</h3><span class="node-icon">${item.icon}</span><b>${item.label}</b><div class="progress"><span style="width:${item.progress}%;--bar:var(--blue)"></span></div><small class="flow-meta">${item.meta}</small><small style="position:absolute;bottom:9px;left:10px">${item.value}</small></div>`;
    return `<div class="flow-card ${item.tone}"><h3>${item.title}</h3><div class="nodes">${item.nodes.map(n=>`<div class="flow-node"><span class="node-icon">${n[0]}</span><b>${n[1]}</b><small><span class="ok">●</span>${n[2]}</small></div>`).join('')}</div><small class="flow-meta">${item.meta}</small></div>`
  }).join('');
}

function renderKanban(){
  document.querySelector('#kanban').innerHTML=columns.map((col,ci)=>`<article class="kanban-column" data-column="${ci}">
    <header class="column-head"><div class="column-title"><span>${col.name}</span><span>${col.count}&nbsp;&nbsp; ◇ ●</span></div><div class="column-stats"><div class="progress"><span style="width:${col.progress}%;--bar:${ci===2||ci===3||ci===4||ci===5?'var(--blue)':'var(--green)'}"></span></div><b>${col.done}</b><span>Queue: ${col.queue}</span></div></header>
    <div class="task-list">${col.tasks.map((t,ti)=>`<div class="task-card" draggable="true" data-task="${t[0]}"><div class="task-id">${t[0]}</div><div class="task-dots"><i class="dot ${t[5]||''}"></i><i class="dot ${t[5]==='red'?'red':''}"></i></div><h4>${t[1]}</h4>${t[6]?`<span class="tag ${t[6].includes('Telegram')?'warn':t[6].includes('Extern')?'warn':'blue'}">${t[6]}</span>`:''}<div class="task-agent"><span>◉</span>${t[2]}</div><div class="task-footer"><div class="progress"><span style="width:${t[3]}%;--bar:var(--green)"></span></div><b>${t[3]?t[3]+'%':''}</b><span>${t[4]}</span></div></div>`).join('')}</div>
    <button class="add-card" data-add="${ci}">＋ Karte hinzufügen</button></article>`).join('');
}

function renderAgents(){
  document.querySelector('#agentList').innerHTML=agents.map((a,i)=>`<button class="agent-card" data-agent="${i}"><span class="agent-icon" style="--agent-bg:${a[5]}">${a[0]}</span><span><span class="agent-top"><b>${a[1]}</b><small class="online">Online</small></span><span class="agent-health">Health&nbsp; <span class="ok">● ● ●</span>&nbsp; ${a[2]}% <b style="float:right">${a[3]}%</b></span><span class="agent-token"><span>Tokens heute</span><b>${a[4]}</b></span></span></button>`).join('');
}

// KPI and analysis markup is assembled from components/windows/ by build.mjs.
function toast(message){const el=document.querySelector('#toast');el.textContent=message;el.classList.add('show');clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>el.classList.remove('show'),2200)}
function openModal(mode){const box=document.querySelector('#modalBackdrop'),title=document.querySelector('#modalTitle'),text=document.querySelector('#modalText'),input=document.querySelector('#modalInput'),drop=document.querySelector('#fileDrop');box.hidden=false;drop.style.setProperty('display',mode==='import'?'flex':'none','important');input.parentElement.style.display=mode==='import'?'none':'block';title.textContent=mode==='import'?'Projekt importieren':'Neues Projekt';text.textContent=mode==='import'?'Importiere Anforderungen aus Markdown, Hermes oder GitHub.':'Lege ein neues orchestriertes Projekt an.';}
function wireInteractions(){
 document.addEventListener('click',e=>{
   const action=e.target.closest('[data-action]')?.dataset.action;
   if(action==='new-project'||action==='import')openModal(action==='import'?'import':'project');
   if(action==='filter')toast('Filterleiste aktiviert');
   if(action==='add-agent')toast('Agentenverwaltung geöffnet');
   const agent=e.target.closest('[data-agent]');if(agent){document.querySelectorAll('.agent-card').forEach(x=>x.classList.remove('selected'));agent.classList.add('selected');toast(`${agents[agent.dataset.agent][1]} ausgewählt`)}
   const add=e.target.closest('[data-add]');if(add){const name=columns[add.dataset.add].name;toast(`Neue Karte in „${name}“`)}
   if(e.target.closest('.modal-close,.modal-cancel'))document.querySelector('#modalBackdrop').hidden=true;
   if(e.target.closest('.modal-confirm')){document.querySelector('#modalBackdrop').hidden=true;toast('Projekt wurde vorbereitet')}
 });
 document.querySelector('#fileDrop input').addEventListener('change',e=>{if(e.target.files[0])toast(`${e.target.files[0].name} ausgewählt`)});
 let dragged=null;document.addEventListener('dragstart',e=>{dragged=e.target.closest('.task-card');if(dragged)dragged.style.opacity='.45'});document.addEventListener('dragend',()=>{if(dragged)dragged.style.opacity='';dragged=null});document.querySelectorAll('.kanban-column').forEach(col=>{col.addEventListener('dragover',e=>e.preventDefault());col.addEventListener('drop',e=>{e.preventDefault();if(dragged){col.querySelector('.task-list').appendChild(dragged);toast(`${dragged.dataset.task} verschoben`)}})});
}

renderFlow();renderKanban();renderAgents();wireInteractions();
