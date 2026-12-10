(()=>{
  const $=id=>document.getElementById(id);
  const money=n=>"Rs "+Number(n||0).toLocaleString("en-PK");
  const SUPABASE_URL="https://tbdndycozgarpbzwheqr.supabase.co";
  const SUPABASE_KEY="sb_publishable_wu9tnlvmjsJZPitAf5pQ6A_HUcqYc4x";
  let cart=[];
  try {
    const intent=JSON.parse(localStorage.getItem("tvCheckoutIntent")||"null");
    const bag=JSON.parse(localStorage.getItem("tvBag")||"[]");
    cart=(Array.isArray(intent)&&intent.length?intent:(Array.isArray(bag)?bag:[]))
      .filter(x=>x&&x.name&&Number(x.qty)>0)
      .map(x=>({...x,qty:Math.max(1,Math.min(99,Number(x.qty)||1)),price:Number(x.price)||0}));
  } catch(e) { cart=[]; }

  if(!cart.length){
    $("empty").hidden=false;
    $("checkout-grid").hidden=true;
    return;
  }

  const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  let ready=false,db=null,liveProducts=[],deliveryRate=400,freeThreshold=5000;
  function renderSummary(useLivePrices){
    const rows=cart.map(item=>{
      const product=useLivePrices?liveProducts.find(p=>p.name===item.name):null;
      const price=product?Number(product.price_pkr):Number(item.price||0);
      return {...item,price};
    });
    const bundleTotal=item=>item.productDemoOffer?(Math.floor(item.qty/3)*3900+(item.qty%3===2?2700:item.qty%3===1?item.price:0)):item.price*item.qty;
    const subtotal=rows.reduce((sum,item)=>sum+bundleTotal(item),0);
    const units=rows.reduce((sum,item)=>sum+item.qty,0);
    const delivery=subtotal>freeThreshold?0:deliveryRate*units;
    $("items").innerHTML=rows.map(item=>'<div class="checkout-item"><b>'+esc(item.name)+'</b><small>Qty '+item.qty+' · '+money(bundleTotal(item))+(item.productDemoOffer&&item.qty>1?' bundle offer applied':'')+'</small></div>').join("");
    $("subtotal").textContent=money(subtotal);
    $("delivery-fee").textContent=delivery===0?"FREE":money(delivery);
    $("total").textContent=money(subtotal+delivery);
    $("delivery-rule").textContent=delivery===0
      ?"Free delivery applied: product subtotal is above "+money(freeThreshold)+"."
      :money(deliveryRate)+" per item ("+units+" item"+(units===1?"":"s")+") · Free delivery above "+money(freeThreshold)+".";
  }

  // Show the delivery amount immediately from the bag; replace it with database prices once verified.
  renderSummary(false);

  if(!window.supabase){
    showError("Checkout connection could not load. Refresh the page and try again.");
    return;
  }
  db=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);

  function showError(message){
    $("notice").textContent=message;
    $("notice").classList.add("show");
    $("checkout-submit").disabled=true;
    $("checkout-submit").textContent="PRODUCT NOT READY";
  }

  async function init(){
    const {data:settingRows}=await db.from("store_settings").select("setting_key,setting_value");
    const settings=Object.fromEntries((settingRows||[]).map(x=>[x.setting_key,x.setting_value]));
    deliveryRate=Number(settings.delivery_fee_per_item?.amount??400);
    freeThreshold=Number(settings.free_delivery_threshold?.amount??5000);
    renderSummary(false);
    const {data,error}=await db.from("products")
      .select("id,name,price_pkr,stock_qty,active,is_demo_offer,bundle_price_2,bundle_price_3")
      .eq("active",true);
    if(error) throw new Error("Products could not be loaded: "+error.message);
    liveProducts=data||[];
    for(const item of cart){
      const product=liveProducts.find(p=>p.name===item.name);
      if(!product) throw new Error('"'+item.name+'" abhi live product catalogue mein publish nahi hai. Admin panel mein product add/publish karne ke baad order place ho sakega.');
      if(Number(product.stock_qty)<item.qty) throw new Error(item.name+" ka stock available nahi. Available quantity: "+Number(product.stock_qty)+".");
      item.price=Number(product.price_pkr); item.productDemoOffer=Boolean(product.is_demo_offer);
    }
    renderSummary(true);
    ready=true;
    $("checkout-submit").disabled=false;
    $("checkout-submit").textContent="PLACE CASH ON DELIVERY ORDER →";
    $("notice").classList.remove("show");
  }

  init().catch(error=>showError(error.message||"Products are not ready for checkout."));

  $("order-form").addEventListener("submit",async event=>{
    event.preventDefault();
    if(!event.currentTarget.reportValidity()||!ready) return;
    const form=new FormData(event.currentTarget);
    const button=$("checkout-submit");
    button.disabled=true;
    button.textContent="PLACING YOUR ORDER…";
    $("notice").classList.remove("show");
    try{
      const {data,error}=await db.rpc("place_order",{
        p_customer_name:String(form.get("name")||"").trim(),
        p_email:String(form.get("email")||"").trim(),
        p_phone:String(form.get("phone")||"").trim(),
        p_shipping_address:String(form.get("address")||"").trim(),
        p_city:String(form.get("city")||"").trim(),
        p_province:String(form.get("province")||"").trim(),
        p_items:cart.map(item=>({name:item.name,quantity:item.qty}))
      });
      if(error) throw error;
      if(!data||!data.order_number) throw new Error("Order response incomplete. Please contact TECH VAULT before trying again.");
      $("notice").textContent="ORDER CONFIRMED · "+data.order_number+" | Subtotal: "+money(data.subtotal)+" | Delivery: "+(Number(data.delivery_fee)===0?"FREE":money(data.delivery_fee))+" | Total: "+money(data.total)+" | Payment: Cash on Delivery. TECH VAULT team will contact you to confirm your parcel.";
      $("notice").classList.add("show");
      $("notice").style.background="#eaf7ef";
      $("notice").style.borderColor="#b8e2c5";
      $("notice").style.color="#185b32";
      button.textContent="ORDER PLACED ✓";
      localStorage.removeItem("tvCheckoutIntent");
      localStorage.removeItem("tvBag");
      $("order-form").reset();
      $("order-form").querySelectorAll("input,textarea,select,button").forEach(control=>control.disabled=true);
      $("items").innerHTML='<div class="checkout-item"><b>Order '+esc(data.order_number)+'</b><small>Successfully saved in TECH VAULT order system</small></div>';
    }catch(error){
      $("notice").textContent=error.message||"Order could not be placed. Please check your details and try again.";
      $("notice").classList.add("show");
      button.disabled=false;
      button.textContent="TRY AGAIN →";
    }
  });
})();