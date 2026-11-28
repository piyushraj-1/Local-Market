(function(){
function route(){const v=location.hash==='#vendor'?'vendor':'shop';
$('view-shop').hidden=v!=='shop';$('view-vendor').hidden=v!=='vendor';
document.querySelectorAll('nav a[data-view]').forEach(a=>a.classList.toggle('on',a.dataset.view===v));
window.renderShop&&renderShop();window.scrollTo(0,0)}
addEventListener('hashchange',route);route();})();
