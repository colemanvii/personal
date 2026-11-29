/* Direct purchases from the collection index and the artwork detail.
 * Only allowlisted, available variants may be purchased; all others remain inquiry-only. */
import {fetchProducts, formatMoney, storefront} from "./storefront.js";
const dialog=document.querySelector("#art-detail");
const approved=new Map([["dooley","gid://shopify/ProductVariant/47283286704285"]]);
const products=new Map();
let busy=false;
function renderCaption(caption,handle){
 if(!caption||!approved.has(handle))return;
 caption.querySelector(".purchase-button")?.remove();
 caption.querySelector(".checkout-status")?.remove();
 const inquire=caption.querySelector("a");
 if(inquire)inquire.hidden=false;
 const product=products.get(handle);
 const variant=product?.variants?.nodes?.find(v=>v.id===approved.get(handle)&&v.availableForSale);
 if(!product?.availableForSale||!variant)return;
 const price=caption.querySelector("span");
 if(price){price.textContent=formatMoney(variant.price);price.classList.add("live-price")}
 const button=document.createElement("button");
 button.type="button";button.className="purchase-button";button.textContent="Buy now";button.disabled=busy;
 button.setAttribute("aria-label","Buy "+product.title+" for "+formatMoney(variant.price));
 const status=document.createElement("span");status.className="checkout-status";status.setAttribute("role","status");status.hidden=true;
 if(inquire)inquire.hidden=true;
 button.addEventListener("click",async()=>{
  if(busy)return;busy=true;button.disabled=true;button.textContent="Opening…";
  try{
   const refreshed=(await fetchProducts([handle])).get(handle);
   const fresh=refreshed?.variants?.nodes?.find(v=>v.id===approved.get(handle)&&v.availableForSale);
   if(!refreshed?.availableForSale||!fresh){products.set(handle,refreshed);throw Error("This print is no longer available.")}
   if(fresh.price.amount!==variant.price.amount||fresh.price.currencyCode!==variant.price.currencyCode){products.set(handle,refreshed);busy=false;render();return}
   const data=await storefront("mutation DirectCheckout($id: ID!) { cartCreate(input: {lines: [{merchandiseId: $id, quantity: 1}]}) { cart { checkoutUrl } userErrors { message } } }",{id:fresh.id});
   const url=data.cartCreate?.cart?.checkoutUrl;
   if(!url||data.cartCreate?.userErrors?.length)throw Error("Checkout unavailable.");
   const target=new URL(url);if(target.protocol!=="https:")throw Error("Invalid checkout URL");
   window.location.assign(target.href);
  }catch(e){busy=false;button.disabled=false;button.textContent="Buy now";status.hidden=false;status.textContent="Try again or inquire.";if(inquire)inquire.hidden=false}
 });
 caption.insertBefore(button,inquire);caption.append(status);
}
function renderDetail(){if(dialog.open)renderCaption(dialog.querySelector(".detail-caption .caption-right"),dialog.dataset.shopHandle)}
function render(){document.querySelectorAll(".gallery .screen[data-shop-handle]").forEach(s=>renderCaption(s.querySelector(".caption-right"),s.dataset.shopHandle));renderDetail()}
dialog.addEventListener("artwork-open",renderDetail);
fetchProducts([...approved.keys()]).then(result=>{for(const [handle,product] of result)products.set(handle,product)}).catch(()=>{}).finally(render);
