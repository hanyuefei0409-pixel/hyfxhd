const $ = id => document.getElementById(id);
const inputs = {
  carbonateConcentration: $('carbonateConcentration'), carbonateVolume: $('carbonateVolume'),
  acidConcentration: $('acidConcentration'), acidVolume: $('acidVolume')
};
let addedMl = 0, timer = null;

function nCarbonate(){ return +inputs.carbonateConcentration.value * +inputs.carbonateVolume.value / 1000; }
function targetMl(){ return +inputs.acidVolume.value; }
function formatMol(n){ return n.toFixed(4); }

function calculate(){
  const n0 = nCarbonate();
  const h = +inputs.acidConcentration.value * addedMl / 1000;
  // Stoichiometric, sequential neutralization model.
  const carbonate = Math.max(n0 - h, 0);
  const bicarbonate = h <= n0 ? h : Math.max(2*n0 - h, 0);
  const co2 = Math.min(Math.max(h - n0, 0), n0);
  const excessH = Math.max(h - 2*n0, 0);
  return {n0,h,carbonate,bicarbonate,co2,excessH};
}

function updateLabels(){
  $('carbonateConcentrationValue').value = (+inputs.carbonateConcentration.value).toFixed(2)+' mol/L';
  $('carbonateVolumeValue').value = (+inputs.carbonateVolume.value).toFixed(1)+' mL';
  $('acidConcentrationValue').value = (+inputs.acidConcentration.value).toFixed(2)+' mol/L';
  $('acidVolumeValue').value = targetMl().toFixed(1)+' mL';
  $('targetVolume').textContent = targetMl().toFixed(1);
}

function update(){
  updateLabels();
  const r = calculate(), max = Math.max(r.n0, .000001);
  $('addedVolume').textContent = addedMl.toFixed(1);
  $('progressBar').style.width = (targetMl() ? Math.min(100, addedMl/targetMl()*100) : 0)+'%';
  $('buretteLiquid').style.height = Math.max(3, 95-(targetMl()?addedMl/targetMl()*92:92))+'%';
  $('co2Mol').textContent = formatMol(r.co2);
  $('co2Volume').textContent = (r.co2*22400).toFixed(1);
  $('carbonateMol').value = formatMol(r.carbonate)+' mol';
  $('bicarbonateMol').value = formatMol(r.bicarbonate)+' mol';
  $('acidMol').value = formatMol(r.excessH)+' mol';
  $('carbonateBar').style.width = Math.min(100,r.carbonate/max*100)+'%';
  $('bicarbonateBar').style.width = Math.min(100,r.bicarbonate/max*100)+'%';
  $('acidBar').style.width = Math.min(100,r.excessH/max*100)+'%';
  $('acidBar').style.background = '#db6b4f';
  document.querySelector('.solution').style.height = Math.min(86, 42+(+inputs.carbonateVolume.value+addedMl)/400*45)+'%';

  const badge=$('phaseBadge'), obs=$('observation').querySelector('p');
  badge.className='phase ';
  if(addedMl===0){ badge.textContent='尚未加酸'; badge.className+='neutral'; obs.textContent='无明显现象。'; }
  else if(r.h < r.n0-1e-9){ badge.textContent='第一阶段 · CO₃²⁻ 过量'; badge.className+='first'; obs.textContent='主要发生 CO₃²⁻ 向 HCO₃⁻ 的转化；按本计量模型尚无 CO₂ 生成。'; }
  else if(Math.abs(r.h-r.n0)<1e-9){ badge.textContent='第一当量点 · 主要为 HCO₃⁻'; badge.className+='first'; obs.textContent='达到第一当量点，碳酸根计量上恰好转化为碳酸氢根。'; }
  else if(r.h < 2*r.n0-1e-9){ badge.textContent='第二阶段 · 正在生成 CO₂'; badge.className+='gas'; obs.textContent='可见气泡产生；继续加酸，CO₂ 的物质的量继续增加。'; }
  else if(Math.abs(r.h-2*r.n0)<1e-9){ badge.textContent='第二当量点 · 恰好完全反应'; badge.className+='gas'; obs.textContent='达到第二当量点，理论上碳酸盐全部转化，CO₂ 产量达到最大。'; }
  else { badge.textContent='反应完成 · HCl 过量'; badge.className+='excess'; obs.textContent='碳酸盐已经耗尽，继续加酸不再增加 CO₂，溶液呈酸性。'; }
  $('calculation').innerHTML = `初始 n(CO₃²⁻) = ${(+inputs.carbonateConcentration.value).toFixed(2)} × ${(+inputs.carbonateVolume.value/1000).toFixed(3)} = ${formatMol(r.n0)} mol<br>已加 n(H⁺) = ${(+inputs.acidConcentration.value).toFixed(2)} × ${(addedMl/1000).toFixed(3)} = ${formatMol(r.h)} mol<br>理论 n(CO₂) = min[max(n(H⁺) − n₀, 0), n₀] = ${formatMol(r.co2)} mol`;
}

function bubble(){
  if(calculate().co2<=0 || calculate().h>=2*calculate().n0+0.00001) return;
  for(let i=0;i<3;i++){
    const b=document.createElement('i'); b.className='bubble';
    b.style.left=(25+Math.random()*135)+'px'; b.style.animationDelay=(Math.random()*.3)+'s';
    $('bubbles').appendChild(b); setTimeout(()=>b.remove(),1800);
  }
}

function stop(){ clearInterval(timer); timer=null; $('drop').classList.remove('active'); $('runBtn').textContent='开始连续滴加'; }
function reset(){ stop(); addedMl=0; update(); }
function add(amount=1){
  if(addedMl>=targetMl()){ stop(); return; }
  addedMl=Math.min(targetMl(),addedMl+amount); update(); bubble();
  if(addedMl>=targetMl()) stop();
}

Object.values(inputs).forEach(el=>el.addEventListener('input',reset));
$('resetBtn').addEventListener('click',reset);
$('addOneBtn').addEventListener('click',()=>add(1));
$('runBtn').addEventListener('click',()=>{
  if(timer){stop();return;} if(addedMl>=targetMl()) addedMl=0;
  $('runBtn').textContent='暂停滴加'; $('drop').classList.add('active');
  timer=setInterval(()=>add(Math.max(.5,targetMl()/100)),90);
});
document.querySelectorAll('[data-ratio]').forEach(btn=>btn.addEventListener('click',()=>{
  const requiredMl=nCarbonate()*(+btn.dataset.ratio)/(+inputs.acidConcentration.value)*1000;
  inputs.acidVolume.value=Math.min(+inputs.acidVolume.max,Math.round(requiredMl)); reset();
}));
update();
