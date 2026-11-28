(function(){
let cart={},q='',cat='All',area='All',vsel=0,sort='km';
const me=()=>DB.get('me',{name:'',phone:''});
const vn=id=>(vendors.find(v=>v.id===id)||{name:'Shop'}).name;
const inArea=()=>vendors.filter(v=>area==='All'||v.area===area);

function fill(){
  const a=$('area'),cur=a.value||'All';
  a.innerHTML='<option value="All">All areas</option>'+[...new Set(vendors.map(v=>v.area))].map(x=>`<option>${esc(x)}</option>`).join('');
  a.value=[...a.options].some(o=>o.value===cur)?cur:'All';area=a.value;
  const r=$('rv'),c=r.value;r.innerHTML=vendors.map(v=>`<option value="${v.id}">${esc(v.name)}</option>`).join('');if(c)r.value=c;
  $('chips').innerHTML=['All',...CATS].map(c=>`<button data-c="${c}" class="${c===cat?'on':''}">${c}</button>`).join('');
}
function renderVendors(){
  const l=inArea().sort((a,b)=>sort==='km'?a.km-b.km:(parseFloat(avg(b))||0)-(parseFloat(avg(a))||0));
  $('vendors').innerHTML=l.map(v=>`<div class="card vendor ${vsel===v.id?'sel':''}" data-v="${v.id}" tabindex="0"><h3>${esc(v.name)}</h3><small>${esc(v.area)}, ${v.km} km away</small><small>Rating ${avg(v)} from ${v.reviews.length} reviews</small><span class="tag">${products.filter(p=>p.vid===v.id).length} products</span></div>`).join('')||'<p class="mut">No shops in this area yet.</p>';
}
function renderProducts(){
  const ids=inArea().map(v=>v.id);
  const l=products.filter(p=>ids.includes(p.vid)&&(!vsel||p.vid===vsel)&&(cat==='All'||p.cat===cat)&&p.name.toLowerCase().includes(q));
  const min=n=>{const s=products.filter(p=>p.name===n&&p.stock>0);return s.length>1?Math.min(...s.map(p=>p.price)):null};
  $('ptitle').textContent=vsel?'Products at '+vn(vsel):'All products';
  $('products').innerHTML=l.map(p=>`<div class="card prod"><div class="ico">${esc(p.icon)}</div><h3>${esc(p.name)}</h3><small>${esc(vn(p.vid))}</small><div class="row"><b>₹${p.price}</b>${p.stock&&min(p.name)===p.price?'<span class="tag good">Lowest price</span>':''}</div><small>${p.stock>5?'In stock':p.stock>0?'Only '+p.stock+' left':'Out of stock'}</small><button class="btn" data-a="${p.id}" ${p.stock?'':'disabled'}>Add to cart</button></div>`).join('')||'<p class="mut">No products match your search.</p>';
}
function renderCart(){
  const it=Object.entries(cart).map(([id,n])=>({p:products.find(p=>p.id==id),n})).filter(x=>x.p);
  $('cc').textContent=it.reduce((a,x)=>a+x.n,0);
  $('items').innerHTML=it.map(({p,n})=>`<div class="line"><span>${esc(p.icon)} ${esc(p.name)}<small>${esc(vn(p.vid))}, ₹${p.price}</small></span><span class="qty"><button data-m="${p.id}" aria-label="Remove one">−</button>${n}<button data-p="${p.id}" aria-label="Add one">+</button></span></div>`).join('')||'<p class="mut">Your cart is empty. Add something from a nearby shop.</p>';
  $('total').textContent='₹'+it.reduce((a,x)=>a+x.p.price*x.n,0);
}
function renderReviews(){
  const all=vendors.flatMap(v=>v.reviews.map(r=>({...r,v:v.name}))).slice(-5).reverse();
  $('revs').innerHTML=all.map(r=>`<div class="card"><b>${esc(r.u)}</b> rated ${r.r}/5<small>${esc(r.v)}</small><p>${esc(r.t)}</p></div>`).join('')||'<p class="mut">No reviews yet. Be the first.</p>';
}
function renderMine(){
  const ph=me().phone,l=ph?orders.filter(o=>o.phone===ph).slice().reverse():[];
  $('mine').innerHTML=l.map(o=>`<div class="card row"><span><b>${esc(vn(o.vid))}</b><small>${o.items.map(i=>esc(i.name)+' x'+i.qty).join(', ')}</small><small>${esc(o.pay)}, ${esc(o.at)}</small></span><span><b>₹${o.total}</b> <span class="tag st-${o.status}">${o.status}</span></span></div>`).join('')||'<p class="mut">Orders you place will show up here with their status.</p>';
}
function render(){window.renderVendor&&renderVendor();fill();renderVendors();renderProducts();renderCart();renderReviews();renderMine()}


$('area').onchange=e=>{area=e.target.value;vsel=0;render()};
$('sort').onchange=e=>{sort=e.target.value;renderVendors()};
$('chips').onclick=e=>{const b=e.target.closest('[data-c]');if(b){cat=b.dataset.c;fill();renderProducts()}};
const pickShop=e=>{const c=e.target.closest('[data-v]');if(!c||(e.type==='keydown'&&e.key!=='Enter'))return;const id=+c.dataset.v;vsel=vsel===id?0:id;renderVendors();renderProducts()};
$('vendors').onclick=pickShop;$('vendors').onkeydown=pickShop;
$('cartBtn').onclick=()=>$('cart').classList.toggle('open');
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.a||d.p){const id=d.a||d.p,pr=products.find(p=>p.id==id);if((cart[id]||0)>=pr.stock)return toast('Only '+pr.stock+' in stock');cart[id]=(cart[id]||0)+1;if(d.a)toast(pr.name+' added to cart');renderCart()}
  if(d.m){cart[d.m]--;if(cart[d.m]<=0)delete cart[d.m];renderCart()}
});
$('go').onclick=()=>{
  if(!Object.keys(cart).length)return toast('Add items to your cart first');
  const m=me(),f=$('cof');f.name.value=m.name;f.phone.value=m.phone;$('co').showModal();
};
$('cof').onchange=e=>{if(e.target.name==='pay')$('addr').required=e.target.value!=='Store Pickup'};
$('cancel').onclick=()=>$('co').close();
$('cof').onsubmit=e=>{
  e.preventDefault();const f=new FormData(e.target),pay=f.get('pay'),by={};
  Object.entries(cart).forEach(([id,n])=>{const p=products.find(x=>x.id==id);if(!p||n>p.stock)return;p.stock-=n;(by[p.vid]=by[p.vid]||[]).push({name:p.name,qty:n,price:p.price})});
  const ids=Object.keys(by);if(!ids.length)return toast('Those items just ran out of stock');
  ids.forEach(v=>orders.push({id:Date.now()+(+v),vid:+v,name:f.get('name'),phone:f.get('phone'),addr:pay==='Store Pickup'?'Pickup at shop':f.get('addr'),pay,items:by[v],total:by[v].reduce((a,i)=>a+i.qty*i.price,0),status:'New',at:new Date().toLocaleString()}));
  DB.set('me',{name:f.get('name'),phone:f.get('phone')});save();cart={};$('co').close();$('cart').classList.remove('open');
  toast(pay.startsWith('Online')?'Payment received (demo). Order placed.':'Order placed. The shop has been notified.');render();
};
$('rf').onsubmit=e=>{
  e.preventDefault();const f=new FormData(e.target);
  vendors.find(v=>v.id==f.get('v')).reviews.push({u:f.get('u'),r:+f.get('r'),t:f.get('t')});
  save();e.target.reset();toast('Review posted');render();
};
render();

window.renderShop=render;})();
