"use strict";
const D=window.MLB_DATA, rows=D.rows, years=[...new Set(rows.map(r=>r.year))].sort((a,b)=>a-b), teams=[...new Set(rows.map(r=>r.team))].sort();
const $=id=>document.getElementById(id);
const fmt=(n,d=1)=>Number(n).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
const money=(n,d=1)=>'$'+fmt(n/1e6,d)+'M', signed=(n,d=1)=>(n>=0?'+':'−')+fmt(Math.abs(n),d);
const cls=n=>n>=0?'pos':'neg';
const abbr=Object.fromEntries(['ARI:Arizona Diamondbacks','ATH:Athletics','ATL:Atlanta Braves','BAL:Baltimore Orioles','BOS:Boston Red Sox','CHC:Chicago Cubs','CWS:Chicago White Sox','CIN:Cincinnati Reds','CLE:Cleveland Guardians','COL:Colorado Rockies','DET:Detroit Tigers','HOU:Houston Astros','KC:Kansas City Royals','LAA:Los Angeles Angels','LAD:Los Angeles Dodgers','MIA:Miami Marlins','MIL:Milwaukee Brewers','MIN:Minnesota Twins','NYM:New York Mets','NYY:New York Yankees','PHI:Philadelphia Phillies','PIT:Pittsburgh Pirates','SD:San Diego Padres','SF:San Francisco Giants','SEA:Seattle Mariners','STL:St. Louis Cardinals','TB:Tampa Bay Rays','TEX:Texas Rangers','TOR:Toronto Blue Jays','WSH:Washington Nationals'].map(s=>s.split(':').reverse()));
const color={PIT:'#27292a',MIL:'#142d50',CLE:'#183452',TB:'#183452',LAD:'#14529a',NYY:'#172c49',BOS:'#a12a35',CHC:'#1d4e9a',STL:'#ad2338',ATL:'#a1273c',SF:'#bd541d',HOU:'#a94b22',NYM:'#1855a0',PHI:'#b52336',TOR:'#2062a2',SEA:'#12695d'};
const average=(a,k)=>a.reduce((s,r)=>s+r[k],0)/a.length;
const history=team=>rows.filter(r=>r.team===team).sort((a,b)=>a.year-b.year);
const ranks=a=>a.map(r=>({...r,payrank:1+a.filter(t=>t.payroll>r.payroll).length,winrank:1+a.filter(t=>t.pct>r.pct).length,waferank:1+a.filter(t=>t.wafe>r.wafe).length,ceirank:1+a.filter(t=>t.cei>r.cei).length}));
const career=ranks(teams.map(team=>{const h=history(team);return {team,...Object.fromEntries(['payroll','wins','expected','wafe','cei','pct','relative','cost'].map(k=>[k,average(h,k)])),positive:h.filter(r=>r.wafe>0).length};}));
const getSeason=y=>ranks(rows.filter(r=>r.year===y));
let currentPage='overview', sortKey='payrank', ascending=true;
$('team').innerHTML=teams.map(t=>'<option>'+t+'</option>').join('');
$('year').innerHTML=years.slice().reverse().map(y=>'<option>'+y+'</option>').join('');
const params=new URLSearchParams(location.search); const requestedTeam=params.get('team'); const requestedYear=Number(params.get('year')); $('team').value=teams.includes(requestedTeam)?requestedTeam:'Chicago White Sox';$('year').value=years.includes(requestedYear)?String(requestedYear):String(years.at(-1));$('budget').value='0';
const metric=(label,value,extra='')=>'<div class="metric"><span class="label">'+label+'</span><strong class="'+extra+'">'+value+'</strong></div>';
const kpi=(label,value,small,extra='')=>'<div class="kpi"><div class="label">'+label+'</div><div class="value '+extra+'">'+value+'</div><small>'+small+'</small></div>';
const prediction=(p,league,model)=>{const m=D.models[model];return 162*(m.a+m.b*(model==='linear'?p/league:Math.log(p/league)))};
function current(){return getSeason(+$('year').value).find(r=>r.team===$('team').value)}
function drawOverview(){
 const r=current(), long=career.find(t=>t.team===r.team), h=history(r.team), code=abbr[r.team];
 $('mark').textContent=code;$('mark').style.background=color[code]||'#183c34';
 $('teamTitle').textContent=r.team;$('teamSub').textContent=r.year+' regular season · '+fmt(r.relative*100,0)+'% of league-average payroll · '+r.tier+' payroll tier';
 $('rankPill').textContent='WAFE rank #'+r.waferank+' of 30';
 $('kpis').innerHTML=[
 kpi('Record',r.wins+'–'+r.losses,fmt(100*r.pct,1)+'% win rate · #'+r.winrank),
 kpi('Opening Day payroll',money(r.payroll),'Spending rank #'+r.payrank),
 kpi('Expected wins',fmt(r.expected),'Linear · '+r.games+' games'),
 kpi('WAFE',signed(r.wafe),'Efficiency rank #'+r.waferank,cls(r.wafe)),
 kpi('CEI',fmt(r.cei,3),'CEI rank #'+r.ceirank,cls(r.cei-1)),
 kpi('Payroll per actual win',money(r.cost,2),'Actual wins, not marginal cost')
 ].join('');
 $('longStats').innerHTML=metric('Average payroll',money(long.payroll))+metric('Average WAFE',signed(long.wafe),cls(long.wafe))+metric('10-season WAFE rank','#'+long.waferank)+metric('Positive WAFE seasons',long.positive+'/10');
 $('historySummary').innerHTML='<strong>'+r.team+'</strong> averaged '+fmt(long.wins)+' actual wins and '+fmt(long.expected)+' expected wins per season. Ten-season average payroll rank: #'+long.payrank+' of 30.';
 $('historyTable').innerHTML='<table><thead><tr><th>Season</th><th>Payroll</th><th>W–L</th><th>WAFE</th></tr></thead><tbody>'+h.slice().reverse().map(t=>'<tr class="'+(t.year===r.year?'selected':'')+'"><td>'+t.year+'</td><td>'+money(t.payroll,1)+'</td><td>'+t.wins+'–'+t.losses+'</td><td class="'+cls(t.wafe)+'">'+signed(t.wafe)+'</td></tr>').join('')+'</tbody></table>';
 lineChart($('history'),{x:h.map(t=>String(t.year)),series:[{v:h.map(t=>t.wins),color:'#146b4e',dots:true},{v:h.map(t=>t.expected),color:'#829898',dots:true}],formatY:n=>fmt(n,0),minY:Math.min(...h.map(t=>Math.min(t.wins,t.expected)))-4,maxY:Math.max(...h.map(t=>Math.max(t.wins,t.expected)))+5});
 drawScenario();
}
function drawScenario(){
 const r=current(), add=+$('budget').value, model=$('model').value, start=prediction(r.payroll,r.league,model), exp=prediction(r.payroll+add*1e6,r.league,model), gap=exp-D.wildcard;
 $('invest').textContent='+$'+add+'M';$('minus').disabled=add===0;$('plus').disabled=add===300;
 $('scenarioStats').innerHTML=metric('New payroll',money(r.payroll+add*1e6))+metric('Expected wins',fmt(exp))+metric('Added expected wins',signed(exp-start),'pos')+metric('Vs. wildcard target',signed(gap),cls(gap));
 const xs=Array.from({length:31},(_,i)=>i*10), ys=xs.map(a=>prediction(r.payroll+a*1e6,r.league,model)), pace=r.pct*162;
 const max=300;
 let ix=max/10+1;
 lineChart($('projection'),{x:xs.slice(0,ix).map(a=>'+$'+a+'M'),series:[{v:ys.slice(0,ix),color:'#146b4e',dots:false},{v:xs.slice(0,ix).map(()=>D.wildcard),color:'#b77815',dash:true},{v:xs.slice(0,ix).map(()=>pace),color:'#829898',dash:true}],formatY:n=>fmt(n,0),minY:Math.min(start,pace,D.wildcard)-3,maxY:Math.max(ys[ix-1],pace,D.wildcard)+3,selected:add/10,tooltip:$('projectionTip')});
 $('steps').innerHTML=xs.map((a,i)=>'<tr class="'+(a===add?'selected ':'')+(ys[i]>=D.wildcard?'hit':'')+'"><td>+$'+a+'M</td><td>'+money(r.payroll+a*1e6,1)+'</td><td>'+fmt(ys[i])+'</td><td>'+signed(ys[i]-start)+'</td><td class="'+cls(ys[i]-D.wildcard)+'">'+signed(ys[i]-D.wildcard)+'</td></tr>').join('');
 const selected=$('steps').querySelector('.selected'); if(selected){const sc=selected.closest('.scroll');sc.scrollTop=Math.max(0,sc.scrollTop+selected.getBoundingClientRect().top-sc.getBoundingClientRect().top-sc.clientHeight/2);}
 const marginal=prediction(r.payroll+(add+10)*1e6,r.league,model)-exp; $('marginalNote').innerHTML='<strong>Next $10M:</strong> '+signed(marginal,2)+' expected wins · '+money(1e7/marginal,2)+' per additional expected win at this scenario.'; const m=D.models[model], rpTarget=model==='linear'?(D.wildcard/162-m.a)/m.b:Math.exp((D.wildcard/162-m.a)/m.b), target=Math.max(0,rpTarget*r.league-r.payroll), increment=Math.ceil(target/1e7)*10;
 $('targetNote').innerHTML='<strong>Payroll-only wildcard target:</strong> '+(target===0?'The starting payroll already clears the model benchmark.':'An estimated '+money(target)+' more payroll ('+((increment>300)?'outside the +$300M simulator':'next $10M step: +$'+increment+'M')+') is associated with 88.3 expected wins.')+' This is not a guaranteed playoff berth.';
 const relative=(r.payroll+add*1e6)/r.league; const outside=relative<D.range[0]||relative>D.range[1]||rpTarget>D.range[1]||rpTarget<D.range[0]; $('warning').hidden=!outside;$('warning').textContent='Extrapolation caution: the selected scenario or calculated target falls outside the observed relative payroll range ('+fmt(D.range[0]*100,0)+'%–'+fmt(D.range[1]*100,0)+'%).';
}
function drawRankings(){
 const all=$('period').value==='career'?career:getSeason(+$('year').value), query=$('search').value.toLowerCase();
 let filtered=all.filter(r=>r.team.toLowerCase().includes(query)).sort((a,b)=>((typeof a[sortKey]==='string')?a[sortKey].localeCompare(b[sortKey]):a[sortKey]-b[sortKey])*(ascending?1:-1));
 $('rankingRows').innerHTML=filtered.map(r=>'<tr tabindex="0" role="link" data-team="'+r.team+'" class="'+(r.team===$('team').value?'selected':'')+'"><td>#'+r.payrank+'</td><td><strong>'+r.team+'</strong></td><td>'+money(r.payroll)+'</td><td>'+fmt(r.wins,$('period').value==='career'?1:0)+'</td><td>'+fmt(r.expected)+'</td><td class="'+cls(r.wafe)+'">'+signed(r.wafe)+'</td><td>#'+r.ceirank+'</td><td>#'+r.waferank+'</td></tr>').join('');
 document.querySelectorAll('#rankTable th').forEach(t=>{if(!t.dataset.base)t.dataset.base=t.textContent;t.textContent=t.dataset.base+(t.dataset.key===sortKey?(ascending?' ↑':' ↓'):'');t.setAttribute('aria-sort',t.dataset.key===sortKey?(ascending?'ascending':'descending'):'none');});
 const annual=years.map(y=>{const a=rows.filter(r=>r.year===y);return [Math.max(...a.map(r=>r.payroll))/1e6,average(a,'payroll')/1e6,Math.min(...a.map(r=>r.payroll))/1e6]});
 lineChart($('league'),{x:years.map(String),series:[{v:annual.map(a=>a[0]),color:'#146b4e',dots:true},{v:annual.map(a=>a[1]),color:'#b77815',dots:true},{v:annual.map(a=>a[2]),color:'#829898',dots:true}],formatY:n=>'$'+fmt(n,0)+'M',minY:0,maxY:450});
}
function lineChart(canvas, opts){
 if(!canvas.offsetWidth)return;
 const W=canvas.clientWidth,H=canvas.clientHeight, dpr=window.devicePixelRatio||1;canvas.width=W*dpr;canvas.height=H*dpr;const ctx=canvas.getContext('2d');ctx.scale(dpr,dpr);
 const left=55,right=W-31,top=17,bottom=H-35, ylo=opts.minY,yhi=opts.maxY;const px=i=>left+(right-left)*i/Math.max(1,opts.x.length-1), py=v=>bottom-(v-ylo)/(yhi-ylo)*(bottom-top);
 ctx.font='12px system-ui';ctx.textBaseline='middle';ctx.textAlign='right';
 for(let i=0;i<=4;i++){const v=ylo+(yhi-ylo)*i/4,y=py(v);ctx.strokeStyle='#e2e8e2';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(left,y);ctx.lineTo(right,y);ctx.stroke();ctx.fillStyle='#667b73';ctx.fillText(opts.formatY(v),left-9,y)}
 ctx.textAlign='center';const stride=Math.max(1,Math.ceil(opts.x.length/Math.max(3,Math.floor((right-left)/58))));
 for(let i=0;i<opts.x.length;i+=stride){ctx.fillStyle='#667b73';ctx.fillText(opts.x[i],px(i),H-15)}
 opts.series.forEach(s=>{ctx.strokeStyle=s.color;ctx.lineWidth=s.dash?1.8:3;ctx.setLineDash(s.dash?[6,5]:[]);ctx.beginPath();s.v.forEach((v,i)=>i?ctx.lineTo(px(i),py(v)):ctx.moveTo(px(i),py(v)));ctx.stroke();ctx.setLineDash([]);if(s.dots)s.v.forEach((v,i)=>{ctx.beginPath();ctx.arc(px(i),py(v),3.7,0,Math.PI*2);ctx.fillStyle=s.color;ctx.fill()});});
 if(opts.selected!==undefined&&opts.selected<opts.x.length){let i=opts.selected,x=px(i),y=py(opts.series[0].v[i]);ctx.strokeStyle='#146b4e55';ctx.setLineDash([3,5]);ctx.beginPath();ctx.moveTo(x,top);ctx.lineTo(x,bottom);ctx.stroke();ctx.setLineDash([]);ctx.beginPath();ctx.arc(x,y,7,0,Math.PI*2);ctx.fillStyle='#146b4e';ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();ctx.font='bold 12px system-ui';ctx.fillStyle='#146b4e';ctx.textAlign='center';ctx.fillText(fmt(opts.series[0].v[i]),Math.max(left+12,Math.min(right-12,x)),Math.max(8,y-15));}
 if(opts.tooltip){canvas.onmousemove=e=>{const rect=canvas.getBoundingClientRect(),i=Math.max(0,Math.min(opts.x.length-1,Math.round((e.clientX-rect.left-left)/(right-left)*(opts.x.length-1))));opts.tooltip.textContent=opts.x[i]+' · '+fmt(opts.series[0].v[i])+' expected wins';opts.tooltip.style.left=Math.max(0,Math.min(W-180,px(i)-65))+'px';opts.tooltip.style.top=Math.max(0,py(opts.series[0].v[i])-41)+'px';opts.tooltip.classList.add('show')};canvas.onmouseleave=()=>opts.tooltip.classList.remove('show');}
}
function switchPage(p){currentPage=p;document.querySelectorAll('.page').forEach(e=>e.hidden=e.id!==p);document.querySelectorAll('.nav button').forEach(b=>b.classList.toggle('active',b.dataset.page===p));render();}
function render(){if(currentPage==='overview')drawOverview();if(currentPage==='rankings')drawRankings();}
document.querySelectorAll('.nav button').forEach(b=>b.onclick=()=>switchPage(b.dataset.page));
$('team').onchange=render;$('year').onchange=render; $('shareView').onclick=async()=>{const u=new URL(location.href);u.searchParams.set('team',$('team').value);u.searchParams.set('year',$('year').value);try{await navigator.clipboard.writeText(u.href);$('shareView').textContent='Link copied';setTimeout(()=>$('shareView').textContent='Copy view link',1800);}catch{window.prompt('Copy this franchise view link:',u.href)}};
$('model').onchange=drawScenario;$('budget').oninput=drawScenario;
$('minus').onclick=()=>{$('budget').value=Math.max(0,+$('budget').value-10);drawScenario()};$('plus').onclick=()=>{$('budget').value=Math.min(300,+$('budget').value+10);drawScenario()};$('reset').onclick=()=>{$('budget').value=0;drawScenario()};
$('period').onchange=drawRankings;$('search').oninput=drawRankings;document.querySelectorAll('#rankTable th').forEach(t=>{t.tabIndex=0;t.role='button';const f=()=>{if(sortKey===t.dataset.key)ascending=!ascending;else{sortKey=t.dataset.key;ascending=['team','payrank','waferank','ceirank'].includes(sortKey)}drawRankings()};t.onclick=f;t.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();f()}}});
function selectRank(e){const tr=e.target.closest('tr[data-team]');if(tr){$('team').value=tr.dataset.team;switchPage('overview');window.scrollTo(0,0)}}
$('rankingRows').onclick=selectRank;$('rankingRows').onkeydown=e=>{if(e.key==='Enter')selectRank(e)};
$('cutoffs').innerHTML=D.cutoffs.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('');
let resizeTimer;window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(render,100)});
render();
