(function(){
let vid=DB.get('vid',1),seen=orders.length;
const cur=()=>vendors.find(v=>v.id===vid)||vendors[0];
const STATUS=['New','Accepted','Ready','Delivered','Cancelled'];

function render(){
  const v=cur();vid=v.id;
  $('vsel').innerHTML=vendors.map(x=>`<option value="${x.id}" ${x.id===v.id?'selected':''}>${esc(x.name)}</option>`).join('');
  $('pcat').innerHTML=CATS.map(c=>`<option>${c}</option>`).join('');$('scat').innerHTML=$('pcat').innerHTML;
  const ps=products.filter(p=>p.vid===v.id),os=orders.filter(o=>o.vid===v.id).slice().reverse();
  const sales=os.filter(o=>o.status==='Delivered').reduce((a,o)=>a+o.total,0),nw=os.filter(o=>o.status==='New').length;
  $('stats').innerHTML=[['Products',ps.length],['Total orders',os.length],['New orders',nw],['Sales (delivered)','₹'+sales],['Low stock items',ps.filter(p=>p.stock<=5).length]].map(s=>`<div class="card stat"><small>${s[0]}</small><b>${s[1]}</b></div>`).join('');
  $('nb').textContent=nw;$('nb').hidden=!nw;
  $('ptable').innerHTML=ps.map(p=>`<tr><td>${esc(p.icon)} ${esc(p.name)}<small>${esc(p.cat)}</small></td><td><input type="number" min="0" value="${p.price}" data-f="price" data-id="${p.id}" aria-label="Price"></td><td><input type="number" min="0" value="${p.stock}" data-f="stock" data-id="${p.id}" aria-label="Stock"></td><td><button class="btn ghost" data-del="${p.id}">Remove</button></td></tr>`).join('')||'<tr><td colspan="4">No products yet. Add your first one above.</td></tr>';
  $('otable').innerHTML=os.map(o=>`<tr><td>#${String(o.id).slice(-5)}<small>${esc(o.at)}</small></td><td>${esc(o.name)}<small>${esc(o.phone)}</small><small>${esc(o.addr)}</small></td><td>${o.items.map(i=>esc(i.name)+' x'+i.qty).join('<br>')}</td><td>${esc(o.pay)}</td><td><b>₹${o.total}</b></td><td><select data-o="${o.id}" class="st-${o.status}">${STATUS.map(s=>`<option ${s===o.status?'selected':''}>${s}</option>`).join('')}</select></td></tr>`).join('')||'<tr><td colspan="6">No orders yet. New orders appear here with a notification.</td></tr>';
}
$('vsel').onchange=e=>{vid=+e.target.value;DB.set('vid',vid);render()};
document.addEventListener('change',e=>{
  const d=e.target.dataset;
  if(d.f){products.find(p=>p.id==d.id)[d.f]=Math.max(0,+e.target.value||0);save();toast('Product updated');render()}
  if(d.o){orders.find(o=>o.id==d.o).status=e.target.value;save();toast('Order marked '+e.target.value);render()}
});
document.addEventListener('click',e=>{
  const id=e.target.dataset.del;if(!id)return;
  products=products.filter(p=>p.id!=id);save();toast('Product removed');render();
});
$('pf').onsubmit=e=>{
  e.preventDefault();const f=new FormData(e.target);
  products.push({id:Math.max(0,...products.map(p=>p.id))+1,vid:cur().id,name:f.get('name'),cat:f.get('cat'),price:+f.get('price'),stock:+f.get('stock'),icon:f.get('icon')||'📦'});
  save();e.target.reset();toast('Product added');render();
};
$('sf').onsubmit=e=>{
  e.preventDefault();const f=new FormData(e.target),id=Math.max(0,...vendors.map(v=>v.id))+1;
  vendors.push({id,name:f.get('name'),area:f.get('area'),km:+(Math.random()*4+.5).toFixed(1),cat:f.get('cat'),reviews:[]});
  vid=id;DB.set('vid',id);save();e.target.reset();toast('Your store is live');render();
};
/* Notify when a customer places an order from another tab */
window.addEventListener('storage',()=>{if(orders.length>seen)toast('New order received');seen=orders.length});
render();

window.renderVendor=render;})();
