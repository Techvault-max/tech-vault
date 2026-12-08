/* Configure the public Supabase project URL and anon key here after creating your project.
   The anon key is designed for browser use; protect every table with the RLS policies in supabase-schema.sql.
   Never put a service_role key or database password in this file. */
const SUPABASE_URL="https://tbdndycozgarpbzwheqr.supabase.co";
const SUPABASE_ANON_KEY="sb_publishable_wu9tnlvmjsJZPitAf5pQ6A_HUcqYc4x";
const $=id=>document.getElementById(id), money=n=>"Rs "+Number(n||0).toLocaleString("en-PK");
let db=null,products=[],orders=[],customers=[],settings={};
const configured=()=>SUPABASE_URL.startsWith("https://")&&!SUPABASE_URL.includes("YOUR_")&&SUPABASE_ANON_KEY.length>30&&!SUPABASE_ANON_KEY.includes("YOUR_");
function msg(t){$("login-message").textContent=t}
function table(rows,heads){if(!rows.length)return '<div class="empty">No records yet.</div>';return '<div class="table-wrap"><table><thead><tr>'+heads.map(h=>'<th>'+h+'</th>').join("")+'</tr></thead><tbody>'+rows.join("")+'</tbody></table></div>'}
function setView(name){document.querySelectorAll(".view").forEach(v=>v.hidden=v.id!=="view-"+name);document.querySelectorAll(".nav").forEach(b=>b.classList.toggle("active",b.dataset.view===name));$("heading").textContent=name[0].toUpperCase()+name.slice(1)}
async function loadAll(){if(!db)return;const [p,o,c,s]=await Promise.all([db.from("products").select("*").order("created_at",{ascending:false}),db.from("orders").select("*").order("created_at",{ascending:false}),db.from("customers").select("*").order("created_at",{ascending:false}),db.from("store_settings").select("*")]);for(const r of [p,o,c,s])if(r.error)throw r.error;products=p.data||[];orders=o.data||[];customers=c.data||[];settings=Object.fromEntries((s.data||[]).map(x=>[x.setting_key,x.setting_value]));render();renderSettings();await loadAnalytics()}
function render(){const paid=orders.filter(o=>["paid","delivered"].includes(o.status)).reduce((s,o)=>s+Number(o.total||0),0);$("stat-orders").textContent=orders.length;$("stat-products").textContent=products.length;$("stat-stock").textContent=products.filter(p=>Number(p.stock_qty)<=5).length;$("stat-revenue").textContent=money(paid);
const orderRows=orders.slice(0,8).map(o=>'<tr><td><strong>#'+esc(o.order_number||o.id.slice(0,8))+'</strong></td><td>'+esc(o.customer_name||"—")+'</td><td>'+money(o.total)+'</td><td>'+money(o.delivery_fee||0)+'</td><td><span class="status">'+esc(o.status)+'</span></td><td>'+new Date(o.created_at).toLocaleDateString()+'</td></tr>');
$("recent-orders").innerHTML=table(orderRows,["ORDER","CUSTOMER","TOTAL","DELIVERY","STATUS","DATE"]);
$("products-table").innerHTML=table(products.map(p=>'<tr><td><strong>'+esc(p.name)+'</strong></td><td>'+esc(p.category)+'</td><td>'+money(p.price_pkr)+'</td><td>'+Number(p.stock_qty)+'</td><td><button class="table-action" data-edit="'+p.id+'">Edit</button> · <button class="table-action" data-delete="'+p.id+'">Delete</button></td></tr>'),["PRODUCT","CATEGORY","PRICE","STOCK","ACTIONS"]);
$("orders-table").innerHTML=table(orders.map(o=>'<tr><td><strong>#'+esc(o.order_number||o.id.slice(0,8))+'</strong></td><td>'+esc(o.customer_name||"—")+'</td><td>'+esc(o.phone||"—")+'</td><td>'+money(o.total)+'</td><td>'+money(o.delivery_fee||0)+'</td><td><select data-status="'+o.id+'">'+["pending","confirmed","processing","shipped","delivered","cancelled"].map(s=>'<option '+(o.status===s?'selected':'')+'>'+s+'</option>').join("")+'</select></td><td>'+new Date(o.created_at).toLocaleDateString()+'</td></tr>'),["ORDER","CUSTOMER","PHONE","TOTAL","DELIVERY","STATUS","DATE"]);
$("customers-table").innerHTML=table(customers.map(c=>'<tr><td><strong>'+esc(c.full_name||"—")+'</strong></td><td>'+esc(c.email||"—")+'</td><td>'+esc(c.phone||"—")+'</td><td>'+new Date(c.created_at).toLocaleDateString()+'</td></tr>'),["CUSTOMER","EMAIL","PHONE","ADDED"]);
$("inventory-table").innerHTML=table(products.map(p=>'<tr><td><strong>'+esc(p.name)+'</strong></td><td>'+Number(p.stock_qty)+'</td><td><span class="status">'+(Number(p.stock_qty)<=5?"Low stock":"In stock")+'</span></td></tr>'),["PRODUCT","AVAILABLE","STATUS"])}
function metricList(el,items){$(el).innerHTML=items.length?'<div class="metric-list">'+items.map(x=>'<div><span>'+esc(x.name)+'</span><b>'+x.count+'</b></div>').join("")+'</div>':'<div class="empty">No data yet.</div>'}
async function loadAnalytics(){if(!db)return;const since=new Date(Date.now()-30*86400000).toISOString();const {data,error}=await db.from("analytics_events").select("event_name,visitor_id,session_id,product_id,product_name,device_type,referrer,source,created_at").gte("created_at",since).order("created_at",{ascending:false}).limit(10000);if(error){$("analytics-updated").textContent="Analytics setup needed";["a-visitors","a-views","a-product-views","a-cart","a-clicks","a-checkout","a-sessions","a-cart-rate"].forEach(id=>$(id).textContent="—");return}const rows=data||[],count=n=>rows.filter(x=>x.event_name===n).length,visitors=new Set(rows.map(x=>x.visitor_id)).size,sessions=new Set(rows.map(x=>x.session_id)).size,cartSessions=new Set(rows.filter(x=>x.event_name==="add_to_cart").map(x=>x.session_id)).size;$("a-visitors").textContent=visitors;$("a-views").textContent=count("page_view");$("a-product-views").textContent=count("product_view");$("a-cart").textContent=count("add_to_cart");$("a-clicks").textContent=count("product_click");$("a-checkout").textContent=count("begin_checkout");$("a-sessions").textContent=sessions;$("a-cart-rate").textContent=(sessions?(cartSessions/sessions*100):0).toFixed(1)+"%";$("analytics-updated").textContent="Updated "+new Date().toLocaleTimeString();
const group=(filter,key)=>{const m={};rows.filter(filter).forEach(x=>{const k=key(x)||"Unknown";m[k]=(m[k]||0)+1});return Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,7).map(([name,count])=>({name,count}))};
metricList("top-viewed",group(x=>x.event_name==="product_view",x=>x.product_name||("Product #"+x.product_id)));metricList("top-cart",group(x=>x.event_name==="add_to_cart",x=>x.product_name||("Product #"+x.product_id)));metricList("traffic-sources",group(x=>x.event_name==="page_view",x=>x.source||(x.referrer?(()=>{try{return new URL(x.referrer).hostname}catch(e){return "Referral"}})():"Direct")));metricList("traffic-devices",group(x=>x.event_name==="page_view",x=>x.device_type));
}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
async function boot(){if(!configured()){$("connection").textContent="● Setup required";msg("Add your Supabase URL and anon key in admin.js, then apply the SQL setup file.");return}db=window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY);$("connection").textContent="● Connecting";const {data:{session}}=await db.auth.getSession();if(session)showDashboard(session);db.auth.onAuthStateChange((_event,session)=>session?showDashboard(session):showLogin());$("login-form").onsubmit=async e=>{e.preventDefault();msg("Signing in…");const {error}=await db.auth.signInWithPassword({email:$("email").value,password:$("password").value});msg(error?error.message:"")}}
function showLogin(){$("login-panel").hidden=false;$("dashboard").hidden=true;$("logout").hidden=true;$("admin-email").textContent=""}
async function showDashboard(session){$("login-panel").hidden=true;$("dashboard").hidden=false;$("logout").hidden=false;$("admin-email").textContent=session.user.email;try{await loadAll();$("connection").textContent="● Database connected"}catch(e){$("connection").textContent="● Database error";alert("Could not load store data: "+e.message)}}
document.querySelectorAll(".nav").forEach(b=>b.onclick=()=>{setView(b.dataset.view);if(b.dataset.view==="analytics")loadAnalytics()});document.querySelectorAll("[data-goto]").forEach(b=>b.onclick=()=>setView(b.dataset.goto));$("refresh").onclick=()=>loadAll().catch(e=>alert(e.message));$("logout").onclick=()=>db?.auth.signOut();
$("new-product").onclick=()=>{$("product-form").hidden=false;$("product-form").reset();$("product-id").value="";setView("products")};$("cancel-product").onclick=()=>$("product-form").hidden=true;
$("product-form").onsubmit=async e=>{
 e.preventDefault();const id=$("product-id").value,button=e.currentTarget.querySelector('button[type="submit"]');button.disabled=true;button.textContent="Saving…";
 try{
  let imageUrl=$("p-image").value.trim()||null;const file=$("p-image-file").files[0];
  if(file){
   if(file.size>5*1024*1024)throw new Error("Image must be 5 MB or smaller.");
   if(!["image/jpeg","image/png","image/webp"].includes(file.type))throw new Error("Use JPG, PNG or WebP image.");
   const safe=file.name.toLowerCase().replace(/[^a-z0-9.-]+/g,"-"),path=Date.now()+"-"+safe;
   const {error:uploadError}=await db.storage.from("product-images").upload(path,file,{cacheControl:"3600",upsert:false,contentType:file.type});
   if(uploadError)throw uploadError;imageUrl=db.storage.from("product-images").getPublicUrl(path).data.publicUrl;
  }
  const row={name:$("p-name").value.trim(),category:$("p-category").value.trim(),price_pkr:Number($("p-price").value),stock_qty:Number($("p-stock").value),image_url:imageUrl,description:$("p-description").value.trim(),active:$("p-active").checked};
  const q=id?db.from("products").update(row).eq("id",id):db.from("products").insert(row);const {error}=await q;if(error)throw error;
  $("product-form").hidden=true;$("p-image-file").value="";await loadAll();
 }catch(error){alert("Product could not be saved: "+error.message)}
 button.disabled=false;button.textContent="Save product";
};
$("products-table").onclick=async e=>{const id=e.target.dataset.edit,del=e.target.dataset.delete;if(id){const p=products.find(x=>x.id===id);$("product-id").value=p.id;$("p-name").value=p.name;$("p-category").value=p.category;$("p-price").value=p.price_pkr;$("p-stock").value=p.stock_qty;$("p-image").value=p.image_url||"";$("p-description").value=p.description||"";$("p-active").checked=p.active!==false;$("product-form").hidden=false;window.scrollTo({top:0,behavior:"smooth"})}if(del&&confirm("Delete this product?")){const {error}=await db.from("products").delete().eq("id",del);if(error)alert(error.message);else await loadAll()}};
$("orders-table").onchange=async e=>{const id=e.target.dataset.status;if(!id)return;const {error}=await db.from("orders").update({status:e.target.value,updated_at:new Date().toISOString()}).eq("id",id);if(error)alert(error.message);else await loadAll()};

function settingText(key,fallback=""){const v=settings[key];return typeof v==="string"?v:fallback}
function settingAmount(key,fallback){const v=settings[key];return Number(v&&v.amount!==undefined?v.amount:fallback)}
function renderSettings(){
 $("s-store-name").value=settingText("store_name","TECH VAULT");
 $("s-announcement").value=settingText("announcement","");
 $("s-hero-title").value=settingText("hero_title","");
 $("s-hero-subtitle").value=settingText("hero_subtitle","");
 $("s-hero-image").value=settingText("hero_image_url","");
 $("s-promo-title").value=settingText("promo_title","");
 $("s-promo-subtitle").value=settingText("promo_subtitle","");
 $("s-delivery").value=settingAmount("delivery_fee_per_item",400);
 $("s-free-threshold").value=settingAmount("free_delivery_threshold",5000);
 $("s-phone").value=settingText("support_phone","");
 $("s-email").value=settingText("support_email","");
 $("s-instagram").value=settingText("instagram_url","");
 $("s-facebook").value=settingText("facebook_url","");
 $("s-shipping").value=settingText("shipping_policy","");
 $("s-returns").value=settingText("return_policy","");
}
$("settings-form").onsubmit=async e=>{
 e.preventDefault();const b=e.currentTarget.querySelector('button[type="submit"]'),m=$("settings-message");b.disabled=true;b.textContent="Saving…";m.textContent="";
 const entries={
  store_name:$("s-store-name").value.trim(),announcement:$("s-announcement").value.trim(),
  hero_title:$("s-hero-title").value.trim(),hero_subtitle:$("s-hero-subtitle").value.trim(),
  hero_image_url:$("s-hero-image").value.trim(),promo_title:$("s-promo-title").value.trim(),promo_subtitle:$("s-promo-subtitle").value.trim(),
  delivery_fee_per_item:{amount:Number($("s-delivery").value)},
  free_delivery_threshold:{amount:Number($("s-free-threshold").value)},
  support_phone:$("s-phone").value.trim(),support_email:$("s-email").value.trim(),
  instagram_url:$("s-instagram").value.trim(),facebook_url:$("s-facebook").value.trim(),
  shipping_policy:$("s-shipping").value.trim(),return_policy:$("s-returns").value.trim()
 };
 try{
  const payload=Object.entries(entries).map(([setting_key,value])=>({setting_key,setting_value:value,updated_at:new Date().toISOString()}));
  const {error}=await db.from("store_settings").upsert(payload,{onConflict:"setting_key"});if(error)throw error;
  settings=Object.fromEntries(Object.entries(entries));m.textContent="Saved. Your store settings are updated.";
 }catch(err){m.textContent="Could not save: "+err.message}
 b.disabled=false;b.textContent="Save store settings";
};

boot();