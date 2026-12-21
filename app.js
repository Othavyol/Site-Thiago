const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const db={g:(k,d)=>JSON.parse(localStorage.getItem(k)||'null')??d,s:(k,v)=>localStorage.setItem(k,JSON.stringify(v))};
const TRAINER_EMAIL='contato@seuemail.com'; // trocar depois

$('#tk').innerHTML=Array(8).fill('<span>SUA BASE ESTÁ AQUI ★ TUDO QUE VOCÊ PRECISA EM UM SÓ SITE ★ FORÇA • FOCO • EVOLUÇÃO ★ SEM DESCULPAS, SÓ RESULTADO ★</span>').join('');

/* ---------- navegação ---------- */
function show(id){$$('.view').forEach(v=>v.classList.toggle('on',v.id==id));$('footer').style.display=id=='login'?'none':'';scrollTo(0,0);setTimeout(reveal,100)}
document.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g){
  if(g.dataset.go=='login'&&db.g('user')){return show(db.g('user').role=='a'?'admin':'student')}
  if(g.dataset.go=='home'&&db.g('user')&&false)return;show(g.dataset.go)}});
function reveal(){const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('show');
  x.target.querySelectorAll('[data-n]').forEach(c=>count(c));if(x.target.dataset.n)count(x.target);io.unobserve(x.target)}}),{threshold:.15});
  $$('.rv:not(.show)').forEach(el=>io.observe(el))}
function count(c){if(c.done)return;c.done=1;const n=+c.dataset.n;let i=0;const t=setInterval(()=>{i+=Math.ceil(n/50);if(i>=n){i=n;clearInterval(t)}c.textContent='+'+i},30)}
reveal();

/* ---------- login fake ---------- */
const USERS={aluno:{p:'123',role:'s',name:'João Silva'},admin:{p:'admin',role:'a',name:'Treinador'}};
$('#loginForm').onsubmit=e=>{e.preventDefault();const u=USERS[$('#u').value.trim().toLowerCase()];
  if(!u||u.p!==$('#p').value)return $('#err').textContent='Usuário ou senha inválidos';
  db.s('user',u);enter()};
function enter(){const u=db.g('user');if(!u)return;$('#authBtn').textContent='Sair';$('#authBtn').dataset.go='';
  $('#authBtn').onclick=()=>{localStorage.removeItem('user');location.reload()};
  if(u.role=='a'){renderAdmin();show('admin')}else{$('#hi').innerHTML='OLÁ, <em>'+u.name.toUpperCase()+'</em>';renderStudent();show('student')}}

$$('.tabs button').forEach(b=>b.onclick=()=>{$$('.tabs button').forEach(x=>x.classList.toggle('on',x==b));
  $$('.tab').forEach(t=>t.classList.toggle('on',t.id==b.dataset.t));if(b.dataset.t=='t-prog')drawChart()});

/* ---------- treino ---------- */
const yt=n=>'https://www.youtube.com/results?search_query='+encodeURIComponent('como executar '+n);
// [exercício, séries, reps, carga inicial kg]. Para vídeo específico, troque yt(nome) por o link direto.
const W={Seg:['Peito + Tríceps',[['Supino inclinado',4,'8-10',30],['Supino reto',4,'8-10',40],['Crucifixo',3,'12',12],['Tríceps corda',3,'12',25]]],
Ter:['Costas + Bíceps',[['Puxada frontal',4,'10',45],['Remada curvada',4,'8-10',35],['Rosca direta',3,'10',15],['Rosca martelo',3,'12',12]]],
Qua:null,
Qui:['Pernas',[['Agachamento livre',4,'8-10',50],['Leg press',4,'12',120],['Cadeira extensora',3,'12',40],['Mesa flexora',3,'12',35]]],
Sex:['Ombros + Abdômen',[['Desenvolvimento',4,'10',20],['Elevação lateral',4,'12',8],['Encolhimento',3,'12',24],['Prancha',3,'45s',0]]],
Sáb:['Full body leve',[['Remada baixa',3,'12',35],['Flexão de braço',3,'15',0],['Afundo',3,'12',16]]],
Dom:null};
const exList=[...new Set(Object.values(W).filter(Boolean).flatMap(d=>d[1].map(e=>e[0])))];
const r25=x=>(Math.round(x*2)/2);
function renderStudent(){
  const today=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'][new Date().getDay()];
  $('#week').innerHTML=Object.entries(W).map(([d,v])=>`<div class="day ${v?'':'rest'} ${d==today?'today':''}"><b>${d}</b>${v?v[0]:'😴 Descanso'}</div>`).join('');
  $('#treinos').innerHTML=Object.entries(W).filter(([,v])=>v).map(([d,v])=>`<div class="card" style="margin-bottom:16px"><h3>${d} — ${v[0]}</h3><div style="overflow-x:auto"><table>
   <tr><th>Exercício</th><th>Séries</th><th>Reps</th><th>Mês 1</th><th>Mês 2 (+5%)</th><th>Mês 3 (+10%)</th><th>Como executar</th></tr>
   ${v[1].map(e=>`<tr><td>${e[0]}</td><td>${e[1]}</td><td>${e[2]}</td><td>${e[3]}kg</td><td>${r25(e[3]*1.05)}kg</td><td>${r25(e[3]*1.1)}kg</td><td><a href="${yt(e[0])}" target="_blank" rel="noopener">▶ Ver vídeo</a></td></tr>`).join('')}</table></div></div>`).join('');
  const P=db.g('prog',[]);const last=P.filter(p=>p.bw).slice(-1)[0];
  $('#kpis').innerHTML=[['Treinos/semana',Object.values(W).filter(Boolean).length],['Descansos',Object.values(W).filter(v=>!v).length],['Registros',P.length],['Peso atual',last?last.bw+' kg':'—']]
   .map(k=>`<div class="card rv"><small>${k[0]}</small><div style="font-size:34px;color:var(--r);font-weight:900">${k[1]}</div></div>`).join('');reveal();
  $('#g-ex').innerHTML=exList.map(e=>`<option>${e}</option>`).join('');
  $('#g-view').innerHTML='<option>Peso corporal</option>'+exList.map(e=>`<option>${e}</option>`).join('');$('#g-view').onchange=drawChart;
  $('#food').innerHTML=F.map((f,i)=>`<option value="${i}">${f[0]} (${f[1]} kcal/100g)</option>`).join('');renderMeal()}

/* ---------- dieta ---------- */
let target=0;
$('#calc').onclick=()=>{const p=+$('#c-peso').value,a=+$('#c-alt').value,i=+$('#c-idade').value,m=$('#c-sexo').value=='m';
  if(!p||!a||!i)return $('#calcOut').textContent='Preencha peso, altura e idade.';
  const tmb=10*p+6.25*a-5*i+(m?5:-161),get=tmb*+$('#c-ativ').value;target=Math.round(get+ +$('#c-obj').value);
  const imc=p/((a/100)**2);
  $('#calcOut').innerHTML=`IMC: <b>${imc.toFixed(1)}</b><br>TMB: <b>${Math.round(tmb)} kcal</b><br>Gasto diário: <b>${Math.round(get)} kcal</b><br>Meta: <b>${target} kcal</b><br>Proteína ~<b>${Math.round(p*2)}g</b> • Água ~<b>${(p*.035).toFixed(1)}L</b>`;renderMeal()};
// [alimento, kcal, proteína, carbo, gordura] por 100g
const F=[['Arroz branco cozido',130,2.5,28,.3],['Arroz integral cozido',124,2.6,26,1],['Feijão cozido',77,4.5,14,.5],['Peito de frango grelhado',165,31,0,3.6],['Carne moída (patinho)',219,27,0,12],['Ovo cozido',155,13,1.1,11],['Batata-doce cozida',86,1.6,20,.1],['Macarrão cozido',158,5.8,31,.9],['Pão francês',300,9,58,3],['Aveia em flocos',394,14,67,8],['Banana',89,1.1,23,.3],['Maçã',52,.3,14,.2],['Leite integral',61,3.2,4.8,3.3],['Iogurte natural',61,3.5,4.7,3.3],['Whey protein',400,80,8,6],['Pasta de amendoim',588,25,20,50],['Azeite de oliva',884,0,0,100],['Brócolis cozido',35,2.4,7,.4],['Atum em lata',116,26,0,1],['Queijo minas',264,17,3,20],['Tapioca (goma)',240,0,60,0],['Salmão grelhado',208,22,0,13]];
let meal=db.g('meal',[]);
$('#add').onclick=()=>{const g=+$('#grams').value;if(!g)return;meal.push({i:+$('#food').value,g});db.s('meal',meal);renderMeal()};
function renderMeal(){let k=0,p=0,c=0,f=0;
  $('#meal').innerHTML=meal.map((m,n)=>{const x=F[m.i],r=m.g/100;k+=x[1]*r;p+=x[2]*r;c+=x[3]*r;f+=x[4]*r;
   return `<li><span>${x[0]} — ${m.g}g (${Math.round(x[1]*r)} kcal)</span><button onclick="meal.splice(${n},1);db.s('meal',meal);renderMeal()">✕</button></li>`}).join('');
  $('#tot').innerHTML=`Total: <b>${Math.round(k)} kcal</b>${target?' / meta '+target:''}<br>P <b>${Math.round(p)}g</b> • C <b>${Math.round(c)}g</b> • G <b>${Math.round(f)}g</b>`;
  $('#barfill').style.width=Math.min(100,target?k/target*100:0)+'%'}

/* ---------- progressão ---------- */
$('#save').onclick=()=>{const s=+$('#g-sem').value;if(!s)return alert('Informe o número da semana');
  const P=db.g('prog',[]);P.push({s,ex:$('#g-ex').value,load:+$('#g-carga').value||null,bw:+$('#g-peso').value||null});db.s('prog',P);
  ['#g-carga','#g-peso'].forEach(i=>$(i).value='');drawChart();renderStudent()};
function drawChart(){const cv=$('#chart'),x=cv.getContext('2d'),v=$('#g-view').value,P=db.g('prog',[]);
  const pts=P.filter(p=>v=='Peso corporal'?p.bw:(p.ex==v&&p.load)).map(p=>[p.s,v=='Peso corporal'?p.bw:p.load]).sort((a,b)=>a[0]-b[0]);
  x.clearRect(0,0,600,300);x.fillStyle='#9a9a9a';x.font='13px sans-serif';
  if(pts.length<1){x.fillText('Sem dados ainda — registre sua primeira semana!',150,150);return}
  const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),mx=Math.max(...xs),mn=Math.min(...xs),yM=Math.max(...ys)*1.1,ym=Math.min(...ys)*.9;
  const X=a=>40+(mx==mn?260:(a-mn)/(mx-mn)*520),Y=b=>260-(b-ym)/((yM-ym)||1)*230;
  x.strokeStyle='#333';for(let i=0;i<5;i++){const y=30+i*57;x.beginPath();x.moveTo(40,y);x.lineTo(580,y);x.stroke();x.fillText((yM-(yM-ym)*i/4).toFixed(1),2,y+4)}
  let t=0;(function an(){t=Math.min(1,t+.04);x.clearRect(0,0,600,300);
   x.strokeStyle='#333';for(let i=0;i<5;i++){const y=30+i*57;x.beginPath();x.moveTo(40,y);x.lineTo(580,y);x.stroke();x.fillText((yM-(yM-ym)*i/4).toFixed(1),2,y+4)}
   x.strokeStyle='#e10600';x.lineWidth=3;x.shadowColor='#e10600';x.shadowBlur=12;x.beginPath();
   pts.forEach((p,i)=>{const px=X(p[0]),py=260-(260-Y(p[1]))*t;i?x.lineTo(px,py):x.moveTo(px,py)});x.stroke();x.shadowBlur=0;
   pts.forEach(p=>{x.fillStyle='#fff';x.beginPath();x.arc(X(p[0]),260-(260-Y(p[1]))*t,5,0,7);x.fill();x.fillStyle='#9a9a9a';x.fillText('S'+p[0],X(p[0])-8,282)});
   if(t<1)requestAnimationFrame(an)})()}

/* ---------- admin ---------- */
function renderAdmin(){
  const A=[['João Silva','Consultoria Plus','Hipertrofia','Ativo'],['Mariana Souza','Consultoria + Dieta','Emagrecimento','Ativo'],['Rafael Torres','Consultoria','Força','Ativo'],['Camila Alves','Dieta','Definição','Pendente']];
  const V=[['João Silva','20/12','09:00'],['Camila Alves','22/12','18:30'],['Pedro Lima','27/12','07:00']];
  $('#akpi').innerHTML=[['Alunos ativos',A.length],['Avaliações agendadas',V.length],['Receita mensal','R$ 1.480'],['Retenção','94%']].map(k=>`<div class="card"><small>${k[0]}</small><div style="font-size:32px;color:var(--r);font-weight:900">${k[1]}</div></div>`).join('');
  $('#alunos').innerHTML='<tr><th>Nome</th><th>Plano</th><th>Objetivo</th><th>Status</th></tr>'+A.map(a=>`<tr>${a.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('');
  $('#avals').innerHTML='<tr><th>Aluno</th><th>Data</th><th>Hora</th></tr>'+V.map(a=>`<tr>${a.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('');
  $('#planos').innerHTML=[['Consultoria Online','R$ 149/mês','Treino + suporte WhatsApp'],['Montagem de Dieta','R$ 89','Plano alimentar personalizado'],['Consultoria Plus','R$ 219/mês','Treino + dieta + avaliações']].map(p=>`<div class="card"><b>${p[0]}</b><div style="font-size:28px;color:var(--r);font-weight:900">${p[1]}</div><p>${p[2]}</p></div>`).join('')}

/* ---------- formulário de avaliação (e-mail depois) ---------- */
$('#evalForm').onsubmit=e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target));
  // Por enquanto abre o e-mail do aluno; depois trocamos por EmailJS/Formspree
  location.href=`mailto:${TRAINER_EMAIL}?subject=${encodeURIComponent('Avaliação - '+d.nome)}&body=${encodeURIComponent(`Nome: ${d.nome}\nE-mail: ${d.email}\nData: ${d.data}\n${d.msg}`)}`;
  $('#evalOk').textContent='Pedido enviado!'};

/* ======== V2: efeitos ======== */
var TW=['Treino, dieta e evolução em um só lugar.','Planilha personalizada para o seu objetivo.','Veja sua carga subir semana após semana.'];
(function(){let i=0,j=0,d=0;const el=$('#tw');(function t(){const s=TW[i];j+=d?-1:1;el.textContent=s.slice(0,j);let w=d?25:55;
 if(!d&&j==s.length){d=1;w=1800}else if(d&&j==0){d=0;i=(i+1)%TW.length;w=400}setTimeout(t,w)})()})();
$('#tk2').innerHTML=Array(6).fill('<span>🏋️ TREINO ✦ 🥗 DIETA ✦ 📈 EVOLUÇÃO ✦ 🔥 RESULTADO ✦ 💪 DISCIPLINA ✦ 📅 AVALIAÇÃO ✦</span>').join('');
(function(){const c=$('#fx'),x=c.getContext('2d');let W,H;const P=[];const rs=()=>{W=c.width=innerWidth;H=c.height=innerHeight};rs();addEventListener('resize',rs);
 for(let i=0;i<70;i++)P.push({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:Math.random()*2+.5,v:Math.random()*.6+.2});
 (function f(){x.clearRect(0,0,W,H);P.forEach(p=>{p.y-=p.v;p.x+=Math.sin(p.y/50)*.3;if(p.y<0){p.y=H;p.x=Math.random()*W}x.fillStyle='rgba(255,70,40,.55)';x.shadowColor='#e10600';x.shadowBlur=8;x.beginPath();x.arc(p.x,p.y,p.r,0,7);x.fill()});requestAnimationFrame(f)})()})();
addEventListener('mousemove',e=>{const g=$('#glow');g.style.left=e.clientX+'px';g.style.top=e.clientY+'px';
 const t=e.target.closest('.card,.tile');if(t&&!t.classList.contains('hot')&&!t.closest('#admin,#adetail')){const r=t.getBoundingClientRect();t.style.transform=`perspective(700px) rotateY(${((e.clientX-r.left)/r.width-.5)*10}deg) rotateX(${-((e.clientY-r.top)/r.height-.5)*10}deg) translateY(-5px)`}
 const h=$('.hero');if(h&&scrollY<600){h.style.setProperty('--mx',(e.clientX/innerWidth-.5)*-40);h.style.setProperty('--my',(e.clientY/innerHeight-.5)*-30)}});
addEventListener('mouseout',e=>{const t=e.target.closest&&e.target.closest('.card,.tile');if(t&&!t.classList.contains('hot'))t.style.transform=''});
addEventListener('scroll',()=>{$('#sp').style.width=scrollY/(document.body.scrollHeight-innerHeight)*100+'%'});

/* ---- aluno: treino de hoje ---- */
var _rs=renderStudent;renderStudent=function(){_rs();
 const day=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'][new Date().getDay()],v=W[day],key='done_'+new Date().toDateString(),done=db.g(key,[]);
 if(!v){$('#today').innerHTML='<div class="ring" style="--p:100"><span>😴</span></div><div><small>HOJE • '+day.toUpperCase()+'</small><h3>Dia de descanso</h3><p>Hidrate-se, durma bem e recupere os músculos. 💤</p></div>';return}
 const upd=()=>{const p=Math.round(done.length/v[1].length*100);$('#today .ring').style.setProperty('--p',p);$('#today .ring span').textContent=p+'%'};
 $('#today').innerHTML=`<div class="ring"><span>0%</span></div><div><small>TREINO DE HOJE • ${day.toUpperCase()}</small><h3>${v[0]}</h3>${v[1].map((e,i)=>`<label><input type="checkbox" data-i="${i}" ${done.includes(i)?'checked':''}>${e[0]} — ${e[1]}x${e[2]}</label>`).join('')}</div>`;
 $$('#today input').forEach(c=>c.onchange=()=>{const i=+c.dataset.i;c.checked?done.push(i):done.splice(done.indexOf(i),1);db.s(key,done);upd()});upd()};

/* ---- gráficos ---- */
function cx(id){const c=$(id);c.width=520;c.height=260;return c.getContext('2d')}
function grid(x){x.strokeStyle='#2a2a2a';for(let i=0;i<5;i++){x.beginPath();x.moveTo(40,30+i*47);x.lineTo(510,30+i*47);x.stroke()}x.fillStyle='#999';x.font='12px sans-serif'}
function lineC(id,L,V){const x=cx(id),mx=Math.max(...V)*1.15,n=V.length;let t=0;(function a(){t=Math.min(1,t+.05);x.clearRect(0,0,520,260);grid(x);
 const X=i=>50+i*450/(n-1),Y=v=>218-v/mx*188*t,g=x.createLinearGradient(0,30,0,220);g.addColorStop(0,'#e1060099');g.addColorStop(1,'#e1060000');
 x.beginPath();V.forEach((v,i)=>i?x.lineTo(X(i),Y(v)):x.moveTo(X(i),Y(v)));x.strokeStyle='#ff3b30';x.lineWidth=3;x.shadowColor='#e10600';x.shadowBlur=12;x.stroke();x.shadowBlur=0;
 x.lineTo(X(n-1),218);x.lineTo(X(0),218);x.fillStyle=g;x.fill();x.fillStyle='#aaa';L.forEach((l,i)=>x.fillText(l,X(i)-10,245));V.forEach((v,i)=>{x.fillStyle='#fff';x.beginPath();x.arc(X(i),Y(v),4,0,7);x.fill()});if(t<1)requestAnimationFrame(a)})()}
function barC(id,L,V){const x=cx(id),mx=Math.max(...V)*1.2,w=450/V.length;let t=0;(function a(){t=Math.min(1,t+.05);x.clearRect(0,0,520,260);grid(x);
 V.forEach((v,i)=>{const h=v/mx*188*t,g=x.createLinearGradient(0,218-h,0,218);g.addColorStop(0,'#ff3b30');g.addColorStop(1,'#7a0300');x.fillStyle=g;x.fillRect(55+i*w,218-h,w-18,h);x.fillStyle='#aaa';x.fillText(L[i],60+i*w,245);x.fillStyle='#fff';x.fillText(v,65+i*w,212-h)});if(t<1)requestAnimationFrame(a)})()}
function donut(id,V,C){const x=cx(id),s=V.reduce((a,b)=>a+b),cxx=260,cy=130;let t=0;(function a(){t=Math.min(1,t+.04);x.clearRect(0,0,520,260);let st=-Math.PI/2;
 V.forEach((v,i)=>{const e=st+v/s*Math.PI*2*t;x.beginPath();x.arc(cxx,cy,95,st,e);x.lineWidth=34;x.strokeStyle=C[i];x.stroke();st=e});x.fillStyle='#fff';x.font='bold 30px sans-serif';x.textAlign='center';x.fillText(s,cxx,cy+8);x.font='12px sans-serif';x.fillStyle='#999';x.fillText('alunos',cxx,cy+26);x.textAlign='left';if(t<1)requestAnimationFrame(a)})()}

/* ---- admin ---- */
var AL=[['João Silva','Consultoria Plus','Hipertrofia','Ativo',82,'78→83kg'],['Mariana Souza','Consultoria + Dieta','Emagrecimento','Ativo',91,'82→70kg'],['Rafael Torres','Consultoria','Força','Ativo',74,'85→88kg'],['Camila Alves','Dieta','Definição','Pendente',40,'64→61kg'],['Pedro Lima','Consultoria Plus','Hipertrofia','Ativo',66,'70→74kg'],['Larissa Costa','Consultoria','Emagrecimento','Ativo',88,'75→68kg'],['Bruno Martins','Consultoria Plus','Recomposição','Ativo',79,'90→86kg'],['Fernanda Reis','Dieta','Emagrecimento','Inativo',22,'72→71kg']];
var AV=[['João Silva','20/12','09:00','Reavaliação','(35) 99999-1111','Confirmada'],['Camila Alves','22/12','18:30','Avaliação inicial','(35) 99999-2222','Pendente'],['Pedro Lima','27/12','07:00','Bioimpedância','(35) 99999-3333','Confirmada'],['Larissa Costa','29/12','08:30','Reavaliação','(35) 99999-4444','Pendente'],['Novo lead – Ana P.','03/01','19:00','Avaliação inicial','(35) 99999-5555','Pendente'],['Bruno Martins','05/01','10:00','Reavaliação','(35) 99999-6666','Confirmada']];
renderAdmin=function(){
 $('#clock').textContent='📅 '+new Date().toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'});
 $('#akpi').innerHTML=[['Alunos ativos','7','▲ +2 este mês'],['Avaliações agendadas',AV.length,'3 confirmadas'],['Receita mensal','R$ 1.480','▲ +12%'],['Retenção','94%','▲ +3%'],['Adesão média','68%','aos treinos']].map(k=>`<div class="card"><small>${k[0]}</small><div class="big">${k[1]}</div><span class="up">${k[2]}</span></div>`).join('');
 lineC('#ch1',['Jul','Ago','Set','Out','Nov','Dez'],[820,960,1100,1210,1320,1480]);barC('#ch2',['Jul','Ago','Set','Out','Nov','Dez'],[3,5,4,7,6,9]);
 const C=['#e10600','#ff8a00','#ffd000'],N=['Consultoria Plus','Consultoria','Dieta'];donut('#ch3',[3,3,2],C);$('#leg').innerHTML=N.map((n,i)=>`<span><b style="color:${C[i]}">●</b> ${n}</span>`).join('');
 const lst=q=>{$('#alunos').innerHTML=AL.filter(a=>(a[0]+a[1]).toLowerCase().includes(q)).map(a=>`<div class="s"><div class="top"><div class="av">${a[0][0]}</div><div><b>${a[0]}</b><small>${a[1]} • ${a[2]}</small></div><span class="tag ${a[3]=='Ativo'?'':a[3]=='Pendente'?'p':'c'}" style="margin-left:auto">${a[3]}</span></div><div class="pb"><i style="width:${a[4]}%"></i></div><small>Adesão ${a[4]}% • Peso ${a[5]}</small></div>`).join('')};
 lst('');$('#busca').oninput=e=>lst(e.target.value.toLowerCase());
 const row=()=>{$('#avals').innerHTML='<tr><th>Aluno</th><th>Data</th><th>Hora</th><th>Tipo</th><th>Contato</th><th>Status</th><th>Ações</th></tr>'+AV.map((a,i)=>`<tr>${a.slice(0,5).map(c=>`<td>${c}</td>`).join('')}<td><span class="tag ${a[5]=='Confirmada'?'':a[5]=='Pendente'?'p':'c'}">${a[5]}</span></td><td><button data-i="${i}" data-s="Confirmada">✔</button><button data-i="${i}" data-s="Cancelada">✕</button><a href="https://wa.me/55${a[4].replace(/\D/g,'')}" target="_blank">💬</a></td></tr>`).join('');
  $$('#avals button').forEach(b=>b.onclick=()=>{AV[b.dataset.i][5]=b.dataset.s;row()})};row();
 $('#planos').innerHTML=[['Consultoria Online','R$ 149/mês','Treino + suporte WhatsApp','3 alunos'],['Montagem de Dieta','R$ 89','Plano alimentar personalizado','2 alunos'],['Consultoria Plus','R$ 219/mês','Treino + dieta + avaliações','3 alunos']].map(p=>`<div class="card"><b>${p[0]}</b><div class="big">${p[1]}</div><p>${p[2]}</p><span class="tag">${p[3]}</span></div>`).join('')};

/* ===== V3: admin completo ===== */
var R=[820,960,1100,1210,1320,1480],M=['Jul','Ago','Set','Out','Nov','Dez'],NA=[3,5,4,7,6,9],RT=[88,90,91,92,93,94],AD=[60,63,66,64,67,68];
var PL=[['Consultoria Plus',657,3,'#e10600'],['Consultoria',447,3,'#ff8a00'],['Dieta',178,2,'#ffd000'],['Avulsos',198,0,'#b0b0b0']];
var brl=v=>'R$ '+Math.round(v).toLocaleString('pt-BR'),pc=(a,b)=>Math.round((a/b-1)*100);
var tag=s=>`<span class="tag ${s=='Ativo'||s=='Confirmada'?'':s=='Pendente'?'p':'c'}">${s}</span>`,pbar=p=>`<div class="pb" style="min-width:90px"><i style="width:${p}%"></i></div>${p}%`;
function tbl(h,r){return `<div style="overflow-x:auto"><table><tr>${h.map(c=>`<th>${c}</th>`).join('')}</tr>${r.map(a=>`<tr>${a.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</table></div>`}
function mini(a){return '<div class="mini">'+a.map(m=>`<div><small>${m[0]}</small><b>${m[1]}</b></div>`).join('')+'</div>'}
function cx(id,h){const c=$(id);c.width=1100;c.height=h||340;return c.getContext('2d')}
function lineC(id,L,V,f,lo){f=f||(v=>Math.round(v));lo=lo||0;const x=cx(id),H=x.canvas.height,mx=Math.max(...V)*1.1,n=V.length;let t=0;
 const X=i=>70+i*(980/(n-1)),Y=v=>H-40-(v-lo)/(mx-lo)*(H-70)*t;
 (function a(){t=Math.min(1,t+.04);x.clearRect(0,0,1100,H);x.strokeStyle='#2a2a2a';x.fillStyle='#8a8a8a';x.font='13px sans-serif';x.lineWidth=1;
  for(let i=0;i<5;i++){const y=30+i*(H-70)/4;x.beginPath();x.moveTo(60,y);x.lineTo(1070,y);x.stroke();x.fillText(f(lo+(mx-lo)*(1-i/4)),2,y+4)}
  const g=x.createLinearGradient(0,30,0,H-40);g.addColorStop(0,'#e1060099');g.addColorStop(1,'#e1060000');
  x.beginPath();V.forEach((v,i)=>i?x.lineTo(X(i),Y(v)):x.moveTo(X(i),Y(v)));x.strokeStyle='#ff3b30';x.lineWidth=4;x.shadowColor='#e10600';x.shadowBlur=14;x.stroke();x.shadowBlur=0;
  x.lineTo(X(n-1),H-40);x.lineTo(X(0),H-40);x.fillStyle=g;x.fill();
  V.forEach((v,i)=>{x.fillStyle='#fff';x.beginPath();x.arc(X(i),Y(v),5,0,7);x.fill();x.font='bold 14px sans-serif';x.fillText(f(v),X(i)-18,Y(v)-14);x.font='13px sans-serif';x.fillStyle='#999';x.fillText(L[i],X(i)-10,H-16)});
  if(t<1)requestAnimationFrame(a)})()}
function barC(id,L,V){const x=cx(id,300),H=300,mx=Math.max(...V)*1.2,w=980/V.length;let t=0;(function a(){t=Math.min(1,t+.05);x.clearRect(0,0,1100,H);
 V.forEach((v,i)=>{const h=v/mx*(H-70)*t,g=x.createLinearGradient(0,H-40-h,0,H-40);g.addColorStop(0,'#ff3b30');g.addColorStop(1,'#6a0200');x.fillStyle=g;x.fillRect(75+i*w,H-40-h,w-30,h);
  x.fillStyle='#fff';x.font='bold 15px sans-serif';x.fillText(v,75+i*w+(w-30)/2-6,H-48-h);x.fillStyle='#999';x.font='13px sans-serif';x.fillText(L[i],75+i*w+(w-30)/2-10,H-16)});if(t<1)requestAnimationFrame(a)})()}
function donut(id,V,C,c1,c2){const x=cx(id,320),s=V.reduce((a,b)=>a+b);let t=0;(function a(){t=Math.min(1,t+.04);x.clearRect(0,0,1100,320);let st=-Math.PI/2;
 V.forEach((v,i)=>{const e=st+v/s*Math.PI*2*t;x.beginPath();x.arc(550,160,115,st,e);x.lineWidth=46;x.strokeStyle=C[i];x.stroke();st=e});
 x.textAlign='center';x.fillStyle='#fff';x.font='bold 38px sans-serif';x.fillText(c1,550,162);x.fillStyle='#999';x.font='14px sans-serif';x.fillText(c2,550,188);x.textAlign='left';if(t<1)requestAnimationFrame(a)})()}
function hbars(){return AL.slice().sort((a,b)=>b[4]-a[4]).map(a=>`<div class="hb"><span>${a[0]}</span><div class="pb"><i style="width:${a[4]}%"></i></div><b>${a[4]}%</b></div>`).join('')}
function plTable(){return tbl(['Plano','Alunos','Receita','%'],PL.map(p=>[`<b style="color:${p[3]}">●</b> ${p[0]}`,p[2]||'—',brl(p[1]),Math.round(p[1]/1480*100)+'%']))}
function sec(t,big,sub,id,extra){return `<div class="sec"><div class="sh"><h3>${t}</h3><div class="big">${big}<span class="up">${sub}</span></div></div><canvas id="${id}"></canvas>${extra||''}</div>`}
function avTable(){['#avals','#avals2'].forEach(s=>{const t=$(s);if(!t)return;
 t.innerHTML='<tr><th>Aluno</th><th>Data</th><th>Hora</th><th>Tipo</th><th>Contato</th><th>Status</th><th>Ações</th></tr>'+AV.map((a,i)=>`<tr>${a.slice(0,5).map(c=>`<td>${c}</td>`).join('')}<td>${tag(a[5])}</td><td><button data-i="${i}" data-s="Confirmada">✔</button><button data-i="${i}" data-s="Cancelada">✕</button><a href="https://wa.me/55${a[4].replace(/\D/g,'')}" target="_blank">💬</a></td></tr>`).join('');
 $$(s+' button').forEach(b=>b.onclick=()=>{AV[b.dataset.i][5]=b.dataset.s;avTable()})})}
function risco(){return AL.filter(a=>a[4]<50).map(a=>[a[0],a[1],a[3],pbar(a[4])])}
function det(k){const b=$('#adbody');let h='',go=()=>{};
 if(k=='alunos')h='<h2>🧑‍🤝‍🧑 Todos os <em>alunos</em></h2>'+mini([['Total',AL.length],['Ativos',AL.filter(a=>a[3]=='Ativo').length],['Pendentes',AL.filter(a=>a[3]=='Pendente').length],['Inativos',AL.filter(a=>a[3]=='Inativo').length]])+tbl(['Aluno','Plano','Objetivo','Status','Adesão','Peso'],AL.map(a=>[`<b>${a[0]}</b>`,a[1],a[2],tag(a[3]),pbar(a[4]),a[5]]));
 if(k=='aval'){h='<h2>📅 Avaliações <em>físicas</em></h2>'+mini([['Agendadas',AV.length],['Confirmadas',AV.filter(a=>a[5]=='Confirmada').length],['Pendentes',AV.filter(a=>a[5]=='Pendente').length],['Próxima',AV[0][1]+' às '+AV[0][2]]])+'<div style="overflow-x:auto"><table id="avals2"></table></div>';go=avTable}
 if(k=='receita'){h='<h2>💰 Receita <em>detalhada</em></h2>'+mini([['Mês atual',brl(1480)],['Acumulado 6 meses',brl(6890)],['Ticket médio',brl(211)],['Projeção janeiro',brl(1620)]])+'<canvas id="ch5"></canvas><h3>Mês a mês</h3>'+tbl(['Mês','Receita','Variação','Novos alunos'],M.map((m,i)=>[m,brl(R[i]),i?'<span class="up">▲ +'+pc(R[i],R[i-1])+'%</span>':'—',NA[i]]))+'<h3>Por plano</h3>'+plTable();go=()=>lineC('#ch5',M,R,brl)}
 if(k=='ret'){h='<h2>♻️ <em>Retenção</em> de alunos</h2>'+mini([['Atual','94%'],['Meta','95%'],['Cancelamentos (Dez)',1],['Tempo médio de casa','7,4 meses']])+'<canvas id="ch6"></canvas><h3>Mês a mês</h3>'+tbl(['Mês','Retenção','Variação'],M.map((m,i)=>[m,RT[i]+'%',i?'<span class="up">▲ +'+(RT[i]-RT[i-1])+' pp</span>':'—']))+'<h3>⚠️ Alunos em risco</h3>'+tbl(['Aluno','Plano','Status','Adesão'],risco());go=()=>lineC('#ch6',M,RT,v=>Math.round(v)+'%',80)}
 if(k=='ades'){h='<h2>🔥 <em>Adesão</em> aos treinos</h2>'+mini([['Média geral','68%'],['Melhor aluno',AL.slice().sort((a,b)=>b[4]-a[4])[0][0]],['Abaixo de 50%',risco().length],['Meta','75%']])+'<canvas id="ch7"></canvas><h3>Ranking de alunos</h3>'+hbars()+'<h3>⚠️ Precisam de atenção</h3>'+tbl(['Aluno','Plano','Status','Adesão'],risco());go=()=>lineC('#ch7',['S1','S2','S3','S4','S5','S6'],AD,v=>Math.round(v)+'%',50)}
 b.innerHTML=h;setTimeout(go,150)}
document.addEventListener('click',e=>{const c=e.target.closest('[data-k]');if(c){det(c.dataset.k);show('adetail')}});$('#back').onclick=()=>show('admin');
renderAdmin=function(){
 $('#clock').textContent='📅 '+new Date().toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'});
 $('#akpi').innerHTML=[['alunos','Alunos ativos','7','▲ +2 este mês'],['aval','Avaliações agendadas',AV.length,'3 confirmadas'],['receita','Receita mensal','R$ 1.480','▲ +12%'],['ret','Retenção','94%','▲ +3%'],['ades','Adesão média','68%','aos treinos']].map(k=>`<div class="card kc" data-k="${k[0]}"><small>${k[1]}</small><div class="big">${k[2]}</div><span class="up">${k[3]}</span><div class="go">Ver detalhes →</div></div>`).join('');
 $('#asecs').innerHTML=sec('💰 Receita mensal','R$ 1.480','▲ +12% vs novembro','ch1',mini([['Ticket médio',brl(211)],['Crescimento 6 meses','+80%'],['Projeção janeiro',brl(1620)],['Acumulado',brl(6890)]]))
  +sec('👥 Novos alunos por mês','9','▲ melhor mês do semestre','ch2',mini([['Total no semestre',34],['Média mensal','5,7'],['Conversão de avaliações','62%']]))
  +sec('♻️ Retenção de alunos','94%','▲ +6 pontos em 6 meses','ch4',mini([['Cancelamentos (Dez)',1],['Tempo médio de casa','7,4 meses'],['Meta','95%']]))
  +`<div class="sec"><div class="sh"><h3>🔥 Adesão aos treinos</h3><div class="big">68%<span class="up">média dos alunos</span></div></div>${hbars()}</div>`
  +`<div class="sec"><div class="sh"><h3>🎯 Distribuição de planos</h3><div class="big">8<span class="up">alunos • ${brl(1480)}/mês</span></div></div><div class="split"><canvas id="ch3"></canvas><div>${plTable()}</div></div></div>`;
 setTimeout(()=>{lineC('#ch1',M,R,brl);barC('#ch2',M,NA);lineC('#ch4',M,RT,v=>Math.round(v)+'%',80);donut('#ch3',PL.map(p=>p[1]),PL.map(p=>p[3]),'8','alunos')},250);
 const lst=q=>{$('#alunos').innerHTML=AL.filter(a=>(a[0]+a[1]).toLowerCase().includes(q)).map(a=>`<div class="s"><div class="top"><div class="av">${a[0][0]}</div><div><b>${a[0]}</b><small>${a[1]} • ${a[2]}</small></div><span style="margin-left:auto">${tag(a[3])}</span></div><div class="pb"><i style="width:${a[4]}%"></i></div><small>Adesão ${a[4]}% • Peso ${a[5]}</small></div>`).join('')};
 lst('');$('#busca').oninput=e=>lst(e.target.value.toLowerCase());avTable();
 $('#planos').innerHTML=[['Consultoria Online','R$ 149/mês','Treino + suporte WhatsApp','3 alunos'],['Montagem de Dieta','R$ 89','Plano alimentar personalizado','2 alunos'],['🏆 Consultoria Plus','R$ 219/mês','Treino + dieta + avaliações • Campeão de vendas','3 alunos']].map(p=>`<div class="card"><b>${p[0]}</b><div class="big" style="font-size:30px;font-weight:900;color:var(--r2)">${p[1]}</div><p>${p[2]}</p><span class="tag">${p[3]}</span></div>`).join('')};
enter();
/* avaliacoes.js — importar avaliação física (PDF ou foto) no painel do treinador.
   Tudo roda no navegador: o arquivo NÃO é enviado para nenhum servidor.
   Fluxo: arquivo -> OCR (Tesseract.js) -> leitura dos campos -> tela de conferência -> salvar -> texto no painel.
   Carregue DEPOIS do app.js. */
(function () {
'use strict';

/* =====================================================================
   1) LEITURA DO TEXTO  (sem DOM — pode ser testado no Node)
   ===================================================================== */
const norm = s => String(s == null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const toNum = v => { if (v == null || v === '') return null; const n = parseFloat(String(v).replace(/\s/g, '').replace(',', '.')); return Number.isFinite(n) ? n : null; };
const arred = (n, d) => { const k = Math.pow(10, d); return Math.round(n * k) / k; };
const faixa = (n, a, b) => (n != null && n >= a && n <= b) ? n : null;
const fm = n => n == null ? '—' : Number(n).toLocaleString('pt-BR', { maximumFractionDigits: 2 });
const N = '(\\d{1,3}(?:[.,]\\d{1,2})?)';

// [chave, rótulo, trecho de regex do rótulo (texto sem acento, minúsculo)]
const MEDIDAS = [
  ['torax', 'Tórax', 't.rax'],
  ['cintura', 'Cintura', 'cintura'],
  ['abdomen', 'Abdômen', 'abd.men'],
  ['quadril', 'Quadril', 'quadril'],
  ['bracoDirRel', 'Braço direito relaxado', 'bra.{1,2}o[ \\t]+d\\w*[ \\t]+relax\\w*'],
  ['bracoDirCon', 'Braço direito contraído', 'bra.{1,2}o[ \\t]+d\\w*[ \\t]+contr\\w*'],
  ['bracoEsqRel', 'Braço esquerdo relaxado', 'bra.{1,2}o[ \\t]+e\\w*[ \\t]+relax\\w*'],
  ['bracoEsqCon', 'Braço esquerdo contraído', 'bra.{1,2}o[ \\t]+e\\w*[ \\t]+contr\\w*'],
  ['coxaDir', 'Coxa direita', 'coxa[ \\t]+d\\w*'],
  ['coxaEsq', 'Coxa esquerda', 'coxa[ \\t]+e\\w*'],
  ['panturrilhaDir', 'Panturrilha direita', 'pantur\\w*[ \\t]+d\\w*'],
  ['panturrilhaEsq', 'Panturrilha esquerda', 'pantur\\w*[ \\t]+e\\w*']
];

function primeiro(fontes, regexes) {
  for (const f of fontes) {
    if (!f) continue;
    for (const re of regexes) { const m = f.match(re); if (m) return m[1]; }
  }
  return null;
}

function limpaNome(s) {
  return s.replace(/[,;]?\s*\d{1,3}\s*anos.*$/i, '').replace(/[^\p{L}' .-]/gu, ' ').replace(/\s+/g, ' ').trim()
    .replace(/^(?:\S\s+)+/, '').replace(/(?:\s+\S)+$/, '');       // tira "letras soltas" (lixo do OCR) no começo e no fim
}
const nomeOk = n => n.split(' ').filter(w => w.replace(/[^\p{L}]/gu, '').length >= 3).length >= 2;
function acharNome(text) {
  const linhas = text.split('\n').map(l => l.trim());
  for (const l of linhas) {                                   // modelo "ficha": Nome: Fulana, 20 anos (pode ter lixo antes)
    const m = l.match(/\bnome\s*[:;\-]\s*(.+)$/i);
    if (m) { const n = limpaNome(m[1]); if (nomeOk(n)) return n; }
  }
  const i = linhas.findIndex(l => /avalia.{0,3}o\s*f.{0,2}sica/i.test(l));   // modelo "infográfico": logo abaixo do título
  if (i >= 0) {
    for (let k = i + 1; k < Math.min(linhas.length, i + 6); k++) {
      const l = linhas[k];
      if (!l) continue;
      if (/\d|:/.test(l)) break;
      const n = limpaNome(l);
      if (nomeOk(n)) return n;
    }
  }
  const k = linhas.findIndex(l => /\bsexo\s*[:;]/i.test(l));            // fallback: nome logo acima da linha "Sexo: ..."
  for (let j = k - 1; k > 0 && j >= Math.max(0, k - 4); j--) {
    if (!linhas[j] || /\d|:/.test(linhas[j])) continue;
    const n = limpaNome(linhas[j]);
    if (nomeOk(n)) return n;
  }
  return '';
}

/* --- colunas "Informações importantes" e "Observações" (usa a posição das palavras) --- */
const lixo = t => !/[\p{L}\d]/u.test(t) || (t.length <= 2 && /[^\p{L}\d]/u.test(t)) || /^[vVzZ]$/.test(t);

function agruparLinhas(words) {
  const ws = words.filter(w => w.text && w.text.trim());
  if (!ws.length) return { L: [], mh: 20 };
  const alt = ws.map(w => w.bbox.y1 - w.bbox.y0).sort((a, b) => a - b);
  const mh = alt[alt.length >> 1] || 20;
  ws.sort((a, b) => (a.bbox.y0 + a.bbox.y1) - (b.bbox.y0 + b.bbox.y1));
  const L = [];
  for (const w of ws) {
    const cy = (w.bbox.y0 + w.bbox.y1) / 2, u = L[L.length - 1];
    if (u && Math.abs(cy - u.cy) < mh * 0.6) { u.w.push(w); u.cy = (u.cy * (u.w.length - 1) + cy) / u.w.length; u.y1 = Math.max(u.y1, w.bbox.y1); }
    else L.push({ cy, w: [w], y0: w.bbox.y0, y1: w.bbox.y1 });
  }
  L.forEach(l => { l.w.sort((a, b) => a.bbox.x0 - b.bbox.x0); l.toks = l.w.map(w => w.text); });
  return { L, mh };
}
function blocoTexto(words) {
  const { L, mh } = agruparLinhas(words);
  const bruto = [];
  let ant = null;
  for (const l of L) {
    if (ant && l.y0 - ant.y1 > mh * 2.2) break;                 // salto grande = acabou o cartão (rodapé)
    ant = l;
    const t = l.toks.slice();
    while (t.length && lixo(t[0])) t.shift();                   // tira o "ícone" lido como letra
    const s = t.join(' ').trim();
    if (/\p{L}{3}/u.test(s)) bruto.push(s);
  }
  const par = [];
  for (const s of bruto) { if (par.length && /^\p{Ll}/u.test(s)) par[par.length - 1] += ' ' + s; else par.push(s); }
  let marcar = false;
  return par.map(s => { const r = marcar ? '• ' + s : s; if (/recomenda/i.test(s)) marcar = true; return r; }).join('\n');
}
function colunas(ocr) {
  const W = (ocr.words || []).filter(w => w.conf == null || w.conf >= 35);
  const out = { obs: '', info: '' };
  if (!W.length) return out;
  const largura = ocr.width || Math.max(...W.map(w => w.bbox.x1));
  const achar = re => W.find(w => re.test(norm(w.text)));
  const hObs = achar(/^observa/), hInf = achar(/^informa/);
  if (!hObs) return out;
  const corte = hObs.bbox.x0 - 0.07 * largura;
  out.obs = blocoTexto(W.filter(w => w.bbox.y0 > hObs.bbox.y1 - 2 && w.bbox.x0 >= corte));
  if (hInf) {
    out.info = blocoTexto(W.filter(w => w.bbox.y0 > hInf.bbox.y1 - 2 && (w.bbox.x0 + w.bbox.x1) / 2 < corte && (w.bbox.x0 + w.bbox.x1) / 2 > hInf.bbox.x0 - 0.1 * largura));
  }
  return out;
}

/* dobras cutâneas (mm) a partir de texto normalizado (sem acento, minúsculo) */
function lerDobras(t) {
  const un = '\\s*m[mnr]{1,2}';
  const dob = re => faixa(toNum(primeiro([t], [new RegExp(re + '[ \\t]*[:;|]?\\s*' + N + un)])), 2, 80);
  return {
    triceps: dob('tr.ceps'), suprailiaca: dob('supra\\W{0,2}\\s*il\\w*'), coxa: dob('\\bcoxa'),
    soma: faixa(toNum(primeiro([t], [new RegExp('\\bdas\\s+dobras[ \\t]*[:;|]?\\s*' + N + un)])), 3, 300)
  };
}
/* retângulo da tabela de dobras, achado a partir do título "Dobras Cutâneas" (para reler só essa região) */
function regiaoDobras(ocr) {
  const W = (ocr.words || []).filter(w => /^dobras/.test(norm(w.text)));
  if (!W.length || !ocr.width || !ocr.height) return null;
  const h = W.reduce((m, w) => w.bbox.y0 < m.bbox.y0 ? w : m);
  const left = Math.max(0, Math.round(h.bbox.x0 - 0.03 * ocr.width)), top = Math.max(0, Math.round(h.bbox.y0 - 0.005 * ocr.height));
  return { left, top, width: Math.min(Math.round(0.46 * ocr.width), ocr.width - left), height: Math.min(Math.round(0.2 * ocr.height), ocr.height - top) };
}

/* --- leitura principal: recebe {text, words, width} de UMA página --- */
function lerAvaliacao(ocr) {
  const text = ocr.text || '';
  const t = norm(text);
  const col = colunas(ocr);
  const obsT = norm(col.obs), infT = norm(col.info);
  const a = {
    nome: acharNome(text), idade: null, sexo: '', altura: null, peso: null,
    imc: null, gordura: null, massaGorda: null, massaLivre: null,
    dobras: { triceps: null, suprailiaca: null, coxa: null, soma: null, protocolo: '' },
    medidas: {}, obs: col.obs, info: col.info, avisos: [], texto: text
  };

  // dados básicos
  a.idade = faixa(toNum(primeiro([t], [/idade\s*[:;]?\s*(\d{1,3})/, /(\d{1,3})\s*anos/])), 1, 120);
  const sx = primeiro([t], [/sexo\s*[:;]?\s*(feminino|masculino)/]);
  a.sexo = sx ? (sx === 'feminino' ? 'Feminino' : 'Masculino') : '';
  const alt = t.match(/altura\s*[:;]?\s*(\d{1,3}(?:[.,]\d{1,2})?)\s*(cm|m)?\b/);
  if (alt) { let h = toNum(alt[1]); if (h != null && (h > 3 || alt[2] === 'cm')) h = h / 100; a.altura = faixa(h != null ? arred(h, 2) : null, 0.5, 2.6); }
  let virgulas = 0;
  const dec = (v, max) => { if (v != null && v > max && v < 1000 && v / 10 <= max) { virgulas++; return v / 10; } return v; };   // OCR às vezes perde a vírgula
  a.peso = faixa(dec(toNum(primeiro([t], [new RegExp('\\bpeso\\s*[:;]?\\s*(\\d{2,3}(?:[.,]\\d{1,2})?)\\s*kg')])), 400), 20, 400);

  // circunferências (cm). Aceita "cm" lido como "em", "cn" etc. (a unidade nem é exigida)
  for (const [k, , rot] of MEDIDAS) {
    const v = faixa(dec(toNum(primeiro([t], [new RegExp(rot + '[ \\t]*[:;.\\-]?[ \\t]*' + N)])), 250), 10, 250);
    if (v != null) a.medidas[k] = v;
  }

  // dobras cutâneas (mm)
  Object.assign(a.dobras, lerDobras(t));
  const prot = primeiro([norm(col.info) ? col.info : '', text], [/protocolo\s+utilizado\s*[:;]?\s*([^\n]+)/i]);
  const jp = text.match(/jackson\s*(?:&|e)?\s*pollock(?:\s*\(\s*\d\s*dobras\s*\))?/i);
  a.dobras.protocolo = prot ? prot.replace(/(\(\s*\d\s*dobras\s*\)).*$/i, '$1').trim() : (jp ? jp[0].replace(/\s+/g, ' ').trim() : '');

  // composição corporal
  a.gordura = faixa(toNum(primeiro([obsT, t], [
    /gordura\s+estimad\w*[^\d\n]{0,40}?(\d{1,2}[.,]\d{1,2})\s*%/,       // caixa grande
    /gordura\s+estimad\w*\s+de\s+(\d{1,2}[.,]\d{1,2})\s*%/,              // frase das observações
    /\(\s*(\d{1,2}[.,]\d{1,2})\s*%\s*do\s*peso/                          // "(32,5% do peso)" = massa gorda
  ])), 3, 70);
  a.imc = faixa(toNum(primeiro([obsT, t], [/\bimc\s+de\s+(\d{2}[.,]\d{1,2})/, /\bimc[^\d\n]{0,25}(\d{2}[.,]\d{1,2})/])), 10, 70);
  const mm = t.match(/massa\s+gorda[^\n]*\n+[^\n]*?\b(\d{1,3}[.,]\d)\s*kg[^\d\n]*?(\d{1,3}[.,]\d)\s*kg/);
  if (mm) { a.massaGorda = toNum(mm[1]); a.massaLivre = toNum(mm[2]); }
  else {
    const xs = [...t.matchAll(/[≈=~]\s*(\d{1,3}[.,]\d)\s*kg/g)].map(m => toNum(m[1]));
    if (xs.length >= 2) { a.massaGorda = xs[0]; a.massaLivre = xs[1]; }
  }

  // conferências e preenchimentos calculados
  const d = a.dobras;
  const tres = [d.triceps, d.suprailiaca, d.coxa], faltam = tres.filter(x => x == null).length;
  if (d.soma != null && faltam === 1) {                      // 3 dos 4 números lidos -> calcula o que faltou
    const f = faixa(d.soma - tres.filter(x => x != null).reduce((x, y) => x + y, 0), 2, 80);
    if (f != null) {
      const nome = d.triceps == null ? 'triceps' : d.suprailiaca == null ? 'suprailiaca' : 'coxa';
      d[nome] = f; a.avisos.push('A dobra ' + (nome === 'triceps' ? 'do tríceps' : nome === 'suprailiaca' ? 'supra-ilíaca' : 'da coxa') + ' (' + f + ' mm) foi calculada a partir da soma. Confira.');
    }
  }
  if (d.soma == null && d.triceps != null && d.suprailiaca != null && d.coxa != null) { d.soma = d.triceps + d.suprailiaca + d.coxa; a.avisos.push('Soma das dobras calculada (' + d.triceps + ' + ' + d.suprailiaca + ' + ' + d.coxa + ').'); }
  if (d.soma != null && d.triceps != null && d.suprailiaca != null && d.coxa != null && Math.abs(d.triceps + d.suprailiaca + d.coxa - d.soma) > 1)
    a.avisos.push('A soma das dobras lida (' + d.soma + ' mm) não bate com tríceps + supra-ilíaca + coxa (' + (d.triceps + d.suprailiaca + d.coxa) + ' mm). Confira os valores.');
  const imcCalc = (a.peso && a.altura) ? arred(a.peso / (a.altura * a.altura), 2) : null;
  if (a.imc == null && imcCalc != null) { a.imc = imcCalc; a.avisos.push('IMC calculado a partir de peso e altura.'); }
  else if (a.imc != null && imcCalc != null && Math.abs(a.imc - imcCalc) > 0.3)
    a.avisos.push('O IMC lido (' + fm(a.imc) + ') difere do calculado por peso e altura (' + fm(imcCalc) + '). Confira peso, altura e IMC.');
  if (a.gordura != null && a.peso != null && a.massaGorda == null) {
    a.massaGorda = arred(a.peso * a.gordura / 100, 1); a.massaLivre = arred(a.peso - a.massaGorda, 1);
    a.avisos.push('Massa gorda e massa livre calculadas a partir do peso e do % de gordura.');
  } else if (a.massaGorda != null && a.massaLivre != null && a.peso != null && Math.abs(a.massaGorda + a.massaLivre - a.peso) > 0.6)
    a.avisos.push('Massa gorda + massa livre (' + fm(arred(a.massaGorda + a.massaLivre, 1)) + ' kg) não bate com o peso (' + fm(a.peso) + ' kg). Confira.');

  if (virgulas) a.avisos.push('Alguns números foram lidos sem a vírgula e ajustados (ex.: 598 → 59,8). Confira peso e medidas.');
  const achou = a.nome || a.peso || a.altura || a.gordura != null || Object.keys(a.medidas).length || d.triceps != null;
  if (!achou) a.avisos.push('Não reconheci dados de avaliação neste arquivo. Tente um PDF/foto mais nítido ou preencha manualmente.');
  return a;
}

/* junta dois resultados (ex.: ficha de medidas + infográfico do mesmo aluno): o novo preenche/atualiza o antigo */
function juntar(a, b) {
  const pick = (x, y) => (y !== null && y !== undefined && y !== '') ? y : x;
  const r = Object.assign({}, a);
  ['nome', 'idade', 'sexo', 'altura', 'peso', 'imc', 'gordura', 'massaGorda', 'massaLivre', 'obs', 'info'].forEach(k => { r[k] = pick(a[k], b[k]); });
  r.dobras = {}; ['triceps', 'suprailiaca', 'coxa', 'soma', 'protocolo'].forEach(k => { r.dobras[k] = pick((a.dobras || {})[k], (b.dobras || {})[k]); });
  r.medidas = Object.assign({}, a.medidas || {}, b.medidas || {});
  r.avisos = (b.avisos || []).slice();
  r.texto = [a.texto, b.texto].filter(Boolean).join('\n\n----- próximo arquivo -----\n\n');
  r.arquivos = (a.arquivos || []).concat(b.arquivos || []);
  return r;
}

/* texto corrido que "reescreve" a avaliação */
function resumo(a) {
  const p = [], d = a.dobras || {}, m = a.medidas || {};
  let s = a.nome || 'Aluno(a)';
  if (a.idade) s += ', ' + a.idade + ' anos';
  if (a.sexo) s += ' (' + a.sexo.toLowerCase() + ')';
  const corpo = [];
  if (a.altura != null) corpo.push(fm(a.altura) + ' m de altura');
  if (a.peso != null) corpo.push(fm(a.peso) + ' kg');
  if (corpo.length) s += ', ' + corpo.join(' e ');
  if (a.imc != null) s += ' (IMC ' + fm(a.imc) + ')';
  p.push(s + '.');
  if (a.gordura != null) {
    let g = 'Percentual de gordura estimado de ' + fm(a.gordura) + '%';
    const x = [];
    if (a.massaGorda != null) x.push('≈ ' + fm(a.massaGorda) + ' kg de massa gorda');
    if (a.massaLivre != null) x.push('≈ ' + fm(a.massaLivre) + ' kg de massa livre de gordura');
    if (x.length) g += ' (' + x.join(' e ') + ')';
    if (d.protocolo) g += ', pelo protocolo ' + d.protocolo;
    p.push(g + '.');
  }
  const dd = [['tríceps', d.triceps], ['supra-ilíaca', d.suprailiaca], ['coxa', d.coxa]].filter(x => x[1] != null).map(x => x[0] + ' ' + fm(x[1]) + ' mm');
  if (dd.length) p.push('Dobras cutâneas: ' + dd.join(', ') + (d.soma != null ? ' (soma ' + fm(d.soma) + ' mm)' : '') + '.');
  const cc = [['tórax', m.torax], ['cintura', m.cintura], ['abdômen', m.abdomen], ['quadril', m.quadril]].filter(x => x[1] != null).map(x => x[0] + ' ' + fm(x[1]) + ' cm');
  if (cc.length) p.push('Circunferências: ' + cc.join(', ') + '.');
  return p.join(' ');
}

/* nota de qualidade da leitura: decide se vale tentar de novo com outra imagem */
function qualidade(r) {
  const med = Object.keys(r.medidas).length, d = r.dobras;
  const nd = [d.triceps, d.suprailiaca, d.coxa].filter(x => x != null).length;
  const score = (r.nome ? 2 : 0) + (r.peso ? 2 : 0) + (r.altura ? 1 : 0) + (r.idade ? 1 : 0) + (r.sexo ? 1 : 0) + med + nd * 2 + (r.gordura != null ? 2 : 0) + (r.obs ? 2 : 0) - r.avisos.filter(x => /sem a vírgula/.test(x)).length;
  const ok = !!(r.nome && r.peso && r.altura && (med >= 10 || (nd === 3 && r.gordura != null)));
  return { ok, score };
}
/* cinza + contraste (+ nitidez): ajuda o OCR em imagens de baixa resolução. Funciona em qualquer <canvas> */
function preparar(c, nitidez) {
  const x = c.getContext('2d'), W = c.width, H = c.height, im = x.getImageData(0, 0, W, H), d = im.data, h = new Uint32Array(256);
  for (let i = 0; i < d.length; i += 4) { const g = (d[i] * 299 + d[i + 1] * 587 + d[i + 2] * 114) / 1000 | 0; d[i] = g; h[g]++; }
  const tot = W * H; let lo = 0, hi = 255, acc = 0;
  for (let i = 0; i < 256; i++) { acc += h[i]; if (acc > tot * 0.01) { lo = i; break; } }
  acc = 0; for (let i = 255; i >= 0; i--) { acc += h[i]; if (acc > tot * 0.01) { hi = i; break; } }
  const k = 255 / Math.max(1, hi - lo);
  for (let i = 0; i < d.length; i += 4) { const g = Math.max(0, Math.min(255, (d[i] - lo) * k)); d[i] = d[i + 1] = d[i + 2] = g; d[i + 3] = 255; }
  if (nitidez) {
    const src = new Uint8ClampedArray(d);
    for (let y = 1; y < H - 1; y++) for (let xx = 1; xx < W - 1; xx++) {
      const i = (y * W + xx) * 4, v = 5 * src[i] - src[i - 4] - src[i + 4] - src[i - W * 4] - src[i + W * 4];
      d[i] = d[i + 1] = d[i + 2] = Math.max(0, Math.min(255, v));
    }
  }
  x.putImageData(im, 0, 0);
}

/* lê UMA página: tenta algumas qualidades de imagem até a leitura vir completa.
   renderizar(alturaPx) -> canvas ;  ocrFn(canvas, retângulo?) -> {text, words} ;  onTent(i, total) opcional */
const TENTATIVAS = [[2400, false, false], [3300, true, false], [1700, true, true]];   // [altura px, cinza+contraste, nitidez]
async function lerPagina(renderizar, ocrFn, onTent) {
  const tent = [];
  for (let i = 0; i < TENTATIVAS.length; i++) {
    const [alt, prep, nit] = TENTATIVAS[i];
    if (onTent) onTent(i, TENTATIVAS.length);
    const c = await renderizar(alt);
    if (prep) preparar(c, nit);
    let ocr = await ocrFn(c); ocr.width = c.width; ocr.height = c.height;
    let r = lerAvaliacao(ocr);
    const d = r.dobras;
    if ([d.triceps, d.suprailiaca, d.coxa, d.soma].some(x => x == null)) {            // tabela de dobras incompleta -> relê só a tabela
      const reg = regiaoDobras(ocr);
      if (reg) { const t2 = await ocrFn(c, reg); ocr = Object.assign({}, ocr, { text: t2.text + '\n' + ocr.text }); r = lerAvaliacao(ocr); }
    }
    const q = qualidade(r); tent.push({ ocr, q });
    if (q.ok) break;
  }
  tent.sort((a, b) => b.q.score - a.q.score);
  const best = Object.assign({}, tent[0].ocr);
  if (!tent[0].q.ok && tent.length > 1) best.text += '\n' + tent.slice(1).map(t => t.ocr.text).join('\n');   // junta o que as outras tentativas leram
  return best;
}

const API = { lerAvaliacao, lerPagina, lerDobras, regiaoDobras, juntar, resumo, qualidade, preparar, MEDIDAS, norm, toNum, fm };
if (typeof module !== 'undefined' && module.exports) { module.exports = API; }
if (typeof document === 'undefined') return;

/* =====================================================================
   2) LEITURA DO ARQUIVO NO NAVEGADOR (PDF -> imagem -> OCR)
   ===================================================================== */
const LIBS = {
  pdf:    { url: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js', sri: 'sha384-/1qUCSGwTur9vjf/z9lmu/eCUYbpOTgSjmpbMQZ1/CtX2v/WcAIKqRv+U1DUCG6e' },
  worker: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js',
  tess:   { url: 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js', sri: 'sha384-GJqSu7vueQ9qN0E9yLPb3Wtpd7OrgK8KmYzC8T1IysG1bcvxvIO4qtYR/D3A991F' }
};
function carregar(lib) {                       // só baixa quando o treinador importa o primeiro arquivo
  if (lib.p) return lib.p;
  lib.p = new Promise((ok, err) => {
    const s = document.createElement('script');
    s.src = lib.url; s.integrity = lib.sri; s.crossOrigin = 'anonymous';
    s.onload = ok; s.onerror = () => { lib.p = null; err(new Error('Não foi possível carregar o leitor de arquivos. Verifique a internet e tente de novo.')); };
    document.head.appendChild(s);
  });
  return lib.p;
}
// devolve [{render(alturaPx) -> canvas}] — uma entrada por página
async function fontes(file) {
  if (file.type === 'application/pdf' || /\.pdf$/i.test(file.name)) {
    await carregar(LIBS.pdf);
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = LIBS.worker;
    const doc = await window.pdfjsLib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
    const out = [];
    for (let i = 1; i <= Math.min(doc.numPages, 3); i++) {
      const pg = await doc.getPage(i), v0 = pg.getViewport({ scale: 1 });
      out.push({ render: async alt => {
        const vp = pg.getViewport({ scale: alt / Math.max(v0.width, v0.height) });
        const c = document.createElement('canvas'); c.width = Math.round(vp.width); c.height = Math.round(vp.height);
        await pg.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
        return c;
      } });
    }
    return out;
  }
  if (/^image\//.test(file.type)) {
    const bmp = await createImageBitmap(file);
    return [{ render: async alt => {
      const k = alt / Math.max(bmp.width, bmp.height);
      const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
      c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
      return c;
    } }];
  }
  throw new Error('Formato não suportado. Envie um PDF ou uma foto (JPG/PNG).');
}
// devolve [{text, words, width, height}] — uma entrada por página
API.lerArquivo = async function (file, onProg) {
  onProg('Abrindo o arquivo…', 0.05);
  const pgs = await fontes(file);
  onProg('Carregando o leitor de texto (na primeira vez demora um pouco)…', 0.15);
  await carregar(LIBS.tess);
  const worker = await window.Tesseract.createWorker('por', 1);
  const ocrFn = async (canvas, rect) => {
    await worker.setParameters({ tessedit_pageseg_mode: rect ? '6' : '3' });
    const { data } = await worker.recognize(canvas, rect ? { rectangle: rect } : {});
    return { text: data.text, words: (data.words || []).map(w => ({ text: w.text, conf: w.confidence, bbox: w.bbox })) };
  };
  try {
    const res = [];
    for (let p = 0; p < pgs.length; p++) {
      res.push(await lerPagina(pgs[p].render, ocrFn, (i, n) => onProg('Lendo a página ' + (p + 1) + ' de ' + pgs.length + (i ? ' (tentando uma leitura mais precisa…)' : '…'), 0.2 + 0.78 * ((p + i / n) / pgs.length))));
    }
    return res;
  } finally { await worker.terminate(); }
};
window.IronAval = API;   // permite chamar/ajustar a leitura pelo console
const AV_KEY = 'iron_avaliacoes';
const avLer = () => { try { return JSON.parse(localStorage.getItem(AV_KEY) || '[]'); } catch (e) { return []; } };
const avGravar = l => { try { localStorage.setItem(AV_KEY, JSON.stringify(l)); return true; } catch (e) { return false; } };
const ehAdmin = () => typeof CURRENT !== 'undefined' && CURRENT && CURRENT.role === 'admin';
const dataBR = iso => /^\d{4}-\d{2}-\d{2}$/.test(iso || '') ? iso.split('-').reverse().join('/') : '—';
const hojeISO = () => new Date().toLocaleDateString('sv-SE');
const idNovo = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const getP = (o, p) => p.split('.').reduce((x, k) => x == null ? x : x[k], o);
const setP = (o, p, v) => { const ks = p.split('.'); const u = ks.pop(); let x = o; ks.forEach(k => { x = x[k] = x[k] || {}; }); x[u] = v; };

function listarAv() {
  const box = $('#avList'); if (!box || !ehAdmin()) return;
  const q = norm(($('#avBusca') || {}).value || '');
  const l = avLer().filter(a => norm(a.nome).includes(q)).sort((a, b) => (b.data || '').localeCompare(a.data || '') || (b.criado || 0) - (a.criado || 0));
  box.innerHTML = l.length ? l.map(a => {
    const bits = [a.peso != null ? fm(a.peso) + ' kg' : null, a.gordura != null ? fm(a.gordura) + '% de gordura' : null, a.imc != null ? 'IMC ' + fm(a.imc) : null].filter(Boolean).join(' • ');
    return '<div class="s avc" data-av="' + esc(a.id) + '"><div class="top"><div class="av">' + esc((a.nome || '?')[0].toUpperCase()) + '</div><div><b>' + esc(a.nome) + '</b><small>Avaliação de ' + dataBR(a.data) + '</small></div></div><small style="margin-top:10px">' + esc(bits || 'Sem números') + '</small></div>';
  }).join('') : '<p class="hint">Nenhuma avaliação importada ainda. Clique em “Importar PDF” para começar.</p>';
}

function status(msg, p, erro) {
  const box = $('#impStatus'); if (!box) return;
  box.hidden = false; $('#impMsg').textContent = msg; $('#impMsg').style.color = erro ? '#ff6a60' : '';
  $('#impBar').style.width = Math.round((p || 0) * 100) + '%';
}

let ocupado = false;
async function importar(file) {
  if (!ehAdmin() || ocupado) return;
  if (file.size > 15 * 1024 * 1024) return status('Arquivo muito grande (limite de 15 MB).', 0, true);
  ocupado = true; $('#impBtn').disabled = $('#impTop').disabled = true;
  try {
    const pags = await API.lerArquivo(file, status);
    let dados = null;
    pags.forEach(p => { const r = lerAvaliacao(p); dados = dados ? juntar(dados, r) : r; });
    dados.arquivos = [file.name];
    dados.data = hojeISO();
    const ex = avLer().find(x => norm(x.nome) === norm(dados.nome) && dados.nome && x.data === dados.data);
    let draft = dados, junto = false;
    if (ex) { draft = juntar(ex, dados); draft.id = ex.id; draft.criado = ex.criado; draft.data = ex.data; draft.avisos = dados.avisos; junto = true; }
    status('Leitura concluída. Confira os dados abaixo.', 1);
    formulario(draft, junto ? 'Já existe uma avaliação de ' + esc(draft.nome) + ' de hoje. Os dados deste arquivo foram juntados a ela.' : '');
  } catch (e) {
    status(e && e.message ? e.message : 'Não foi possível ler o arquivo.', 0, true);
  } finally { ocupado = false; $('#impBtn').disabled = $('#impTop').disabled = false; }
}
const GRUPOS = [
  ['Dados do aluno', [['nome', 'Nome', 'wide'], ['data', 'Data da avaliação', 'date'], ['idade', 'Idade'], ['sexo', 'Sexo', 'sexo'], ['altura', 'Altura (m)'], ['peso', 'Peso (kg)']]],
  ['Composição corporal', [['gordura', '% de gordura'], ['imc', 'IMC'], ['massaGorda', 'Massa gorda (kg)'], ['massaLivre', 'Massa livre de gordura (kg)']]],
  ['Dobras cutâneas', [['dobras.triceps', 'Tríceps (mm)'], ['dobras.suprailiaca', 'Supra-ilíaca (mm)'], ['dobras.coxa', 'Coxa (mm)'], ['dobras.soma', 'Soma das dobras (mm)'], ['dobras.protocolo', 'Protocolo', 'wide txt']]],
  ['Circunferências', MEDIDAS.map(m => ['medidas.' + m[0], m[1] + ' (cm)'])]
];
const TEXTOS = ['nome', 'data', 'sexo', 'dobras.protocolo'];
function campoHTML(av, [p, rot, tipo]) {
  tipo = tipo || '';
  let v = getP(av, p); v = v == null ? '' : String(v).replace('.', ',');
  if (p === 'data') v = av.data || hojeISO();
  const falta = ['nome', 'altura', 'peso'].includes(p) && !v ? ' miss' : '';
  const ctl = tipo.includes('sexo')
    ? '<select data-f="sexo">' + ['', 'Feminino', 'Masculino'].map(o => '<option' + (o === av.sexo ? ' selected' : '') + '>' + o + '</option>').join('') + '</select>'
    : '<input data-f="' + p + '" value="' + esc(v) + '"' + (tipo.includes('date') ? ' type="date"' : ' inputmode="' + (tipo.includes('txt') || p === 'nome' ? 'text' : 'decimal') + '"') + ' autocomplete="off">';
  return '<label class="fld' + (tipo.includes('wide') ? ' wide' : '') + falta + '"><span>' + rot + '</span>' + ctl + '</label>';
}
function formulario(av, aviso) {
  const avisos = (av.avisos || []).slice(); if (aviso) avisos.unshift(aviso);
  $('#adbody').innerHTML =
    '<h2>📋 Conferir <em>avaliação</em></h2>' +
    '<p class="hint">O site leu o arquivo e preencheu os campos abaixo. <b>Confira com o PDF original</b> — a leitura automática pode errar números. Campos em branco não estavam neste arquivo.</p>' +
    (avisos.length ? '<div class="avisos"><b>Atenção</b><ul class="avl">' + avisos.map(x => '<li>' + (x === aviso ? x : esc(x)) + '</li>').join('') + '</ul></div>' : '') +
    '<form id="avForm" autocomplete="off">' +
    GRUPOS.map(g => '<h3>' + g[0] + '</h3><div class="fgrid">' + g[1].map(c => campoHTML(av, c)).join('') + '</div>').join('') +
    '<h3>Observações</h3><textarea data-f="obs" rows="6" placeholder="Observações e recomendações">' + esc(av.obs || '') + '</textarea>' +
    '<h3>Informações do avaliador</h3><textarea data-f="info" rows="3">' + esc(av.info || '') + '</textarea>' +
    '<details class="raw"><summary>Ver texto lido do arquivo</summary><textarea readonly rows="10">' + esc(av.texto || '') + '</textarea></details>' +
    '<div class="imp-btns"><button class="btn" type="submit">Salvar avaliação</button><button class="btn ghost" type="button" id="avCancel">Cancelar</button></div>' +
    '<small id="avErr" style="color:#ff6a60"></small></form>';
  show('adetail');
  $('#avCancel').onclick = () => show('admin');
  $('#avForm').onsubmit = e => {
    e.preventDefault();
    const n = Object.assign({}, av, { dobras: {}, medidas: {} });
    $$('#avForm [data-f]').forEach(el => {
      const p = el.dataset.f, bruto = el.value.trim();
      setP(n, p, (['obs', 'info'].includes(p) || TEXTOS.includes(p)) ? bruto : toNum(bruto));
    });
    delete n.avisos;
    if (!n.nome || n.nome.length < 2) return ($('#avErr').textContent = 'Informe o nome do aluno.');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(n.data || '')) return ($('#avErr').textContent = 'Informe a data da avaliação.');
    n.id = n.id || idNovo(); n.criado = n.criado || Date.now();
    const l = avLer(), i = l.findIndex(x => x.id === n.id);
    if (i >= 0) l[i] = n; else l.push(n);
    if (!avGravar(l)) return ($('#avErr').textContent = 'Não foi possível salvar neste navegador (armazenamento cheio ou bloqueado).');
    listarAv(); status('Avaliação de ' + n.nome + ' salva.', 1); show('admin');
    setTimeout(() => { const s = $('#avSec'); if (s) s.scrollIntoView({ behavior: 'smooth' }); }, 200);
  };
}
function blocoObs(s) {
  if (!s) return '<p class="hint">—</p>';
  const L = s.split('\n').filter(Boolean), out = []; let ul = [];
  const fecha = () => { if (ul.length) { out.push('<ul class="avl">' + ul.join('') + '</ul>'); ul = []; } };
  L.forEach(l => { if (l.startsWith('• ')) ul.push('<li>' + esc(l.slice(2)) + '</li>'); else { fecha(); out.push('<p>' + esc(l) + '</p>'); } });
  fecha(); return out.join('');
}
function detalhe(id) {
  const a = avLer().find(x => x.id === id); if (!a) return;
  const m = a.medidas || {}, d = a.dobras || {}, cm = v => v == null ? '—' : fm(v) + ' cm';
  const par = (r, dk, ek) => (m[dk] != null || m[ek] != null) ? '<tr><td>' + r + '</td><td>' + cm(m[dk]) + '</td><td>' + cm(m[ek]) + '</td></tr>' : '';
  const uni = (r, k) => m[k] != null ? '<tr><td>' + r + '</td><td colspan="2">' + cm(m[k]) + '</td></tr>' : '';
  const medRows = uni('Tórax', 'torax') + uni('Cintura', 'cintura') + uni('Abdômen', 'abdomen') + uni('Quadril', 'quadril') +
    par('Braço relaxado', 'bracoDirRel', 'bracoEsqRel') + par('Braço contraído', 'bracoDirCon', 'bracoEsqCon') + par('Coxa', 'coxaDir', 'coxaEsq') + par('Panturrilha', 'panturrilhaDir', 'panturrilhaEsq');
  const dobRows = [['Tríceps', d.triceps], ['Supra-ilíaca', d.suprailiaca], ['Coxa', d.coxa], ['Soma das dobras', d.soma]].filter(x => x[1] != null).map(x => '<tr><td>' + x[0] + '</td><td>' + fm(x[1]) + ' mm</td></tr>').join('');
  const kp = [['Peso', a.peso != null ? fm(a.peso) + ' kg' : null], ['Altura', a.altura != null ? fm(a.altura) + ' m' : null], ['IMC', a.imc != null ? fm(a.imc) : null], ['% de gordura', a.gordura != null ? fm(a.gordura) + '%' : null], ['Massa gorda', a.massaGorda != null ? '≈ ' + fm(a.massaGorda) + ' kg' : null], ['Massa livre de gordura', a.massaLivre != null ? '≈ ' + fm(a.massaLivre) + ' kg' : null]].filter(x => x[1]);
  $('#adbody').innerHTML =
    '<h2>📋 <em>' + esc(a.nome) + '</em></h2><p class="hint">Avaliação de ' + dataBR(a.data) + (a.arquivos && a.arquivos.length ? ' • arquivo: ' + esc(a.arquivos.join(', ')) : '') + '</p>' +
    '<div class="card resumo"><p>' + esc(resumo(a)) + '</p></div>' +
    (kp.length ? '<div class="mini">' + kp.map(x => '<div><small>' + x[0] + '</small><b>' + esc(x[1]) + '</b></div>').join('') + '</div>' : '') +
    (dobRows ? '<h3>Dobras cutâneas' + (d.protocolo ? ' — ' + esc(d.protocolo) : '') + '</h3><div style="overflow-x:auto"><table>' + dobRows + '</table></div>' : '') +
    (medRows ? '<h3>Circunferências</h3><div style="overflow-x:auto"><table><tr><th>Medida</th><th>Direito</th><th>Esquerdo</th></tr>' + medRows + '</table></div>' : '') +
    (a.obs ? '<h3>Observações</h3>' + blocoObs(a.obs) : '') +
    (a.info ? '<h3>Informações do avaliador</h3>' + blocoObs(a.info) : '') +
    '<div class="imp-btns"><button class="btn" data-avact="edit" data-id="' + esc(a.id) + '">Editar dados</button><button class="btn ghost" data-avact="del" data-id="' + esc(a.id) + '">Excluir</button></div>';
  show('adetail');
}
(function ligar() {
  const arq = $('#impFile'); if (!arq) return;
  $('#impBtn').onclick = $('#impTop').onclick = () => arq.click();
  arq.onchange = () => { const f = arq.files[0]; arq.value = ''; if (f) importar(f); };
  $('#avBusca').oninput = listarAv;
  document.addEventListener('click', e => {
    const c = e.target.closest('[data-av]'); if (c && ehAdmin()) return detalhe(c.dataset.av);
    const b = e.target.closest('[data-avact]'); if (!b || !ehAdmin()) return;
    const a = avLer().find(x => x.id === b.dataset.id); if (!a) return;
    if (b.dataset.avact === 'edit') formulario(Object.assign({}, a, { avisos: [] }));
    if (b.dataset.avact === 'del' && confirm('Excluir a avaliação de ' + a.nome + ' (' + dataBR(a.data) + ')? Isso não pode ser desfeito.')) {
      avGravar(avLer().filter(x => x.id !== a.id)); listarAv(); show('admin');
    }
  });
  if (typeof renderAdmin === 'function') { const _ra = renderAdmin; renderAdmin = function () { _ra(); listarAv(); }; }
})();

})();
