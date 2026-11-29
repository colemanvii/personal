/* An ordinary Shopify checkout link works without a script. Refresh its price and eligibility when the public storefront answers. */
import {fetchProducts,formatMoney} from "./storefront.js";
const dialog=document.querySelector("#art-detail"),variantId="gid://shopify/ProductVariant/47283286704285";
let result;
function refresh(){
 for(const link of document.querySelectorAll(".purchase")){
  if(result===undefined)continue;
  const variant=result?.variants?.nodes?.find(v=>v.id===variantId&&v.availableForSale);
  if(!result?.availableForSale||!variant){link.hidden=true;continue}
  link.textContent=formatMoney(variant.price)+" · Purchase";link.setAttribute("aria-label","Purchase Dooley for "+formatMoney(variant.price));link.hidden=false;
 }
}
dialog.addEventListener("artwork-open",refresh);
fetchProducts(["dooley"]).then(products=>{result=products.get("dooley");refresh()}).catch(()=>{});
