'use strict';
const key='shenzhen-homebuy-2027:home-supper:local-demo:v1', $=id=>document.getElementById(id);
const find=id=>menu.find(d=>d[0]===id);
const date=new Intl.DateTimeFormat('zh-CN',{year:'numeric',month:'long',day:'numeric'});
const time=new Intl.DateTimeFormat('zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false});
const labels=['待接单','已接单','已上菜'];
const cats=['全部','肉菜','海鲜','小菜','汤','主食','甜品'];
const recommended=[4,1,18,26,31,38,46,50];
let orders=[];let canSave=true;
try{const data=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(data))orders=data.filter(o=>o&&typeof o.id==='string'&&Number.isFinite(o.at)&&Array.isArray(o.lines)&&labels[o.status]);}catch{canSave=false;}
let current='menu', category='全部', period='all', cart={}, timer;
function element(tag,text,css){const node=document.createElement(tag);if(text!==undefined)node.textContent=text;if(css)node.className=css;return node}
function btn(label,action,css){const b=element('button',label,css);b.type='button';b.onclick=action;return b}
function notice(message){$('toast').textContent=message;clearTimeout(timer);timer=setTimeout(()=>{$('toast').textContent=''},3200)}
function persist(next){try{localStorage.setItem(key,JSON.stringify(next));orders=next;canSave=true;return true}catch{notice('这个浏览器不允许保存订单。请退出无痕模式后再试。');return false}}
function select(v){current=v;const isMenu=v==='menu';$('menuPane').hidden=!isMenu;$('chefPane').hidden=isMenu;document.querySelectorAll('nav button').forEach(x=>{if(x.dataset.view===v)x.setAttribute('aria-current','page');else x.removeAttribute('aria-current')});if(!isMenu)renderOrders();renderTray()}
function total(){return Object.values(cart).reduce((a,b)=>a+b,0)}
function change(id,delta){const n=Math.min(20,(cart[id]||0)+delta);if(n<=0)delete cart[id];else cart[id]=n;renderTray();if($('cart').open)renderCart()}
function renderTray(){const n=total();$('trayCount').textContent=n+' 份';$('tray').hidden=!n||current!=='menu'}
function renderMenu(){const q=$('search').value.trim();let ds=menu.filter(d=>(category==='全部'||category===d[2])&&d[1].includes(q));if(category==='全部'&&!q)ds=[...ds].sort((a,b)=>(recommended.includes(a[0])?recommended.indexOf(a[0]):100+a[0])-(recommended.includes(b[0])?recommended.indexOf(b[0]):100+b[0]));
$('found').textContent=ds.length+' 道菜';$('grid').replaceChildren();
if(!ds.length)$('grid').append(element('p','没找到这道菜，换个关键词吧。','empty'));
ds.forEach(([id,name,cat],i)=>{const item=element('article',undefined,'card');const icons={'肉菜':'🍗','海鲜':'🍤','小菜':'🥬','汤':'🥣','主食':'🍚','甜品':'🍮'};const img=element('div',icons[cat]||'🍽️','dish-art');img.setAttribute('aria-hidden','true');const body=element('div',undefined,'card-info');const controls=element('div',undefined,'card-bottom');const add=btn('＋',()=>{change(id,1);notice('已选 '+name+' ×'+cart[id])},'add');add.setAttribute('aria-label','添加'+name);controls.append(element('small',cat),add);body.append(element('b',name),controls);item.append(img,body);$('grid').append(item)})}
function renderCart(){const root=$('cartItems');root.replaceChildren();Object.entries(cart).forEach(([id,n])=>{const d=find(+id);if(!d)return;const row=element('div',undefined,'row'), control=element('div',undefined,'quantity');const minus=btn('−',()=>change(+id,-1)),plus=btn('＋',()=>change(+id,1));minus.setAttribute('aria-label','减少'+d[1]);plus.setAttribute('aria-label','增加'+d[1]);control.append(minus,element('span',''+n),plus);row.append(element('strong',d[1]),control);root.append(row)});if(!total())root.append(element('p','还没选菜。','empty'));$('submitOrder').disabled=!total()}
function renderOrders(){const root=$('timeline');root.replaceChildren();const now=date.format(new Date());const list=[...orders].reverse().filter(o=>period==='all'||date.format(o.at)===now);if(!list.length){root.append(element('p',period==='today'?'今天还没有订单。':'还没有订单。到点餐页点几道菜试试。','empty'));return}
let last='', group;for(const o of list){const day=date.format(o.at);if(day!==last){root.append(element('h3',day+(day===now?' · 今天':''),'day'));group=element('div',undefined,'orders');root.append(group);last=day}
const card=element('article',undefined,'order');const heading=element('div',undefined,'row');heading.append(element('strong',time.format(o.at)),element('span',labels[o.status],'badge'));card.append(heading);const list=element('ul');for(const l of o.lines){const d=find(l.id);if(d)list.append(element('li',d[1]+' × '+l.n))}card.append(list);if(o.note)card.append(element('p','备注：'+o.note,'order-note'));if(o.status<2){card.append(btn(o.status===0?'大厨接单':'标记已上菜',()=>{if(persist(orders.map(x=>x.id===o.id?{...x,status:x.status+1}:x))){renderOrders();notice(o.status===0?'大厨已接单':'记下了：已上菜');}},'primary'))}group.append(card)}}
document.querySelectorAll('nav button').forEach(x=>x.onclick=()=>select(x.dataset.view));
document.querySelector('.brand').onclick=e=>{e.preventDefault();select('menu')};
cats.forEach(c=>{const b=btn(c,()=>{category=c;[...$('filters').children].forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))});renderMenu()},c==='全部'?'active':undefined);b.setAttribute('aria-pressed',String(c==='全部'));$('filters').append(b)});
document.querySelectorAll('[data-period]').forEach(x=>{x.setAttribute('aria-pressed',String(x.dataset.period===period));x.onclick=()=>{period=x.dataset.period;document.querySelectorAll('[data-period]').forEach(b=>{b.classList.toggle('active',b===x);b.setAttribute('aria-pressed',String(b===x))});renderOrders()}});
$('search').oninput=renderMenu;
$('openCart').onclick=()=>{renderCart();$('cart').showModal()};
$('closeCart').onclick=()=>$('cart').close();
$('submitOrder').onclick=()=>{if(!total())return;const order={id:globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random(),at:Date.now(),lines:Object.entries(cart).map(([id,n])=>({id:+id,n})),note:$('note').value.trim().slice(0,160),status:0};
if(!persist([...orders,order]))return;cart={};$('note').value='';$('cart').close();select('chef');notice('试点单已保存在本机')};
window.addEventListener('storage',e=>{if(e.key===key){try{const next=JSON.parse(e.newValue||'[]');if(Array.isArray(next))orders=next;if(current==='chef')renderOrders()}catch{}}});
renderMenu();renderTray();if(!canSave)notice('当前无法读取浏览器中的订单。');
