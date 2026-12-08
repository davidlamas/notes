const D=window.DARAJA, $=s=>document.querySelector(s), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let q=new URLSearchParams(location.search),mode=q.get('mode')==='explore'?'explore':'present',lens=q.get('lens')||'partners',sel=q.get('sel')||'',filter=q.get('filter')||'all';
const nodes=[...D.partners,...D.routes,...D.wps,...D.decisions], node=id=>nodes.find(x=>x.id===id), badge=(s)=>`<span class="badge ${s==='confirmed'?'confirmed':s==='proposed'||s==='illustrative'?'proposed':s==='discussion'||s==='interest'||s==='awaiting input'?'input':'verify'}">${esc(s==='interest'?'Interest expressed':s==='discussion'?'Participation under discussion':s==='illustrative'?'Illustrative route':s)}</span>`, btn=(id,label)=>`<button type="button" class="item ${sel===id?'selected':''}" data-select="${id}">${esc(label)}</button>`;
function url(){let p=new URLSearchParams({mode});if(mode==='explore')p.set('lens',lens);if(sel)p.set('sel',sel);if(filter!=='all')p.set('filter',filter);history.replaceState({},'',`?${p}`)}
function detail(){let n=node(sel);if(!n)return `<div class="detail empty"><p class="notes-label">Linked detail</p><h2>Select an item</h2><p>Choose a partner, route, work package or decision to see its evidence and connections.</p></div>`;let desc=n.need||n.detail||n.tasks||n.evidence||'';return `<div class="detail"><p class="notes-label">Selected · ${esc(n.role||n.type||n.owner||'work package')}</p><h2>${esc(n.name||n.label)}</h2>${badge(n.status)}<p>${esc(desc)}</p>${n.offer?`<h3>Possible contribution</h3><p>${esc(n.offer)}</p>`:''}${n.outputs?`<h3>Proposed outputs</h3><p>${esc(n.outputs)}</p><h3>Lead question</h3><p>${esc(n.lead)}</p><h3>Dependencies</h3><p>${esc(n.depends)}</p>`:''}${n.due?`<p><b>Owner:</b> ${esc(n.owner)}<br><b>Evidence:</b> ${esc(n.evidence)}<br><b>Due:</b> ${esc(n.due)}</p>`:''}<h3>Connected items</h3><div class="linked">${(n.links||[]).map(id=>node(id)?btn(id,node(id).name||node(id).label):'').join('')}</div></div>`}
function card(title,body,extra=''){return `<section class="card ${extra}"><h2>${title}</h2>${body}</section>`}
const call=card('The call · a focused opportunity',`<p><b>NDICI-2026-MOBAF</b> · Intra-Africa Academic Mobility Scheme. The consortium needs at least four universities in three countries across two regions of Sub-Saharan Africa, plus one EU technical partner. Existing accredited African master’s and doctoral programmes; eligible African study, traineeship and staff mobility.</p><div class="facts"><div><b>48 months</b><small>normal duration</small></div><div><b>€1.45m</b><small>maximum grant</small></div><div><b>2 Feb 2027</b><small>17:00 CET deadline</small></div></div><p>${badge('requires call / Portal verification')} <b>Priority decision still open:</b> The proposal must identify a specific Global Gateway Digital priority that applies to the partner countries or region. Partners will check the official priority list and agree which one the mobility addresses. UEM will separately verify the current Portal forms and annexes before submission. <a href="https://ec.europa.eu/info/funding-tenders/opportunities/portal/screen/opportunities/topic-details/NDICI-2026-MOBAF">Call fiche</a> · <a href="https://ec.europa.eu/info/funding-tenders/opportunities/portal/screen/home" target="_blank" rel="noopener">Funding &amp; Tenders Portal</a></p>`);
function partnerCards(){return D.partners.map(p=>`<article class="mini"><div class="row"><strong>${btn(p.id,p.name)}</strong>${badge(p.status)}</div><small>${esc(p.country)} · ${esc(p.role)}</small><p>${esc(p.offer)}</p><p class="muted"><b>Needed:</b> ${esc(p.need)}</p></article>`).join('')}
function routeCards(){return D.routes.filter(r=>filter==='all'||r.type===filter).sort((a,b)=>['doctoral','master','trainee','staff','support'].indexOf(a.type)-['doctoral','master','trainee','staff','support'].indexOf(b.type)).map(r=>`<article class="route"><div>${btn(r.id,r.label)} ${badge(r.status)}</div><p><b>${esc(r.from)}</b> <span aria-hidden="true">→</span> <b>${esc(r.to)}</b></p><small>${esc(r.detail)}</small></article>`).join('')}
function network(){
 const pos={uem:[135,105],unicv:[135,275],oau:[135,445],su:[865,105],nust:[865,275],tlu:[865,445]};
 const african=['uem','unicv','oau','su','nust'],doctoral=['unicv','oau','su','nust'];
 const pairs=ids=>ids.flatMap((id,i)=>ids.slice(i+1).map(other=>[id,other]));
 const kinds=[{type:'doctoral',pairs:pairs(doctoral)},{type:'master',pairs:pairs(african)},{type:'staff',pairs:pairs(african)},{type:'support',pairs:african.map(id=>['tlu',id])}];
 const visible=kinds.filter(k=>filter==='all'||filter===k.type);
 const paths=visible.flatMap(k=>k.pairs.map(([a,b])=>{let [x1,y1]=pos[a],[x2,y2]=pos[b];let bend=k.type==='doctoral'?-38:k.type==='master'?0:k.type==='staff'?38:70;let mx=(x1+x2)/2,my=(y1+y2)/2+bend;return `<path class="edge ${k.type} ${sel===a||sel===b||node(sel)?.type===k.type?'focus':''}" d="M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}" ${k.type==='support'?'marker-end="url(#arrow)"':''}><title>${esc(k.type)} · ${a} and ${b} · potential pathway</title></path>`})).join('');
 return `<div class="network"><div class="notes-scroll network-map" role="region" aria-label="Mobility network" tabindex="0"><svg viewBox="0 0 1000 550" role="group" aria-label="Potential mobility links between partners, coloured by category; Tallinn University support is separate"><defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 Z" class="support-arrow"/></marker></defs>${paths}${filter==='trainee'?`<text x="500" y="255" class="trainee-note"><tspan x="500">Internship mobilities to be confirmed</tspan><tspan x="500" dy="27">based on local possibilities</tspan></text>`:''}${D.partners.map(p=>{let [x,y]=pos[p.id],a=D.programmeAnchors.find(z=>z.id===p.id);return `<g class="network-node ${p.id==='tlu'?'technical':''} ${sel===p.id?'focus':''}" data-select="${p.id}" tabindex="0" role="button" aria-label="${esc(p.name)}; ${esc(a.label)}"><rect x="${x-88}" y="${y-40}" width="176" height="80"/><text x="${x}" y="${y-13}" class="code">${esc(p.id.toUpperCase())} · ${esc(p.country)}</text><text x="${x}" y="${y+10}">${esc(({uem:'MSc Informatics',unicv:'MSc Informatics',su:'MSc Computing / IT',oau:'MSc / PhD Computing',nust:'MSc Informatics',tlu:'Technical capacity'})[p.id])}</text><text x="${x}" y="${y+29}" class="code">${p.status==='discussion'?'ROLE OPEN':p.id==='tlu'?'STAFF SUPPORT':'PROGRAMME TO VERIFY'}</text></g>`}).join('')}</svg></div><p class="muted">The coloured links are possible different-country pairings, not agreed routes. Doctoral host programmes are publicly listed at UniCV, Strathmore, OAU and NUST. UEM’s digital transformation PhD is still in development. Tallinn University staff may visit eligible host universities; student and trainee scholarships do not go to Estonia. Traineeship hosts remain open for discussion, so no traineeship links are drawn.</p><div class="source-chips">${D.programmeAnchors.map(a=>`<a target="_blank" rel="noopener" href="${esc(a.url)}">${esc(a.id.toUpperCase())} programme ↗</a>`).join('')}${D.doctoralSources.map(a=>`<a target="_blank" rel="noopener" href="${esc(a.url)}">${esc(a.id.toUpperCase())} PhD ↗</a>`).join('')}</div></div>`;
}
function filters(){return `<div class="filters" role="group" aria-label="Mobility category">${[['all','All'],['doctoral','Doctoral'],['master','Master’s'],['trainee','Traineeship'],['staff','Staff'],['support','Tallinn University']].map(([v,t])=>`<button class="notes-tab" type="button" data-filter="${v}" aria-pressed="${filter===v}">${t}</button>`).join('')}</div>`}
function gantt(){return `<div class="notes-scroll" role="region" aria-label="Proposed work-package timeline" tabindex="0"><div class="gantt"><div class="quarters">${[1,2,3,4].map(y=>`<span>Year ${y}</span>`).join('')}</div>${D.phases.map(([label,a,b])=>`<div class="g-row"><span>${esc(label)}</span><div class="track"><i style="left:${(a-1)/48*100}%;width:${(b-a+1)/48*100}%"></i><small>M${a}–M${b} · proposed</small></div></div>`).join('')}</div></div><p class="muted">Month windows are illustrative planning ranges, subject to partner capacity and final grant start date.</p>`}
function roadmap(){return `<div class="timeline">${D.roadmap.map(([date,task])=>`<div><b>${esc(date)}</b><span>${esc(task)}</span></div>`).join('')}</div>`}
function topic(){
 const {areas, alternatives, cybersecuritySources} = D.topic;
 return `<ul class="topic-areas">${areas.map(([title, description]) => `<li><strong>${esc(title)}</strong><p>${esc(description)}</p></li>`).join('')}</ul>
  <h3>How it works</h3>
  <p>Learners move between five partner universities. Trainees work with local employers and public bodies. The partners lead. TLU supports methods and quality.</p>
  <p class="muted">Partners still need to agree the applicable Global Gateway Digital priority and who will support the cybersecurity work. Relevant expertise is available through ${cybersecuritySources.map(([name, href]) => `<a href="${esc(href)}">${esc(name)}</a>`).join(' and ')}.</p>
  <details class="topic-alternatives"><summary>Alternative headlines</summary><ul>${alternatives.map(title => `<li>${esc(title)}</li>`).join('')}</ul></details>`;
}

const euro = new Intl.NumberFormat('en-IE', {style:'currency', currency:'EUR', maximumFractionDigits:0});
function mobilityTable(){
 return `<div class="notes-scroll table-wrap">
  <table class="notes-table rules-table">
   <caption>Mobility types and scholarship rates</caption>
   <thead><tr><th scope="col">Type</th><th scope="col">Duration</th><th scope="col">Suggested minimum share</th><th scope="col">Monthly unit rate</th></tr></thead>
   <tbody>${D.mobility.types.map(type => `<tr><th scope="row"><span class="mobility-type ${type.id}">${esc(type.name)}</span></th><td>${esc(type.duration)}</td><td>${type.share}%</td><td>${euro.format(type.rate)}</td></tr>`).join('')}</tbody>
  </table>
 </div>
 <p class="muted">The shares are percentages of scholarship holders. The suggested minimums total 85%, leaving 15 percentage points for the consortium to distribute. Partial months are prorated based on actual days.</p>`;
}

function mobilityTargets(){
 return `<ul class="target-grid">${D.mobility.targets.map(([threshold, description]) => `<li><strong>${esc(threshold)}</strong> ${esc(description)}</li>`).join('')}</ul>
  <p>Balance the number of mobilities across host universities, taking into account their capacity to send and host participants.</p>`;
}

function mobilityRules(){
 return `${mobilityTable()}
  <div class="rule-grid">
   <section class="rule-panel"><h3>Other indicative targets</h3>${mobilityTargets()}</section>
   <section class="rule-panel"><h3>Who can take part</h3><ul>
    <li>Students and trainees must be nationals of and resident in an African country when they apply. The host country must be in Sub-Saharan Africa and differ from both their country of nationality and their country of residence.</li>
    <li>Students who previously received a student scholarship under the Intra-Africa Academic Mobility Scheme 2022–27 are ineligible.</li>
    <li>Students, trainees and staff cannot receive another EU-funded scholarship for the same activity during their Intra-Africa mobility.</li>
   </ul></section>
  </div>`;
}

function budgetExample(){
 const {ceiling, institutionalRate, specialNeeds, example} = D.funding;
 const partnerCount = D.partners.filter(partner => partner.id !== 'tlu').length;
 const rows = D.mobility.types.map(type => {
  const {scholars, months} = example.plans[type.id];
  const mobilityMonths = scholars * months;
  return {type, scholars, months, mobilityMonths, scholarships: mobilityMonths * type.rate};
 });
 const totals = rows.reduce((total, row) => ({
  scholars: total.scholars + row.scholars,
  mobilityMonths: total.mobilityMonths + row.mobilityMonths,
  scholarships: total.scholarships + row.scholarships
 }), {scholars:0, mobilityMonths:0, scholarships:0});
 const institutional = totals.mobilityMonths * institutionalRate;
 const partnerTotal = totals.scholarships + institutional;
 const specialNeedsBudget = example.specialNeedsUnits * specialNeeds.maxUnit;
 const consortiumTotal = partnerCount * partnerTotal + specialNeedsBudget;
 const percentOfCeiling = (consortiumTotal / ceiling * 100).toFixed(1);
 return `<section class="budget-example">
  <h3>Fictional example · Best University in the World (BUW)</h3>
  <p>BUW represents one of ${partnerCount} partners. Each has the same mobility mix and durations in this example. TLU is outside the split. Its technical role still needs to be costed.</p>
  <div class="notes-scroll table-wrap">
   <table class="notes-table rules-table">
    <caption>BUW’s ${totals.scholars} scholarship holders</caption>
    <thead><tr><th scope="col">Type</th><th scope="col">Scholars × months each</th><th scope="col">Mobility-months</th><th scope="col">Scholarships</th></tr></thead>
    <tbody>${rows.map(({type, scholars, months, mobilityMonths, scholarships}) => `<tr><th scope="row"><span class="mobility-type ${type.id}">${esc(type.name)}</span></th><td>${scholars} × ${months}</td><td>${mobilityMonths}</td><td>${euro.format(scholarships)}</td></tr>`).join('')}</tbody>
    <tfoot><tr><th scope="row">Total</th><td>${totals.scholars} scholars</td><td>${totals.mobilityMonths}</td><td>${euro.format(totals.scholarships)}</td></tr></tfoot>
   </table>
  </div>
  <div class="budget-totals">
   <div><h4>BUW’s operating budget</h4><strong>${euro.format(institutional)}</strong><p>${totals.mobilityMonths} mobility-months × ${euro.format(institutionalRate)}</p></div>
   <div><h4>Per partner</h4><strong>${euro.format(partnerTotal)}</strong><p>${euro.format(totals.scholarships)} for scholars + ${euro.format(institutional)} for operations</p></div>
   <div><h4>Illustrative consortium total</h4><strong>${euro.format(consortiumTotal)}</strong><p>${partnerCount} × ${euro.format(partnerTotal)} + ${euro.format(specialNeedsBudget)} for special needs</p></div>
  </div>
  <p class="muted">This is ${percentOfCeiling}% of the grant ceiling. The special-needs amount is a single consortium provision for eligible support. The example illustrates the funding calculation. Partners still need to agree the actual mobility mix, inclusion, hosting and allocations.</p>
 </section>`;
}

function budget(showRates = false){
 const {ceiling, targetShare, institutionalRate, specialNeeds, callGuide} = D.funding;
 const [minShare, maxShare] = targetShare;
 const [minGrant, maxGrant] = targetShare.map(share => euro.format(ceiling * share / 100));
 return `<p class="big">${minGrant}–${maxGrant}<small>DARAJA planning range · ${minShare}–${maxShare}% of the ${euro.format(ceiling)} ceiling</small></p>
  ${showRates ? mobilityTable() : ''}
  <div class="rule-grid budget-rules">
   <section class="rule-panel"><h3>Scholarships</h3><p>Scholars receive the monthly unit rate for their type of mobility. It covers travel, settling in and living costs.</p></section>
   <section class="rule-panel"><h3>Institutional contribution</h3><p>Each eligible mobility-month generates ${euro.format(institutionalRate)} for the consortium to run the project. Partners share this budget based on their responsibilities and the scholars they host. It helps cover coordination, insurance, tuition and participant support.</p></section>
   <section class="rule-panel"><h3>Special needs</h3><p>Fixed units range from ${euro.format(specialNeeds.minUnit)} to ${euro.format(specialNeeds.maxUnit)} for eligible disability-related support. The consortium may request up to ${specialNeeds.maxUnitsAtApplication} units of ${euro.format(specialNeeds.maxUnit)} each at application.</p></section>
  </div>
  ${budgetExample()}
  <p>UEM and partners still need to cost work package leadership and Tallinn University’s technical support, and check the grant request in the current Portal calculator.</p>
  <p><a href="${esc(callGuide)}">European Commission funding rules</a> · <a href="templates/Tpl_Calculator%20(NDICI%20MOBAF%20UN).xlsx">Supplied calculator</a></p>`;
}
function kpis(columns = ''){return `<div class="grid ${columns}">${D.kpis.map(([n,s,t])=>`<article class="mini"><small>${esc(s)}</small><h3>${esc(n)}</h3><p>${esc(t)}</p></article>`).join('')}</div>`}
function decisions(){return `<div class="stack">${D.decisions.map(d=>`<article class="mini"><div class="row">${btn(d.id,d.name)} ${badge(d.status)}</div><p><b>Owner:</b> ${esc(d.owner)} · <b>Due:</b> ${esc(d.due)}</p><small>${esc(d.evidence)}</small></article>`).join('')}</div>`}
function explorer(){const lenses=[['partners','Partners'],['topic','Topic'],['routes','Mobility'],['wps','Work packages'],['budget','Budget'],['indicators','Indicators'],['decisions','Decisions'],['templates','Templates'],['risks','Risks'],['meeting','Meetings']];let tabs=`<div class="tabs" role="group" aria-label="Explore views">${lenses.map(([id,t])=>`<button class="notes-tab" type="button" data-lens="${id}" aria-pressed="${lens===id}">${t}</button>`).join('')}</div>`;let bodies={partners:`<p>All five partner universities and Tallinn University are confirmed for proposal development. UEM coordinates and submits the proposal. Each institution still needs to provide formal programme and host evidence.</p><div class="stack">${partnerCards()}</div>`,topic:topic(),routes:`${filters()}${network()}${mobilityRules()}<div class="stack">${routeCards()}</div>`,wps:D.wps.map(w=>`<article class="mini work-package ${w.id}"><div class="row">${btn(w.id,`${w.id.toUpperCase()} · ${w.name}`)} ${badge(w.status)}</div><p>${esc(w.tasks)}</p><small>${esc(w.lead)}</small></article>`).join(''),budget:budget(true),indicators:`${card('Mobility targets',mobilityTargets(),'rule-panel')}${kpis()}`,decisions:decisions(),templates:`<p>Completion requires partner evidence and a check against the live Portal. Part B is limited to 70 pages and contains exactly three WP tables.</p><div class="stack">${D.tracker.map(([a,o,e])=>`<article class="mini"><b>${esc(a)}</b> ${badge('awaiting input')}<p><b>Owner:</b> ${esc(o)} · ${esc(e)}</p></article>`).join('')}</div><p><a href="templates/Tpl_Application%20Form%20(Part%20B)%20(NDICI%20MOBAF).rtf">Part B template</a> · <a href="templates/Tpl_List%20of%20Academic%20Programmes%20(NDICI%20MOBAF)_new.xlsx">Academic programmes workbook</a></p>`,risks:`<div class="stack">${D.risks.map(([a,b,c])=>`<article class="mini"><b>${esc(a)}</b><p>${esc(b)}</p><small>Response: ${esc(c)}</small></article>`).join('')}</div>`,meeting:`<h3>Agree in the meeting</h3><p>Shared change, Strathmore’s distinct pathway, priority-selection method, feasible hosts, provisional WP functions and evidence owners.</p><h3>Each host university sends</h3><p>Needs and wishes; accredited programmes with authority/date and language; sending and hosting capacity; possible employer or public hosts; academic and administrative functions; institutional authority.</p>${roadmap()}<h3>Record a correction locally</h3><form id="feedback"><label>Institution or role<input name="institution" required></label><label>Item to correct<input name="item" required></label><label>Correction and evidence<textarea name="correction" required rows="4"></textarea></label><label>Suggested owner / next step<input name="owner"></label><button class="notes-button" type="submit">Download feedback JSON</button><small>Only downloads to your device. Nothing is sent or saved centrally.</small></form>`};return `${tabs}<div class="notes-split"><section class="card stage"><p class="notes-label">Explore · ${esc(lenses.find(x=>x[0]===lens)?.[1]||'Partners')}</p>${bodies[lens]||bodies.partners}</section><aside class="notes-sidebar" aria-live="polite" aria-label="Linked details" id="detail">${detail()}</aside></div>`}
function present(){return `<div class="present"><div class="grid two">${call}${card('What DARAJA covers',topic())}</div>${card('The partnership',`<p>All five partner universities and Tallinn University are confirmed for proposal development. UEM coordinates and submits the proposal.</p><div class="grid three">${partnerCards()}</div>`)}${card('Pathways across Africa',`${mobilityRules()}${filters()}${network()}<div class="grid two">${routeCards()}</div>`)}${card('Three work packages · one implementation',`<div class="grid three">${D.wps.map(w=>`<article class="mini work-package ${w.id}">${btn(w.id,`${w.id.toUpperCase()} · ${w.name}`)}<p>${esc(w.tasks)}</p></article>`).join('')}</div>${gantt()}`)}${card('Budget logic',budget())}${card('Outcomes to measure',kpis('three'))}${card('Decisions before drafting',decisions())}${card('Proposal preparation · calendar dates',roadmap())}${card('Partner meeting',`<p><b>Agree now:</b> the change the partners want to achieve, work-based pathways, the evidence owners and the 18 December concept gate.</p><p><b>Send by 11 December:</b> each institution’s needs, accredited programme proof, language, host capacity, prospective employers and authorization.</p><p><b>19 January:</b> UEM holds an approved, internally reviewed, upload-ready package.</p><button class="notes-button" type="button" data-go="meeting">Open meeting worksheet</button>`)}</div>`}
function render() {
 url();
 $('#presentTab').setAttribute('aria-pressed', mode === 'present');
 $('#exploreTab').setAttribute('aria-pressed', mode === 'explore');
 $('#view').innerHTML = mode === 'present' ? present() : explorer();
 document.title = `DARAJA · ${mode === 'present' ? 'Overview' : lens}`;
}
document.addEventListener('click',e=>{let b=e.target.closest('button, .network-node[data-select]');if(!b)return;if(b.dataset.mode){mode=b.dataset.mode;render();scrollTo({top:0,behavior:'instant'})}else if(b.dataset.lens){lens=b.dataset.lens;render()}else if(b.dataset.select){sel=b.dataset.select;if(mode==='present'){mode='explore';lens=sel.startsWith('d-')?'decisions':sel.startsWith('wp')?'wps':sel.startsWith('r-')?'routes':'partners'}render();$('#detail')?.scrollIntoView({block:'nearest'})}else if(b.dataset.filter){filter=b.dataset.filter;render()}else if(b.dataset.go){mode='explore';lens=b.dataset.go;render()}else if(b.id==='copy'){navigator.clipboard?.writeText(location.href).then(()=>{b.textContent='Link copied';setTimeout(()=>b.textContent='Copy view link',1800)}).catch(()=>{b.textContent='Use address bar to copy'})}});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('.network-node')){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}});
document.addEventListener('submit',e=>{if(e.target.id!=='feedback')return;e.preventDefault();const data=Object.fromEntries(new FormData(e.target));data.canvasVersion=D.version;data.view=location.search;const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='daraja-partner-feedback.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)});
render();
