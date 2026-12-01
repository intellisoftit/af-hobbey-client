const $=s=>document.querySelector(s),main=$('#main'),panel=$('#panel'),body=$('#panelBody');
const paths={bag:'<path d="M5 7h14l1 14H4L5 7Zm4 0V5a3 3 0 0 1 6 0v2"/>',search:'<circle cx="10" cy="10" r="6.5"/><path d="m15 15 5 5"/>',heart:'<path d="M20 5c-3-3-7-1-8 1-2-3-6-4-9 0-3 5 4 10 9 14 5-4 12-10 8-15Z"/>',menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',chat:'<path d="M21 11a9 9 0 0 1-13 8l-5 2 1-5A9 9 0 1 1 21 11Z"/><path d="M8 10h8M8 14h5"/>'};
const icon=k=>'<svg class="glyph" viewBox="0 0 24 24" aria-hidden="true">'+paths[k]+'</svg>';
const cats={drones:['Drones','drone'],cars:['RC cars','car'],cameras:['Cameras','cam'],parts:['Parts & accessories','parts']};
const products=[
 ['Aero X4 Pro','drones','Camera drones','Aero','Graphite','Standard',38500,'4K camera · 3-axis gimbal','New arrival'],
 ['Rally RS 4WD','cars','Rally cars','RallyWorks','Red','1:10',14800,'All-wheel drive · 1:10 scale','New arrival'],
 ['RoadView S2','cameras','Dashcams','RoadView','Black','Compact',6900,'Loop recording · Wide angle','New arrival'],
 ['Aero X4 Flight Kit','parts','Bundles','Aero','Black','Standard',4500,'X4 spare propellers + flight battery','Bundle'],
 ['Aero X4 Explorer','drones','Camera drones','Aero','Graphite','Standard',44500,'Camera drone · Extended flight pack','Pre-order'],
 ['Rally RS Sport','cars','Rally cars','RallyWorks','Red','1:12',11200,'Compact rally chassis · 1:12 scale','Upcoming'],
 ['RoadView S2 Drive Kit','cameras','Dashcams','RoadView','Black','Compact',8200,'S2 dashcam + mounting kit','Bundle'],
 ['X4 Replacement Props','parts','Propellers','Aero','Black','Standard',1250,'Replacement propeller set for Aero X4','In stock'],
 ['X4 Flight Battery','parts','Batteries','Aero','Graphite','Standard',3400,'Spare battery for the Aero X4 series','In stock'],
 ['Rally RS Track Edition','cars','Rally cars','RallyWorks','Red','1:10',16800,'Rally chassis · Road tyres','Pre-order'],
 ['RoadView S2 Touring Kit','cameras','Dashcams','RoadView','Black','Compact',8900,'Dash camera · Touring mount','Pre-order'],
 ['X4 Travel Battery Pair','parts','Batteries','Aero','Graphite','Standard',6200,'Two spare flight batteries','Pre-order'],
 ['Aero X4 Camera Kit','drones','Camera drones','Aero','Graphite','Standard',39800,'Camera drone · Carry kit','Returning soon'],
 ['Rally RS Trail Kit','cars','Rally cars','RallyWorks','Red','1:10',15500,'Rally chassis · Off-road tyres','Returning soon'],
 ['RoadView S2 Compact','cameras','Dashcams','RoadView','Black','Compact',6500,'Compact dashcam · Loop recording','Returning soon'],
 ['X4 Propeller Duo','parts','Propellers','Aero','Black','Standard',2200,'Two sets of X4 propellers','Returning soon']
].map(([name,cat,sub,brand,color,size,price,spec,status],i)=>({id:i+1,name,cat,sub,brand,color,size,price,spec,status,img:'img/'+cats[cat][1]+'.webp'}));
const money=n=>'৳'+n.toLocaleString('en-BD'),get=id=>products.find(p=>p.id===Number(id)),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('af1.'+key))??fallback}catch{return fallback}};
let cart=read('cart',{}),saved=read('saved',[]),compare=read('compare',[]),orders=read('orders',[]),reviews=read('reviews',[]),slide=0,tab='All',coupon=read('coupon',''),area=read('area','Inside Dhaka'),filters={},timer;
const keep=(k,v)=>localStorage.setItem('af1.'+k,JSON.stringify(v));
const notify=s=>{$('#notice').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('#notice').textContent='',2300)};
function toolsBar(){const controls=[['heart','Wishlist','wishlist'],['bag','Shopping bag','cart'],['menu','Open navigation','menu']];$('#tools').innerHTML=controls.map(([k,label,act])=>'<button class="icon '+(k==='menu'?'mobileMenu':'')+'" aria-label="'+label+'" data-act="'+act+'">'+icon(k)+(k==='bag'?'<span class="count">'+Object.values(cart).reduce((a,b)=>a+b,0)+'</span>':'')+'</button>').join('')}
const btn=(label,act,id='',cls='btn')=>'<button class="'+cls+'" data-act="'+act+'" data-id="'+id+'">'+label+'</button>';
const link=(label,to,cls='textLink')=>'<a class="'+cls+'" href="#'+to+'">'+label+'</a>';
const photo=p=>'<img src="'+p.img+'" alt="'+esc(cats[p.cat][0])+' collection photography" loading="lazy">';
const alerts = read('arrivalAlerts', {});
function purchaseButton(p) {
  const cls = 'btn red purchaseButton';
  if (['Upcoming','Returning soon'].includes(p.status)) {
    return btn(alerts[p.id] ? 'Manage alert' : 'Notify me', 'arrival', p.id, cls);
  }
  return btn(p.status === 'Pre-order' ? 'Pre-order' : 'Add to cart', 'add', p.id, cls);
}
function arrivalDialog(p) {
  if (alerts[p.id]) {
    show('Arrival alert saved', '<p>' + p.name + ' · ' + esc(alerts[p.id]) + '</p><p>Your request is saved on this device. Email delivery is unavailable in this preview.</p>' + btn('Remove alert', 'removeAlert', p.id, 'btn light'));
    return;
  }
  show('Notify me', '<form id="arrivalForm" class="stack" data-id="' + p.id + '"><b>' + p.name + '</b><label>Email address<input type="email" name="email" required maxlength="254" autocomplete="email"></label><small>This preview saves your request in this browser. Email delivery is unavailable.</small><button class="btn red purchaseButton">Save arrival alert</button></form>');
}
function syncAlertButtons(p) {
  document.querySelectorAll('[data-act="arrival"][data-id="' + p.id + '"]').forEach(button => {
    button.textContent = alerts[p.id] ? 'Manage alert' : 'Notify me';
  });
}
function sweepPhoto(img, original) {
  return '<span class="sweepPhoto">'+original+'<img class="sweepAlt" src="img/'+img+'-alt.webp" alt="" loading="lazy"></span>';
}
function card(p){return '<article class="card"><div class="productPhoto"><a href="#product/'+p.id+'" aria-label="View '+p.name+'">'+sweepPhoto(cats[p.cat][1],photo(p))+'</a><button class="icon '+(saved.includes(p.id)?'saved':'')+'" data-act="save" data-id="'+p.id+'" aria-pressed="'+saved.includes(p.id)+'" aria-label="Save '+p.name+'">'+icon('heart')+'</button><button class="quick" data-act="quick" data-id="'+p.id+'">Quick view +</button></div><span class="kicker">'+p.brand+' / '+p.sub+'</span><h3>'+link(p.name,'product/'+p.id,'')+'</h3><span class="price">'+money(p.price)+'</span><span class="status">'+p.status+'</span>'+purchaseButton(p)+'</article>'}
const grid=ps=>'<div class="grid">'+ps.map(card).join('')+'</div>';
const slides=[['Drone collection','Take','flight.','Camera drones and flight gear for a different perspective.','drones','AERO X4 PRO','hero'],['RC collection','Own the','track.','Explore rally cars, from compact builds to four-wheel drive.','cars','RALLY RS 4WD','car'],['Camera collection','Capture','more.','Find a compact camera for the road ahead.','cameras','ROADVIEW S2','cam']];
let rotationTimer, paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
function slidePanel(entry,index){
  const [tag,a,b,desc,cat,model,img]=entry;
  return `<article class="heroPane pane${index} ${index===slide?'current':''}" style="--scene:url(img/${img}.webp)" ${index===slide?'':'inert aria-hidden="true"'}>
    <div class="scene"></div><div class="heroContent"><span class="flag">${tag}</span>
    <h1>${a}<br><em>${b}</em></h1><p>${desc}</p><div class="actions">${link('Shop '+cats[cat][0].toLowerCase()+' ↗','shop/'+cat,'btn red')}</div></div>
    <span class="modelTag">${model}</span></article>`;
}
function hero(){
  return `<section class="hero showcase" aria-label="Featured collections">${slides.map(slidePanel).join('')}
   <div class="slideCtrl"><span class="mono"><b id="slideNumber">0${slide+1}</b> / 03</span>
   <button data-act="prev" aria-label="Previous collection">←</button>
   <button data-act="next" aria-label="Next collection">→</button>
   <button data-act="play" aria-label="${paused?'Play':'Pause'} slideshow">${paused?'▷':'Ⅱ'}</button></div></section>`;
}
function scheduleSlide(){
  clearTimeout(rotationTimer);
  if(paused || document.hidden || !$('#hero') || panel.open)return;
  rotationTimer=setTimeout(()=>{if(!$('#hero')||panel.open)return;
    if($('#hero .heroPane.current')?.contains(document.activeElement))return scheduleSlide();
    changeSlide(1)},3000);
}
function changeSlide(step){
  const panes=[...document.querySelectorAll('.heroPane')];
  const outgoing=panes[slide];
  if(!outgoing||panes.some(p=>p.getAnimations().some(a=>a.playState==='running')))return;
  slide=(slide+step+slides.length)%slides.length;
  const incoming=panes[slide];
  outgoing.classList.remove('current');outgoing.inert=true;outgoing.setAttribute('aria-hidden','true');
  incoming.classList.add('current');incoming.inert=false;incoming.setAttribute('aria-hidden','false');
  if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
    const timing={duration:540,easing:'cubic-bezier(.45,0,.2,1)'};
    outgoing.animate([{transform:'translateX(0)',visibility:'visible'},{transform:'translateX('+(-step*100)+'%)',visibility:'visible'}],timing);
    incoming.animate([{transform:'translateX('+(step*100)+'%)'},{transform:'translateX(0)'}],timing);
  }
  $('#slideNumber').textContent='0'+(slide+1);scheduleSlide();
}
function railButtons(title){
  return `<div class="railButtons"><button data-act="railPrev" aria-label="Previous ${title}">←</button><button data-act="railNext" aria-label="Next ${title}">→</button></div>`;
}
function rail(title,items){return `<section class="section shelf"><div class="bar"><h2>${title}</h2>${railButtons(title)}</div><div class="rail">${items.map(card).join('')}</div></section>`;}
function moveRail(button,step){
  const rail=button.closest('.section').querySelector('.rail');
  if(!rail?.children.length)return;
  const page=(Math.round(rail.scrollLeft/rail.clientWidth)+step+rail.children.length)%rail.children.length;
  rail.scrollTo({left:page*rail.clientWidth,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
}
function home(){
  const collections=Object.entries(cats).map(([k,[name,img]])=>'<a class="category" href="#shop/'+k+'">'+sweepPhoto(img,'<img src="img/'+img+'.webp" alt="">')+'<strong>'+name+'<span class="arrow">↗</span></strong></a>').join('');
  main.innerHTML=`<div id="hero">${hero()}</div><section class="section shelf"><div class="bar"><div><span class="eyebrow">Collections</span><h2>Shop by category</h2></div>${railButtons('categories')}</div><div class="rail">${collections}</div></section>
    <section class="section shelf"><div class="bar"><div><span class="eyebrow">In the shop</span><h2>Featured gear</h2></div>${railButtons('featured products')}</div><div id="featured"></div></section>
    <section class="section shelf brandSection"><div class="bar"><div><span class="eyebrow">Brand directory</span><h2>The makers behind the gear</h2></div>${railButtons('brands')}</div><div class="rail">${[...new Set(products.map(p=>p.brand))].map(brand=>btn('<b>'+brand+'</b><span>Browse collection ↗</span>','maker',brand,'maker')).join('')}</div></section>
    ${rail('Hobbyist favourites',[1,2,3,4,7,9].map(get))}
    ${rail('Flight gear & spare parts',[1,4,5,8,9].map(get))}
    <section class="section banner"><div><span class="flag">Bundle offer</span><h2>Ready for the next flight.</h2><p>Spare propellers and a flight battery in one X4 Flight Kit.</p></div>${link('Explore flight kit ↗','product/4','btn red')}</section>
    ${rail('RC cars & road cameras',[2,3,6,7].map(get))}
    ${rail('Reserve the next release',products.filter(p=>p.status==='Pre-order'))}
    ${rail('Returning to the shop',products.filter(p=>p.status==='Returning soon'))}`;
  featured();scheduleSlide();
}
function syncRailButtons(rail){
  const columns=Number(getComputedStyle(rail).getPropertyValue('--columns'))||4;
  if(Number(rail.dataset.columns)!==columns){
    const items=[...rail.querySelectorAll(':scope > .railPage > *, :scope > :not(.railPage)')];
    const pages=document.createDocumentFragment();
    for(let i=0;i<items.length;i+=columns){
      const page=document.createElement('div');page.className='railPage';
      page.append(...items.slice(i,i+columns));pages.append(page);
    }
    rail.replaceChildren(pages);rail.dataset.columns=columns;rail.scrollLeft=0;
  }
  rail.closest('.section').querySelectorAll('.railButtons button').forEach(b=>b.disabled=rail.children.length<2);
}
function featured(){
  const groups=['All','New arrival','RC products','RC parts','Pre-order','Upcoming','Bundle'];
  const ps=products.filter(p=>tab==='All'||p.status===tab||(tab==='RC parts'&&p.cat==='parts')||(tab==='RC products'&&['drones','cars'].includes(p.cat)));
  $('#featured').innerHTML='<div class="tabs">'+groups.map(t=>btn(t,'tab',t,'chip '+(t===tab?'active':''))).join('')+'</div><div class="rail">'+ps.map(card).join('')+'</div>';
  document.querySelectorAll('.rail').forEach(syncRailButtons);
}

const options=(list,selected)=>list.map(v=>'<option '+(v===selected?'selected':'')+'>'+esc(v)+'</option>').join('');
function shop(cat){const base=products.filter(p=>!cats[cat]||p.cat===cat);main.innerHTML='<section class="section"><div class="crumb">'+link('Home','')+' / Shop</div><span class="eyebrow">Catalog</span><h1>'+(cats[cat]?.[0]||'Shop all gear')+'</h1><div class="tabs" style="margin-top:20px">'+[['','All gear'],...Object.entries(cats).map(([k,v])=>[k,v[0]])].map(([k,v])=>link(v,'shop'+(k?'/'+k:''),'chip '+((cat||'')===k?'active':''))).join('')+'</div><div class="catalogLayout">'+filterPanel(base)+'<div class="catalogMain"><div class="catalogTools"><label>Search gear or tags<input form="filters" type="search" name="q" value="'+esc(filters.q||'')+'" placeholder="Search by name or tag"></label><label>Sort by<select form="filters" name="sort">'+options(['Featured','Price: low to high','Price: high to low'],filters.sort)+'</select></label></div><div id="results" aria-live="polite"></div></div></div></section>';results(cat)}
function results(cat){const f=filters;let ps=products.filter(p=>(!cats[cat]||p.cat===cat)&&['sub','brand','color','size','status'].every(k=>!f[k]?.length||f[k].includes(facetValue(p,k)))&&(p.price>=(f.min??0)&&p.price<=(f.max??Infinity))&&[p.name,p.spec,p.brand,p.sub,p.color,p.status,cats[p.cat][0]].join(' ').toLowerCase().includes((f.q||'').toLowerCase().trim()));if(f.sort?.startsWith('Price'))ps.sort((a,b)=>(a.price-b.price)*(f.sort.includes('low to')?1:-1));$('#results').innerHTML='<div class="bar"><span class="mono">'+ps.length+' products</span>'+btn('Compare ('+compare.length+')','compare','','textLink')+'</div>'+(ps.length?grid(ps):'<p class="empty">No gear matches these filters. Try another search or clear the filters.</p>')}
function productActions(p){return '<div class="actions">'+purchaseButton(p)+btn(compare.includes(p.id)?'Remove comparison':'Compare +','toggleCompare',p.id,'btn light')+btn('View comparison','compare','','textLink')+'</div>'}
function product(p){if(!p){shop();return}const related=products.filter(x=>x.cat===p.cat&&x.id!==p.id);main.innerHTML='<section class="section"><div class="crumb">'+link('Shop all','shop')+' / '+link(cats[p.cat][0],'shop/'+p.cat)+' / '+p.name+'</div><div class="detail"><div>'+photo(p).replace('<img','<img class="detailImg"')+'</div><div><span class="eyebrow">'+p.brand+' · '+p.status+'</span><h1>'+p.name+'</h1><p>'+p.spec+'</p><b class="price">'+money(p.price)+'</b><div class="detailspec">'+[['Type',p.sub],['Colour',p.color],['Size',p.size]].map(([k,v])=>'<div><span>'+k+'</span><b>'+v+'</b></div>').join('')+'</div>'+productActions(p)+'<p class="pill">Guest checkout available. Delivery is calculated by area.</p></div></div></section><section class="section"><div class="bar"><h2>Customer reviews</h2>'+btn('Write a review','review',p.id,'btn light')+'</div>'+reviewList(p)+'</section><section class="section"><div class="bar"><h2>Related gear</h2></div>'+grid(related)+'</section>'}
function reviewList(p){const items=reviews.filter(r=>r.id===p.id),similar=reviews.filter(r=>r.id!==p.id&&get(r.id)?.cat===p.cat);return [...items,...similar].map(r=>'<div class="review"><strong>'+esc(r.name)+'</strong> · '+esc(r.rating)+'/5 <small> · '+get(r.id).name+'</small><p>'+esc(r.text)+'</p></div>').join('')||'<p>No reviews yet. Share your experience with this product.</p>'}
function show(title,html){body.innerHTML='<div class="dlgHead"><h2>'+title+'</h2>'+btn('×','close','','icon')+'</div>'+html;body.querySelector('[data-act="close"]').setAttribute('aria-label','Close dialog');panel.setAttribute('aria-label',title);if(!panel.open)panel.showModal();panel.scrollTop=0}
const close=()=>{if(panel.open)panel.close()};
function listSaved(){show('Your wishlist',saved.length?saved.map(id=>{let p=get(id);return '<div class="line">'+photo(p)+'<div class="grow">'+link(p.name,'product/'+id)+'<br>'+money(p.price)+'</div>'+btn('Remove','save',id,'chip')+'</div>'}).join(''):'<p>Save gear with the heart on any product card.</p>')}
function comparison(){show('Compare gear',compare.length?'<div class="scroll"><table><thead><tr><th>Feature</th>'+compare.map(id=>'<th>'+link(get(id).name,'product/'+id)+'</th>').join('')+'</tr></thead><tbody>'+[['Price','price'],['Brand','brand'],['Type','sub'],['Colour','color'],['Size','size'],['Features','spec'],['Status','status']].map(([k,v])=>'<tr><th>'+k+'</th>'+compare.map(id=>'<td>'+(v==='price'?money(get(id).price):get(id)[v])+'</td>').join('')+'</tr>').join('')+'<tr><th></th>'+compare.map(id=>'<td>'+btn('Remove','toggleCompare',id,'chip')+'</td>').join('')+'</tr></tbody></table></div>':'<p>Open a product or Quick view and select Compare to compare up to three items.</p>')}
function totals(){const sub=Object.entries(cart).reduce((s,[id,q])=>s+get(id).price*q,0),delivery=area==='Inside Dhaka'?70:130,discount=coupon==='HOBBY10'?Math.round(sub*.1):0;return {sub,delivery,discount,total:sub-discount+delivery}}
const totalLines=()=>{const t=totals();return [['Subtotal',t.sub],['Discount',-t.discount],['Delivery',t.delivery],['Total',t.total]].map(([k,v])=>'<div class="line"><span>'+k+'</span><b>'+money(v)+'</b></div>').join('')};
function bag(){const ids=Object.keys(cart);show('Shopping bag',ids.length?ids.map(id=>{const p=get(id);return '<div class="line">'+photo(p)+'<div class="grow"><b>'+p.name+'</b><br><small>'+p.status+' · '+money(p.price)+'</small></div><span class="qty">'+btn('−','minus',id,'chip')+cart[id]+btn('+','plus',id,'chip')+'</span></div>'}).join('')+'<div class="stack" style="margin:18px 0"><label>Delivery area<select id="area">'+options(['Inside Dhaka','Outside Dhaka'],area)+'</select></label><form id="coupon" class="row"><label class="field">Coupon<input name="code" placeholder="HOBBY10" value="'+esc(coupon)+'"></label><button class="chip">Apply</button></form><small>Demo offer · HOBBY10 gives 10% off. <span id="clock"></span></small></div>'+totalLines()+'<p>'+btn('Guest checkout →','checkout','','btn red')+'</p>':'<p>Your bag is empty.</p>'+link('Explore the catalog','shop','btn'))}
let deliveryDraft = {};
function checkout(){
  const items=Object.entries(cart);
  if(!items.length){
    main.innerHTML='<section class="checkoutPage emptyCheckout"><span class="eyebrow">Guest checkout</span><h1>Your bag is empty</h1><p>Add some gear to start your order.</p>'+link('Explore the shop →','shop','btn red')+'</section>';
    return;
  }
  const count=items.reduce((n,[,q])=>n+q,0);
  main.innerHTML=`<section class="checkoutPage">
    <div class="coHeading"><span class="eyebrow">Guest checkout</span><h1>Ready for checkout<span>?</span></h1><p>Use sample details for this demo order.</p></div>
    <div class="coGrid"><form id="checkout" class="coForm">
    <h2>Delivery details</h2><div class="coFields">
    <label>Full name<input name="name" autocomplete="name" required maxlength="90" value="${esc(deliveryDraft.name)}"></label>
    <label>Phone number<input type="tel" name="phone" autocomplete="tel" required maxlength="24" placeholder="01XXXXXXXXX" value="${esc(deliveryDraft.phone)}"></label></div>
    <label>Delivery address<textarea name="address" autocomplete="street-address" required maxlength="400" rows="2" placeholder="House, road, area and city">${esc(deliveryDraft.address)}</textarea></label>
    <fieldset><legend>Delivery area</legend><div class="coZones">${['Inside Dhaka','Outside Dhaka'].map((zone,i)=>`<label><input type="radio" name="zone" value="${zone}" ${area===zone?'checked':''}><span>${zone}<strong>${money(i?130:70)}</strong></span></label>`).join('')}</div></fieldset>
    <div class="coPayment"><b>Cash on delivery</b><span>Pay when your gear arrives.</span></div></form>
    <aside class="coTicket"><div class="coTicketHead"><span class="mono">AF / ORDER SUMMARY</span><h2>Your gear</h2><span>${count} ${count===1?'item':'items'}</span></div>
    <div class="coTicketBody">${items.map(([id,q])=>{const p=get(id);return `<div class="coItem"><span><b>${p.name}</b><small>${p.status} · Qty ${q}</small></span><strong>${money(p.price*q)}</strong></div>`}).join('')}
    <div id="checkoutTotals" aria-live="polite">${totalLines()}</div>
    <button form="checkout" type="submit" class="btn red purchaseButton">Place demo order →</button>
    ${btn('Edit bag or coupon','cart','','textLink')}</div></aside></div></section>`;
}
function receipt(id){
  const o=orders.find(item=>item.id===id);
  main.innerHTML=o?`<section class="checkoutPage coReceipt"><div class="coTicket"><div class="coTicketHead"><span class="mono">AF / ORDER RECEIPT</span><h1>Order placed<span>.</span></h1></div><div class="coTicketBody"><p>Your demo order is saved on this device. Use the ID below and your checkout phone number to track it.</p>${orderSummary(o)}<div class="actions">${btn('Track this order','trackReceipt',o.id,'btn red')}${link('Continue shopping','shop')}</div></div></div></section>`:'<section class="checkoutPage emptyCheckout"><h1>Receipt unavailable</h1><p>This device has no matching demo order.</p>'+link('Browse gear','shop','btn red')+'</section>';
}
function placeOrder(form,data){
  if(!Object.keys(cart).length){checkout();return}
  const phone=data.phone.replace(/\D/g,'');
  for(const [key,valid,message] of [['name',data.name.trim(),'Enter your name.'],['phone',/^[\d\s()+-]+$/.test(data.phone)&&/^\d{7,15}$/.test(phone),'Enter a phone number with 7 to 15 digits.'],['address',data.address.trim(),'Enter a delivery address.']]){
    if(!valid){const field=form.elements.namedItem(key);field.setCustomValidity(message);field.reportValidity();return}
  }
  form.querySelector('input').blur();
  const o={id:'AF-'+crypto.randomUUID().slice(0,8).toUpperCase(),name:data.name.trim(),phone,address:data.address.trim(),items:Object.entries(cart),area,...totals(),status:'Awaiting confirmation'};
  orders.unshift(o);keep('orders',orders);cart={};keep('cart',cart);coupon='';keep('coupon',coupon);deliveryDraft={};
  location.replace('#receipt/'+o.id);
}
function tracking(){show('Track your order','<form id="track" class="stack"><label>Order ID<input name="id" required placeholder="AF-…"></label><label>Phone used at checkout<input type="tel" required name="phone"></label><button class="btn">Find order</button><div id="trackResult" role="status"></div></form>')}
function orderSummary(o){return '<div class="review"><span class="eyebrow">'+esc(o.status)+'</span><h3>'+esc(o.id)+'</h3>'+o.items.map(([id,q])=>'<div class="line">'+get(id).name+' × '+q+'</div>').join('')+'<div class="line">Order total <b>'+money(o.total)+'</b></div></div>'}
function admin(){main.innerHTML='<section class="section"><span class="eyebrow">Browser-local demo</span><h1>Store dashboard</h1><p>Preview catalog, sales and customers from demo orders on this device.</p><div class="tabs">'+['Orders','Inventory','Customers','Reports'].map(v=>btn(v,'adminTab',v,'chip')).join('')+'</div><div id="adminData"></div></section>';adminTab('Orders')}
function adminTab(v){let html='';if(v==='Orders')html=orders.length?orders.map(o=>orderSummary(o)+'<label class="field">Order status<select data-order="'+esc(o.id)+'">'+options(['Awaiting confirmation','Confirmed','Dispatched','Delivered','Returned','Cancelled'],o.status)+'</select></label>').join(''):'<p>No demo orders yet. Complete guest checkout to preview an order here.</p>';if(v==='Inventory')html='<table><tr><th>Product</th><th>Price</th><th>Availability</th></tr>'+products.map(p=>'<tr><td>'+link(p.name,'product/'+p.id)+'</td><td>'+money(p.price)+'</td><td>'+p.status+'</td></tr>').join('')+'</table>';if(v==='Customers'){let contacts=new Map(orders.map(o=>[o.phone,o.name]));html=[...contacts].map(([ph,n])=>'<div class="line">'+esc(n)+'<span>'+esc(ph)+'</span></div>').join('')||'<p>Customer profiles appear after a demo order.</p>'}if(v==='Reports')html='<div class="line">Orders received <b>'+orders.length+'</b></div><div class="line">Delivered sales <b>'+money(orders.filter(o=>o.status==='Delivered').reduce((s,o)=>s+o.total,0))+'</b></div><div class="line">Returns <b>'+orders.filter(o=>o.status==='Returned').length+'</b></div>';$('#adminData').innerHTML='<h2>'+v+'</h2>'+html;document.querySelectorAll('[data-act=adminTab]').forEach(b=>b.classList.toggle('active',b.dataset.id===v))}
const info={about:['About AF Hobby Shop','AF Hobby Shop brings camera drones, radio-controlled cars, road cameras and replacement parts into one catalog. Explore a collection, compare specifications and find the parts that fit your setup.'],returns:['Returns & refunds','Store policy preview. Return windows, eligible conditions, shipping responsibility and refund timelines are awaiting shop approval. For a demo order, keep your order ID and item name when contacting support.'],terms:['Terms & conditions','This storefront is a design preview. Product specifications, availability, prices, delivery charges and offers are illustrative. Demo checkout records an order on this device. Final sales terms will be supplied by AF Hobby Shop.']};
function route(){clearTimeout(rotationTimer);close();const [page,arg]=location.hash.slice(1).split('/');if(page==='checkout')checkout();else if(page==='receipt')receipt(arg);else if(page==='shop')shop(arg);else if(page==='product')product(get(arg));else if(page==='admin')admin();else if(info[page])main.innerHTML='<section class="section narrow"><span class="eyebrow">AF Hobby Shop</span><h1>'+info[page][0]+'</h1><p>'+info[page][1]+'</p>'+link('Browse the shop ↗','shop')+'</section>';else home();toolsBar();window.scrollTo({top:0,behavior:'instant'});document.title=(page==='product'&&get(arg)?get(arg).name:page==='shop'?'Shop gear':page==='checkout'?'Guest checkout':page==='receipt'?'Order receipt':info[page]?.[0]||'Performance hobby gear')+' | AF Hobby Shop'}
function quick(p){show(p.name,photo(p).replace('<img','<img class="detailImg" style="max-height:210px"')+'<p>'+p.spec+'</p><div class="line"><b>'+money(p.price)+'</b><span>'+p.status+'</span></div><p></p>'+productActions(p)+'<p>'+link('Full details & reviews →','product/'+p.id)+'</p>')}
const expiry=read('offerEnd',Date.now()+86400000);keep('offerEnd',expiry);
function clock(){const node=$('#clock');if(node){let t=Math.max(0,Math.floor((expiry-Date.now())/1000));node.textContent=t?'Ends in '+[Math.floor(t/3600),Math.floor(t/60)%60,t%60].map(v=>String(v).padStart(2,'0')).join(':'):'Offer ended.'}if(coupon&&Date.now()>expiry){coupon='';keep('coupon',coupon);if(panel.open&&$('#coupon'))bag();if($('#checkoutTotals'))$('#checkoutTotals').innerHTML=totalLines()}}
setInterval(clock,1000);
document.addEventListener('click',e=>{if(e.target===panel)return close();const a=e.target.closest('a[href^="#"]');if(a){if(a.classList.contains("skip")){e.preventDefault();main.focus();main.scrollIntoView();return}close();if(a.hash.startsWith('#shop')&&!a.dataset.keep)filters={};if(a.hash===location.hash)route();return}const b=e.target.closest('[data-act]');if(!b)return;e.preventDefault();const act=b.dataset.act,id=b.dataset.id,p=get(id);
switch(act){
case 'close':close();break;
case 'menu':show('Shop navigation','<div class="stack">'+link('Shop all gear','shop')+Object.entries(cats).map(([k,v])=>link(v[0],'shop/'+k)).join('')+'</div>');break;
case 'search':show('Search the shop','<form id="search" class="stack"><label>Product, brand or tag<input autofocus required type="search" name="q" placeholder="Try rally, battery or dashcam"></label><button class="btn red">Search gear →</button></form>');break;
case 'maker':filters={brand:[id]};if(location.hash==='#shop')route();else location.hash='shop';break;
case 'contactDemo':show(id,'<p>This is the '+esc(id)+' contact preview for AF Hobby Shop.</p>'+btn('Close','close','','btn light'));break;
case 'prev':case 'next':changeSlide(act==='next'?1:-1);break;
case 'play':paused=!paused;b.textContent=paused?'▷':'Ⅱ';b.setAttribute('aria-label',(paused?'Play':'Pause')+' slideshow');scheduleSlide();break;
case 'railPrev':case 'railNext':moveRail(b,act==='railNext'?1:-1);break;
case 'tab':tab=id;featured();break;
case 'clear':filters={};shop(location.hash.split('/')[1]);break;
case 'brand':filters.brand=id;shop(location.hash.split('/')[1]);break;
case 'quick':quick(p);break;
case 'wishlist':listSaved();break;
case 'save':{const inList=panel.open&&panel.getAttribute('aria-label')==='Your wishlist';saved=saved.includes(p.id)?saved.filter(x=>x!==p.id):[...saved,p.id];keep('saved',saved);document.querySelectorAll('[data-act=save][data-id="'+id+'"]').forEach(el=>{el.classList.toggle('saved',saved.includes(p.id));el.setAttribute('aria-pressed',saved.includes(p.id));if(p.status==='Upcoming'&&el.classList.contains('btn'))el.textContent=saved.includes(p.id)?'Saved to wishlist':'Save upcoming item'});if(inList)listSaved();notify(saved.includes(p.id)?'Saved to wishlist':'Removed from wishlist');break}
case 'toggleCompare':{let removed=compare.includes(p.id);if(!removed&&compare.length>=3){notify('Compare up to three products.');break}compare=removed?compare.filter(x=>x!==p.id):[...compare,p.id];keep('compare',compare);if(panel.open&&panel.getAttribute('aria-label')==='Compare gear')comparison();else if(panel.open)quick(p);else product(p);notify(removed?'Removed from comparison':'Added to comparison');break}
case 'compare':comparison();break;
case 'arrival':arrivalDialog(p);break;
case 'removeAlert':delete alerts[p.id];keep('arrivalAlerts',alerts);syncAlertButtons(p);close();notify('Arrival alert removed');break;
case 'cart':bag();break;
case 'add':case 'plus':case 'minus':cart[id]=(cart[id]||0)+(act==='minus'?-1:1);if(cart[id]<=0)delete cart[id];keep('cart',cart);toolsBar();bag();break;
case 'checkout':close();if(location.hash==='#checkout')checkout();else location.hash='checkout';break;
case 'trackReceipt':tracking();$('#track').elements.namedItem('id').value=id;break;
case 'track':tracking();break;
case 'adminTab':adminTab(id);break;
case 'review':show('Review '+p.name,'<form id="review" data-id="'+p.id+'" class="stack"><label>Display name<input name="name" required maxlength="60"></label><label>Rating<select name="rating">'+options(['5','4','3','2','1'])+'</select></label><label>Your review<textarea required name="text" maxlength="800"></textarea></label><button class="btn red">Save demo review</button></form>');break}
});
document.addEventListener('input',e=>updateFilter(e.target));
document.addEventListener('change',e=>{if(['min','max'].includes(e.target.name))updateFilter(e.target,true)});
document.addEventListener('change',e=>{if(e.target.id==='area'){area=e.target.value;keep('area',area);bag()}if(e.target.name==='zone'&&e.target.form?.id==='checkout'){area=e.target.value;keep('area',area);$('#checkoutTotals').innerHTML=totalLines()}if(e.target.dataset.order){orders.find(o=>o.id===e.target.dataset.order).status=e.target.value;keep('orders',orders);adminTab('Orders')}});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target,d=Object.fromEntries(new FormData(f));if(f.id==='arrivalForm'){const p=get(f.dataset.id);alerts[p.id]=d.email.trim();keep('arrivalAlerts',alerts);syncAlertButtons(p);arrivalDialog(p);return}if(f.id==='search'||f.id==='navSearch'){filters={q:d.q};close();if(location.hash==='#shop')route();else location.hash='shop'}if(f.id==='coupon'){coupon=d.code.trim().toUpperCase()==='HOBBY10'&&Date.now()<expiry?'HOBBY10':'';keep('coupon',coupon);bag();notify(coupon?'Coupon applied':'Coupon invalid or expired')}if(f.id==='checkout'){placeOrder(f,d);return}if(f.id==='track'){const o=orders.find(o=>o.id===d.id.trim().toUpperCase()&&o.phone===d.phone.replace(/\D/g,''));$('#trackResult').innerHTML=o?orderSummary(o):'<p>No matching order on this device. Check the order ID and phone number.</p>'}if(f.id==='review'){reviews.unshift({id:+f.dataset.id,name:d.name,text:d.text,rating:d.rating});keep('reviews',reviews);close();product(get(f.dataset.id));notify('Review saved on this device')}});
window.addEventListener('hashchange',route);route();

function facetValue(p,key){
  if(key==='status' && !['Upcoming','Pre-order','Returning soon'].includes(p.status)) return 'In stock';
  return p[key];
}
function filterPanel(base){
  const cap=Math.max(...base.map(p=>p.price));
  const min=Math.min(filters.min??0,cap), max=Math.min(filters.max??cap,cap);
  const ranges=['min','max'].map(k=>`<input type="range" aria-label="${k} price slider" data-range="${k}" min="0" max="${cap}" value="${k==='min'?min:max}">`).join('');
  const fields=['min','max'].map(k=>`<label>${k==='min'?'Min':'Max'} (৳)<input type="number" name="${k}" min="0" max="${cap}" value="${k==='min'?min:max}"></label>`).join('');
  const facets=[['status','Availability'],['sub','Type'],['brand','Brand'],['color','Colour'],['size','Size']].map(([key,title])=>{
    const choices=[...new Set(base.map(p=>facetValue(p,key)))].map(v=>`<label class="check"><input type="checkbox" name="${key}" value="${esc(v)}" ${filters[key]?.includes(v)?'checked':''}>${key==='brand'?'<span class="miniMark">'+v.slice(0,2).toUpperCase()+'</span>':''}${esc(v)}</label>`).join('');
    return `<details ${key==='status'?'open':''}><summary>${title}</summary><div class="facet">${choices}</div></details>`;
  }).join('');
  return `<aside aria-label="Catalog filters"><form id="filters"><details open><summary>Price range</summary><div class="facet"><div class="tracks" style="--low:${100*min/cap}%;--high:${100*max/cap}%">${ranges}</div><div class="bounds">${fields}</div></div></details>${facets}${btn('Clear filters','clear','','chip')}</form></aside>`;
}
function updateFilter(input,commit=false){
  const form=input.form;
  if(form?.id!=='filters')return;
  const key=input.dataset.range||input.name;
  if(key==='min'||key==='max'){
    const field=form.elements.namedItem(key), cap=Number(field.max), isLow=key==='min';
    const opposite=form.elements.namedItem(isLow?'max':'min').value;
    const other=opposite===''?(isLow?cap:0):Number(opposite);
    const raw=input.value===''?(isLow?0:cap):Number(input.value);
    const value=Math.max(0,Math.min(cap,isLow?Math.min(raw,other):Math.max(raw,other)));
    if(commit||input.dataset.range)field.value=value;
    const slider=form.querySelector('[data-range="'+key+'"]');
    slider.value=value;
    slider.parentElement.style.setProperty(isLow?'--low':'--high',(100*value/cap)+'%');
    filters[key]=value;
  }else filters[key]=input.type==='checkbox'?new FormData(form).getAll(key):input.value;
  results(location.hash.split('/')[1]);
}

const sweepFrames=[
  'polygon(-22% 0%,-22% 0%,0% 100%,0% 100%)',
  'polygon(-22% 0%,100% 0%,122% 100%,0% 100%)',
  'polygon(100% 0%,100% 0%,122% 100%,122% 100%)'
];
const sweeps=new WeakMap();
function sweepImage(card,entering){
  const img=card.querySelector('.sweepAlt');
  if(!img)return;
  const previous=sweeps.get(img);
  const start=previous?getComputedStyle(img).clipPath:sweepFrames[entering?0:1];
  previous?.cancel();
  img.style.clipPath=sweepFrames[entering?1:0];
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const animation=img.animate([{clipPath:start},{clipPath:sweepFrames[entering?1:2]}],{duration:500,easing:'cubic-bezier(.22,.68,.23,1)'});
  sweeps.set(img,animation);
  animation.onfinish=()=>sweeps.delete(img);
}
for(const event of ['pointerover','pointerout']){
  document.addEventListener(event,e=>{
    if(e.pointerType==='touch')return;
    const entering=event==='pointerover';
    const card=e.target.closest('.card,.category');
    if(card&&!card.contains(e.relatedTarget))sweepImage(card,entering);
    const button=e.target.closest('button,.btn,.chip,.secondary');
    if(!button||button.contains(e.relatedTarget))return;
    if(entering){
      const box=button.getBoundingClientRect(),x=e.clientX-box.left,y=e.clientY-box.top;
      const radius=Math.hypot(Math.max(x,box.width-x),Math.max(y,box.height-y));
      button.style.setProperty('--x',x+'px');button.style.setProperty('--y',y+'px');
      button.style.setProperty('--diameter',2*radius+4+'px');
    }
    button.classList.toggle('wet',entering);
  });
}

document.addEventListener('visibilitychange',scheduleSlide);
panel.addEventListener('close',scheduleSlide);
window.addEventListener('resize',()=>document.querySelectorAll('.rail').forEach(syncRailButtons));

document.addEventListener('input',e=>{
  const field=e.target;
  if(field.form?.id==='checkout' && ['name','address','phone'].includes(field.name)){
    field.setCustomValidity('');deliveryDraft[field.name]=field.value;
  }
});
panel.addEventListener('close',()=>{if(location.hash==='#checkout')checkout()});
