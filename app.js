const SUPABASE_URL="https://tbdndycozgarpbzwheqr.supabase.co";
const SUPABASE_KEY="sb_publishable_wu9tnlvmjsJZPitAf5pQ6A_HUcqYc4x";
const root=document.getElementById("products");
let items=[];
const money=n=>"Rs "+Number(n||0).toLocaleString("en-PK");
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function show(list){
 if(!root)return;
 root.innerHTML=list.length?list.map(p=>'<article class="card"><a href="product.html?id='+encodeURIComponent(p.id)+'"><img class="photo" src="'+esc(p.image_url||"")+'" alt="'+esc(p.name)+'" loading="lazy" onerror="this.style.visibility=\'hidden\'"><div class="info"><small>'+esc(p.category)+' / TECH VAULT EDIT</small><h3>'+esc(p.name)+'</h3><div class="price">'+money(p.price_pkr)+(p.is_demo_offer?'<small class="card-old-price"><s>'+money(p.compare_at_price_pkr||2000)+'</s> <b>25% OFF · DEMO</b></small>':'')+'</div></div></a></article>').join(""):'<div class="empty-catalogue">No products are published yet. Please check back soon.</div>';
}
function matchesCategory(product,category){
 if(category==="All")return true;
 const c=String(product.category||"").toLowerCase(),f=category.toLowerCase();
 return c===f || (f==="audio"&&/(audio|earbud|headphone)/.test(c)) || (f==="wearables"&&/(wearable|watch|band)/.test(c)) || (f==="accessories"&&/(accessor|stand|cable)/.test(c)) || (f==="power"&&/(power|charg|bank)/.test(c));
}
async function loadStore(){
 try{
  const db=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
  const [{data:products,error},{data:settings}]=await Promise.all([
   db.from("products").select("id,name,category,price_pkr,compare_at_price_pkr,is_demo_offer,image_url,description,stock_qty").eq("active",true).gt("stock_qty",0).order("created_at",{ascending:false}),
   db.from("store_settings").select("setting_key,setting_value")
  ]);
  if(error)throw error;items=products||[];show(items);
  // Turn the hero carousel into product-led promotional posters using live catalogue images and prices.
  if(items.length){
   const posterSlides=[...document.querySelectorAll(".hero-slide")];
   posterSlides.forEach((slide,index)=>{
    const product=items[index%items.length];
    const img=slide.querySelector("img");
    if(img){img.src=product.image_url||img.src;img.alt=product.name||"TECH VAULT featured product"}
    const tag=slide.querySelector(".slide-tag");
    if(tag)tag.textContent="TECH VAULT  /  FEATURED DEAL";
    const title=slide.querySelector("b");
    if(title)title.innerHTML=esc(product.name||"Featured tech")+'<br><span class="poster-price">'+money(product.price_pkr)+'</span>';
    slide.classList.add("product-poster");
    slide.setAttribute("role","link");
    slide.setAttribute("tabindex","0");
    slide.setAttribute("aria-label","View "+String(product.name||"featured product"));
    slide.onclick=()=>{window.location.href="product.html?id="+encodeURIComponent(product.id)};
    slide.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();slide.click()}};
    let badge=slide.querySelector(".poster-badge");
    if(!badge){badge=document.createElement("span");badge.className="poster-badge";slide.appendChild(badge)}
    badge.textContent="SPECIAL PICK";
    let action=slide.querySelector(".poster-action");
    if(!action){action=document.createElement("span");action.className="poster-action";slide.appendChild(action)}
    action.textContent="SHOP NOW  ↗";
   });
  }
  const cfg=Object.fromEntries((settings||[]).map(x=>[x.setting_key,x.setting_value]));
  const announcement=cfg.announcement,heroTitle=cfg.hero_title,heroSubtitle=cfg.hero_subtitle;
  if(typeof announcement==="string"&&announcement)document.querySelector(".topline").textContent=announcement;
  if(typeof heroTitle==="string"&&heroTitle)document.querySelector(".hero h1").textContent=heroTitle;
  if(typeof heroSubtitle==="string"&&heroSubtitle)document.querySelector(".hero-copy>p").textContent=heroSubtitle;
  if(typeof cfg.hero_image_url==="string"&&cfg.hero_image_url){const heroImage=document.querySelector(".hero-slide.active img");if(heroImage)heroImage.src=cfg.hero_image_url}
  if(typeof cfg.promo_title==="string"&&cfg.promo_title)document.querySelector(".promo h2").textContent=cfg.promo_title;
  if(typeof cfg.promo_subtitle==="string"&&cfg.promo_subtitle)document.querySelector(".promo p").textContent=cfg.promo_subtitle;

  const storeName=cfg.store_name;
  if(typeof storeName==="string"&&storeName){document.title=storeName+" — Upgrade Your Everyday Tech";document.querySelectorAll(".logo").forEach(el=>{const bits=storeName.trim().split(/\\s+/);el.innerHTML=esc(bits.shift())+(bits.length?" <span>"+esc(bits.join(" "))+"</span>":"")})}
  const contact=document.getElementById("store-contact");
  if(contact){
   const parts=[];
   if(typeof cfg.support_phone==="string"&&cfg.support_phone)parts.push('<a href="tel:'+encodeURIComponent(cfg.support_phone)+'">Call: '+esc(cfg.support_phone)+'</a>');
   if(typeof cfg.support_email==="string"&&cfg.support_email)parts.push('<a href="mailto:'+encodeURIComponent(cfg.support_email)+'">'+esc(cfg.support_email)+'</a>');
   if(typeof cfg.instagram_url==="string"&&cfg.instagram_url)parts.push('<a href="'+esc(cfg.instagram_url)+'" target="_blank" rel="noopener">Instagram ↗</a>');
   if(typeof cfg.facebook_url==="string"&&cfg.facebook_url)parts.push('<a href="'+esc(cfg.facebook_url)+'" target="_blank" rel="noopener">Facebook ↗</a>');
   contact.innerHTML=parts.join(' · ');
  }
  const deliveryCopy=document.querySelector(".delivery p");
  if(deliveryCopy&&typeof cfg.shipping_policy==="string"&&cfg.shipping_policy)deliveryCopy.textContent=cfg.shipping_policy;

 }catch(error){root.innerHTML='<div class="empty-catalogue">Store catalogue is temporarily unavailable. Please refresh shortly.</div>';console.error(error)}
}
document.querySelectorAll("[data-filter]").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll("[data-filter]").forEach(x=>x.classList.remove("active"));b.classList.add("active");show(items.filter(p=>matchesCategory(p,b.dataset.filter)))}));
document.querySelectorAll("[data-cat]").forEach(b=>b.addEventListener("click",()=>{const cat=b.dataset.cat;document.querySelectorAll("[data-filter]").forEach(x=>x.classList.toggle("active",x.dataset.filter===cat));show(items.filter(p=>matchesCategory(p,cat)));document.getElementById("shop").scrollIntoView()}));
loadStore();
/* Hero carousel: auto-advance, arrows, dots and touch swipe */
(()=>{const slides=[...document.querySelectorAll(".hero-slide")],dots=[...document.querySelectorAll("[data-slide]")],count=document.getElementById("heroCount");if(!slides.length)return;let current=0,timer;function go(n){current=(n+slides.length)%slides.length;slides.forEach((s,i)=>s.classList.toggle("active",i===current));dots.forEach((d,i)=>d.classList.toggle("active",i===current));count.textContent=String(current+1).padStart(2,"0")+" / 04"}function reset(){clearInterval(timer);timer=setInterval(()=>go(current+1),5200)}document.getElementById("heroPrev").onclick=()=>{go(current-1);reset()};document.getElementById("heroNext").onclick=()=>{go(current+1);reset()};dots.forEach(d=>d.onclick=()=>{go(Number(d.dataset.slide));reset()});let sx=0;const slider=document.getElementById("heroSlider");slider.addEventListener("touchstart",e=>sx=e.touches[0].clientX,{passive:true});slider.addEventListener("touchend",e=>{const dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>45){go(current+(dx<0?1:-1));reset()}},{passive:true});go(0);reset()})();