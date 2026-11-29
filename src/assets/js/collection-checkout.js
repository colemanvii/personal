/* Collection 001: only explicitly approved, stocked listings may enter checkout.
 * Preserve inquiry fallback; never change an edition or stock here. */
import {fetchProducts, formatMoney, storefront} from "./storefront.js";
const dialog=document.querySelector("#art-detail");
const approved=new Map([["dooley","gid://shopify/ProductVariant/47283286704285"]]);
const products=new Map();
let loading=true, busy=false;
function render(){
  if(!dialog.open)return;
  const handle=dialog.dataset.shopHandle;
  const caption=dialog.querySelector(".detail-caption .caption-right");
  if(!caption||!approved.has(handle))return;
  caption.querySelector(".purchase-button")?.remove();
  caption.querySelector(".checkout-status")?.remove();
  const product=products.get(handle);
  const variant=product?.variants?.nodes?.find(v=>v.id===approved.get(handle)&&v.availableForSale);
  if(!product?.availableForSale||!variant)return;
  const price=caption.querySelector("span");
  if(price){price.textContent=formatMoney(variant.price);price.classList.add("live-price")}
  const button=document.createElement("button");
  button.type="button";button.className="purchase-button";button.textContent="Purchase";button.disabled=busy;
  const status=document.createElement("span");status.className="checkout-status";status.setAttribute("role","status");
  button.addEventListener("click",async()=>{
    if(busy)return;busy=true;button.disabled=true;button.textContent="Opening checkout…";
    try{
      const refreshed=(await fetchProducts([handle])).get(handle);
      const fresh=refreshed?.variants?.nodes?.find(v=>v.id===approved.get(handle)&&v.availableForSale);
      if(!refreshed?.availableForSale||!fresh)throw Error("This print is no longer available.");
      if(fresh.price.amount!==variant.price.amount||fresh.price.currencyCode!==variant.price.currencyCode){products.set(handle,refreshed);busy=false;render();return}
      const data=await storefront("mutation DirectCheckout($id: ID!) { cartCreate(input: {lines: [{merchandiseId: $id, quantity: 1}]}) { cart { checkoutUrl } userErrors { message } } }",{id:fresh.id});
      const url=data.cartCreate?.cart?.checkoutUrl;
      if(!url||data.cartCreate?.userErrors?.length)throw Error("Checkout unavailable.");
      const target=new URL(url);if(target.protocol!=="https:")throw Error("Invalid checkout URL");
      window.location.assign(target.href);
    }catch(e){busy=false;button.disabled=false;button.textContent="Purchase";status.textContent="Checkout unavailable. Please try again or inquire."}
  });
  caption.insertBefore(button,caption.querySelector("a"));caption.append(status);
}
dialog.addEventListener("artwork-open",render);
fetchProducts([...approved.keys()]).then(result=>{for(const [handle,product] of result)products.set(handle,product)}).catch(()=>{}).finally(()=>{loading=false;render()});
