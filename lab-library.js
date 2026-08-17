const $ = s => document.querySelector(s);
let selectedId = null;
const cards = $('#cards');
const experimentMinutes=e=>(e.level==='大学'?25:e.level==='高中'?15:10)+(e.cats.includes('滴定')?10:e.cats.includes('气体')?5:0);

function colorOf(c){return c==='clear'?'linear-gradient(135deg,#fff,#dcebed 55%,#fff)':c}
function renderCards(filter='all'){
  cards.innerHTML='';
  EXPERIMENTS.filter(e=>filter==='all'||e.level===filter||e.cats.includes(filter)).forEach(e=>{
    const el=document.createElement('article'); el.className='card'+(e.id===selectedId?' selected':'');
    el.innerHTML=`<div class="tags"><span class="tag">${e.level}</span>${e.cats.map(x=>`<span class="tag">${x}</span>`).join('')}<span class="tag">约 ${experimentMinutes(e)} min</span></div><h3>${e.title}</h3><p>${e.summary}</p><div class="equation">${e.equation}</div><span class="enter">进入分步实验室 →</span>`;
    el.onclick=()=>location.href=`experiment.html?id=${encodeURIComponent(e.id)}`; cards.appendChild(el);
  });
}
function inputBlock(r,key){
  const sw=`<span class="swatch" style="background:${colorOf(r.color||'#eee')}"></span>`;
  if(r.mode==='solution') return `<div class="reagent"><div class="reagent-title"><span>${sw}${r.name}</span><small>${r.formula}</small></div><label>浓度<input data-key="${key}c" type="range" min="0.05" max="2" step="0.05" value="${r.c}"><output id="${key}cOut"></output></label><label>体积<input data-key="${key}v" type="range" min="5" max="200" step="1" value="${r.v}"><output id="${key}vOut"></output></label></div>`;
  if(r.mode==='solid') return `<div class="reagent"><div class="reagent-title"><span>${sw}${r.name}</span><small>${r.formula}</small></div><label>质量<input data-key="${key}m" type="range" min="0" max="10" step="0.1" value="${r.mass}"><output id="${key}mOut"></output></label></div>`;
  if(r.mode==='current') return `<div class="reagent"><div class="reagent-title"><span>⚡ ${r.name}</span><small>I</small></div><label>电流<input data-key="current" type="range" min="0.1" max="5" step="0.1" value="${r.value}"><output id="currentOut"></output></label></div>`;
  return `<div class="reagent"><div class="reagent-title"><span>◷ ${r.name}</span><small>t</small></div><label>时间<input data-key="time" type="range" min="60" max="3600" step="60" value="${r.value}"><output id="timeOut"></output></label></div>`;
}
function selectExperiment(id){
  selectedId=id; const e=EXPERIMENTS.find(x=>x.id===id); renderCards($('.filters .active').dataset.filter);
  simulator.innerHTML=`<div class="sim-head"><small>${e.level} · ${e.cats.join(' / ')}</small><h2>${e.title}</h2><div class="equation">${e.equation}</div></div><div class="sim-body">${inputBlock(e.a,'a')}${inputBlock(e.b,'b')}<div class="vessel"><div class="beaker"><div class="gas"></div><div class="liquid"></div><div class="precipitate"></div></div></div><div class="result-badge" id="resultBadge"></div><div class="metrics"><div class="metric"><small id="metric1Label">理论产物</small><strong id="metric1"></strong></div><div class="metric"><small id="metric2Label">对应量</small><strong id="metric2"></strong></div></div><div class="observation" id="observation"></div><div class="model" id="model"></div></div>`;
  simulator.querySelectorAll('input').forEach(i=>i.addEventListener('input',()=>calculate(e)));
  calculate(e); simulator.scrollIntoView({behavior:'smooth',block:'nearest'});
}
function val(key){return +simulator.querySelector(`[data-key="${key}"]`).value}
function moles(r,key){return r.mode==='solution'?val(key+'c')*val(key+'v')/1000:val(key+'m')/r.mm}
function fmt(n,d=4){return n.toFixed(d)}
function updateOutputs(e){
  [['ac',' mol/L'],['bc',' mol/L'],['av',' mL'],['bv',' mL'],['am',' g'],['bm',' g'],['current',' A'],['time',' s']].forEach(([k,u])=>{const x=$(`#${k}Out`);if(x)x.textContent=fmt(val(k),k.includes('c')||k.includes('m')?2:1)+u});
}
function calculate(e){
  updateOutputs(e); let product=0,leftA=0,leftB=0,badge='',obs='',detail='',fraction=0;
  if(e.special==='electrolysis'){
    const I=val('current'),t=val('time'),F=96485; product=I*t/(2*F); const oxygen=I*t/(4*F);
    badge='法拉第定律计算 · H₂:O₂ = 2:1'; obs=`阴极产生无色 H₂，阳极产生无色 O₂；同温同压下体积比为 2:1。`;
    $('#metric1Label').textContent='H₂'; $('#metric2Label').textContent='O₂'; $('#metric1').textContent=fmt(product)+' mol'; $('#metric2').textContent=fmt(oxygen)+' mol';
    detail=`n(H₂)=It/(2F)，取 F=96485 C/mol。实际装置会受电极过电位、气体溶解和收集损失影响。`; fraction=1;
  } else {
    const nA=moles(e.a,'a'), nB=e.b.catalyst?Infinity:moles(e.b,'b'), [ca,cb]=e.ratio;
    const extent=cb===0?nA/ca:Math.min(nA/ca,nB/cb); product=extent*e.product.coef; leftA=Math.max(0,nA-extent*ca); leftB=cb===0?0:Math.max(0,nB-extent*cb); fraction=nA?Math.min(1,extent*ca/nA):0;
    const limiter=cb===0?'反应物':(nA/ca<nB/cb?e.a.name:nA/ca>nB/cb?e.b.name:'恰好按计量比'); badge=cb===0?'催化分解模型':`限制试剂：${limiter}`;
    if(e.product.precipitate){const mass=product*e.product.mm; $('#metric1Label').textContent=e.product.name;$('#metric2Label').textContent='沉淀质量';$('#metric1').textContent=fmt(product)+' mol';$('#metric2').textContent=fmt(mass,2)+' g';obs=`生成${e.visual.solid==='#56a7cf'?'蓝色絮状':'白色'}沉淀；沉淀量随限制试剂增加。`;}
    else if(e.product.gas){const volume=product*22.4;$('#metric1Label').textContent=e.product.name;$('#metric2Label').textContent='标准状况体积';$('#metric1').textContent=fmt(product)+' mol';$('#metric2').textContent=fmt(volume,3)+' L';obs=`产生无色气体，理论标准状况体积为 ${fmt(volume,3)} L。`;}
    else {const mass=e.product.mm?product*e.product.mm:null;$('#metric1Label').textContent=e.product.name;$('#metric2Label').textContent='反应进度';$('#metric1').textContent=fmt(product)+' mol';$('#metric2').textContent=fmt(extent)+' mol';obs=e.id.includes('copper')||e.id==='zinc-copper'?'金属表面析出红色铜，溶液蓝色逐渐变浅。':'酸碱发生中和，溶液仍保持无色。';if(mass!==null)$('#metric2').textContent=fmt(mass,2)+' g';}
    if(e.special==='neutral'){
      const totalV=(val('av')+val('bv'))/1000,excess=leftA-leftB; let ph=7;if(excess>1e-12)ph=-Math.log10(excess/totalV);if(excess<-1e-12)ph=14+Math.log10((-excess)/totalV);$('#metric2Label').textContent='近似 pH';$('#metric2').textContent=fmt(ph,2);obs=`强酸强碱完全中和；按剩余 H⁺/OH⁻ 浓度估算 pH = ${fmt(ph,2)}。`;}
    if(e.special==='carbonate'){
      const h=moles(e.b,'b'),n0=nA,co2=Math.min(Math.max(h-n0,0),n0);product=co2;const volume=co2*22.4;$('#metric1').textContent=fmt(co2)+' mol';$('#metric2').textContent=fmt(volume,3)+' L';obs=h<=n0?'主要生成 HCO₃⁻，按分步计量模型尚无 CO₂ 逸出。':h<2*n0?'进入第二步，产生无色 CO₂ 气泡。':'碳酸盐已计量转化，继续加酸不再增加 CO₂。';fraction=Math.min(1,h/(2*n0||1));}
    if(e.special==='catalyst')obs=`可见无色 O₂ 气泡。MnO₂ 只改变达到终点的速率，不改变理论 O₂ 总量。`;
    detail=`初始 n(${e.a.formula})=${fmt(nA)} mol；${e.b.catalyst?'催化剂不进入净反应计量':`初始 n(${e.b.formula})=${fmt(nB)} mol`}。采用方程式计量数计算反应进度；默认反应完全。`;
  }
  $('#resultBadge').textContent=badge;$('#observation').innerHTML=`<b>实验现象</b><br>${obs}${e.warning?`<br><b>安全：</b>${e.warning}`:''}`;$('#model').innerHTML=`<b>计算与边界</b><br>${detail}`;
  const liq=$('.liquid'),ppt=$('.precipitate'),gas=$('.gas');liq.style.background=e.visual.reactedLiquid?`linear-gradient(${e.visual.liquid},${e.visual.reactedLiquid})`:e.visual.liquid;ppt.style.background=e.visual.solid||'transparent';ppt.style.height=e.product.precipitate?Math.min(32,product*2500)+'%':(e.a.mode==='solid'&&!e.a.catalyst?Math.max(2,(1-fraction)*18)+'%':'0');gas.innerHTML=e.product.gas&&product>0?'<i></i><i></i><i></i>':'';
}
document.querySelectorAll('.filters button').forEach(b=>b.onclick=()=>{document.querySelectorAll('.filters button').forEach(x=>x.classList.remove('active'));b.classList.add('active');renderCards(b.dataset.filter)});
$('#experimentCount').textContent=EXPERIMENTS.length;
renderCards();
