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
