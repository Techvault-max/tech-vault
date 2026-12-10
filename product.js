(()=>{
 const $=id=>document.getElementById(id),money=n=>"Rs "+Number(n||0).toLocaleString("en-PK");
 const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const id=new URLSearchParams(location.search).get("id");
 const SUPABASE_URL="https://tbdndycozgarpbzwheqr.supabase.co",SUPABASE_KEY="sb_publishable_wu9tnlvmjsJZPitAf5pQ6A_HUcqYc4x";
 let product=null,related=[],qty=1;
 function unavailable(){document.title="Product unavailable — TECH VAULT";$("name").textContent="Product unavailable";$("desc").textContent="This product may have been unpublished or is no longer available.";["add","buy","mobile-add"].forEach(x=>$(x).disabled=true);$("price").textContent="—"}
 function renderRelated(){ $("related").innerHTML=related.filter(x=>x.id!==product.id).slice(0,4).map(x=>'<a class="related-card" href="product.html?id='+encodeURIComponent(x.id)+'"><div class="related-photo"><img src="'+esc(x.image_url||"")+'" alt="'+esc(x.name)+'"></div><div><small>'+esc(x.category)+'</small><b>'+esc(x.name)+'</b><strong>'+money(x.price_pkr)+'</strong></div><span>↗</span></a>').join("")}
 function updateQty(){$("count").textContent=qty}
 function add(go,unitPrice=Number(product.price_pkr),quantity=qty){let bag=[];try{bag=JSON.parse(localStorage.getItem("tvBag")||"[]")}catch(e){}const found=bag.find(x=>x.id===product.id&&Number(x.price)===Number(unitPrice));if(found)found.qty=Math.min(99,Number(found.qty)+quantity);else bag.push({id:product.id,name:product.name,price:Number(unitPrice),qty:quantity});localStorage.setItem("tvBag",JSON.stringify(bag));$("cart-note").textContent=quantity+" × "+product.name+" added to your bag."}
 async function init(){
  if(!id||!window.supabase)return unavailable();
  const db=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
  const {data,error}=await db.from("products").select("*").eq("id",id).eq("active",true).maybeSingle();
  if(error||!data)return unavailable();product=data;
  const {data:all}=await db.from("products").select("id,name,category,price_pkr,image_url,stock_qty").eq("active",true).gt("stock_qty",0).order("created_at",{ascending:false});
  related=all||[];
  document.title=product.name+" — TECH VAULT";const gallery=[product.image_url,...(Array.isArray(product.gallery_urls)?product.gallery_urls:[])].filter((url,index,array)=>url&&array.indexOf(url)===index);$("photo").src=gallery[0]||"";$("photo").alt=product.name;const thumbs=$("product-thumbnails");if(thumbs&&gallery.length>1){thumbs.innerHTML=gallery.map((url,index)=>'<button type="button" class="product-thumb'+(index===0?' active':'')+'" aria-label="View product photo '+(index+1)+'" data-photo="'+esc(url)+'"><img src="'+esc(url)+'" alt=""></button>').join("");thumbs.querySelectorAll("button[data-photo]").forEach(button=>button.addEventListener("click",()=>{thumbs.querySelectorAll(".product-thumb").forEach(x=>x.classList.remove("active"));button.classList.add("active");$("photo").src=button.dataset.photo;$("gallery").classList.remove("is-zoomed")}))}else if(thumbs)thumbs.hidden=true;
  $("name").textContent=product.name;$("crumb").textContent=product.name;$("category").textContent=String(product.category||"TECH").toUpperCase();
  $("desc").textContent=product.description||"TWS in-ear earbuds with digital battery display."; $("price").textContent=money(product.price_pkr);
  if(product.is_demo_offer){$("old-price").textContent=money(product.original_price_pkr||2000);$("discount-tag").textContent=Math.round((1-Number(product.price_pkr)/Number(product.original_price_pkr||2000))*100)+"% OFF";$("sample-rating").hidden=false;$("bundle-offers").hidden=false;}
  else {$("old-price").hidden=true;$("discount-tag").hidden=true;$("sample-rating").hidden=true;$("bundle-offers").hidden=true;}
  if(product.is_demo_offer){
   const offer=document.createElement("div");offer.className="tv-bundle-offers";
   offer.innerHTML='<div class="tv-offer-head"><b>اپنی آفر منتخب کریں</b><span>25% OFF · SAMPLE DEAL</span></div><div class="tv-offer-row"><b>1 Pair</b><strong>Rs. 1,500</strong><button data-qty="1" data-total="1500">BUY NOW</button></div><div class="tv-offer-row"><b>2 Pairs</b><strong>Rs. 2,700 <small>Save Rs. 300</small></strong><button data-qty="2" data-total="2700">CHOOSE OFFER</button></div><div class="tv-offer-row"><b>3 Pairs</b><strong>Rs. 3,900 <small>Save Rs. 600</small></strong><button data-qty="3" data-total="3900">CHOOSE OFFER</button></div><p>Cash on Delivery · Pakistan-wide delivery</p><small class="tv-demo-label">SAMPLE PRICES — UPDATE BEFORE LIVE SALE</small>';
   $("bundle-offers").replaceWith(offer);offer.querySelectorAll("button[data-qty]").forEach(btn=>btn.addEventListener("click",()=>{const q=Number(btn.dataset.qty),total=Number(btn.dataset.total);qty=q;updateQty();$("cart-note").textContent=q+" pairs selected · Rs "+total.toLocaleString("en-PK")+" total.";localStorage.setItem("tvCheckoutIntent",JSON.stringify([{id:product.id,name:product.name,price:total/q,qty:q}]));location.href="checkout.html";}));
  }
  $("spec-category").textContent=product.category||"—";$("spec-name").textContent=product.name;$("mobile-name").textContent=product.name;$("mobile-price").textContent=money(product.price_pkr);
  if(Number(product.stock_qty)<=0){$("cart-note").textContent="Currently out of stock.";["add","buy","mobile-add"].forEach(x=>$(x).disabled=true)}
  renderRelated();
 }
 $("minus").onclick=()=>{qty=Math.max(1,qty-1);updateQty()};$("plus").onclick=()=>{qty=Math.min(99,qty+1);updateQty()};
 $("add").onclick=()=>product&&add(false);$("mobile-add").onclick=()=>product&&add(false);
 $("buy").onclick=()=>{if(!product)return;localStorage.setItem("tvCheckoutIntent",JSON.stringify([{id:product.id,name:product.name,price:Number(product.price_pkr),qty}]));location.href="checkout.html"};
 $("zoom").onclick=()=>{$("gallery").classList.toggle("is-zoomed");$("zoom").textContent=$("gallery").classList.contains("is-zoomed")?"−":"⌕"};
 init();
})();