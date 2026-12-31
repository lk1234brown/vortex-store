import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from "./config.js";

const supabaseReady =
  SUPABASE_URL.startsWith("https://") &&
  SUPABASE_PUBLISHABLE_KEY.length > 20 &&
  !SUPABASE_URL.includes("YOUR_") &&
  !SUPABASE_PUBLISHABLE_KEY.includes("YOUR_");

const supabase = supabaseReady
  ? createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY)
  : null;

const grid = document.querySelector("#shop-grid");
const notice = document.querySelector("#shop-message");
const updated = document.querySelector("#shop-updated");
const form = document.querySelector("#order-form");
const formMessage = document.querySelector("#form-message");
const selectedItem = document.querySelector("#selected-item");
const selectedVbucks = document.querySelector("#selected-vbucks");
document.querySelector("#year").textContent = new Date().getFullYear();

function getImage(entry) {
  const item = entry.brItems?.[0] || entry.tracks?.[0] || entry.instruments?.[0];
  return item?.images?.featured || item?.images?.icon || entry.newDisplayAsset?.renderImages?.[0]?.image || entry.bundle?.image || "";
}
function getName(entry) {
  return entry.brItems?.map(x => x.name).filter(Boolean).join(" + ")
    || entry.tracks?.map(x => x.title || x.name).filter(Boolean).join(" + ")
    || entry.instruments?.map(x => x.name).filter(Boolean).join(" + ")
    || entry.bundle?.name || entry.devName || "Fortnite cosmetic";
}
function getType(entry) {
  return entry.brItems?.[0]?.type?.displayValue || entry.bundle?.name || "Item shop";
}
function getPrice(entry) {
  return Number(entry.finalPrice ?? entry.regularPrice ?? entry.prices?.[0]?.finalPrice ?? 0);
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
}
function renderShop(entries) {
  grid.innerHTML = "";
  if (!entries.length) {
    notice.textContent = "The shop feed returned no entries. Please refresh in a moment.";
    return;
  }
  notice.textContent = `${entries.length} shop offers loaded. Select an item to start an order request.`;
  for (const entry of entries) {
    const name = getName(entry);
    const price = getPrice(entry);
    const image = getImage(entry);
    const card = document.createElement("article");
    card.className = "item-card";
    card.innerHTML = `
      <div class="item-image">${image ? `<img loading="lazy" src="${escapeHtml(image)}" alt="${escapeHtml(name)}">` : `<span class="item-placeholder">V</span>`}</div>
      <div class="item-info">
        <span class="item-type">${escapeHtml(getType(entry))}</span>
        <h3>${escapeHtml(name)}</h3>
        <div class="item-bottom"><span class="vbucks">◆ ${price ? price.toLocaleString() + " V-Bucks" : "Price unavailable"}</span><button class="choose-btn" type="button">Request</button></div>
      </div>`;
    card.querySelector("button").addEventListener("click", () => {
      selectedItem.value = name;
      selectedVbucks.value = price || "";
      document.querySelector("#request").scrollIntoView({ behavior: "smooth" });
      formMessage.textContent = "Check the selected item, then complete your details. No payment is collected here.";
      formMessage.className = "form-message";
    });
    grid.appendChild(card);
  }
}
async function loadShop() {
  notice.className = "notice";
  notice.textContent = "Loading the current Fortnite Item Shop…";
  try {
    const response = await fetch("https://fortnite-api.com/v2/shop?language=en", { cache: "no-store" });
    if (!response.ok) throw new Error(`Shop service returned ${response.status}`);
    const json = await response.json();
    const entries = json.data?.entries || [];
    renderShop(entries);
    updated.textContent = `Updated ${new Date().toLocaleTimeString([], {hour:"2-digit", minute:"2-digit"})}`;
  } catch (error) {
    notice.className = "notice error";
    notice.textContent = "We couldn't load the live shop right now. Please try Refresh. The shop service may be temporarily unavailable.";
    updated.textContent = "Shop unavailable";
    console.error(error);
  }
}
document.querySelector("#refresh-btn").addEventListener("click", loadShop);
loadShop();
setInterval(loadShop, 15 * 60 * 1000);

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  formMessage.className = "form-message";
  if (!supabase) {
    formMessage.textContent = "Database setup is not complete yet. Add your Supabase URL and publishable key to config.js, then try again.";
    formMessage.classList.add("error");
    return;
  }
  const data = new FormData(form);
  const item_name = String(data.get("item_name") || "").trim();
  const vbucks = Number(data.get("vbucks"));
  const epic_display_name = String(data.get("epic_display_name") || "").trim();
  const phone = String(data.get("phone") || "").trim();
  if (!item_name || !Number.isInteger(vbucks) || vbucks <= 0 || !epic_display_name || !phone) {
    formMessage.textContent = "Choose an item from the shop and complete the required fields.";
    formMessage.classList.add("error");
    return;
  }
  const payload = {
    item_name, vbucks, epic_display_name, phone,
    account_region: String(data.get("account_region") || ""),
    notes: String(data.get("notes") || "").trim(),
    status: "New"
  };
  const submitButton = form.querySelector("button[type=submit]");
  submitButton.disabled = true;
  submitButton.textContent = "Sending…";
  try {
    const { error } = await supabase.from("orders").insert(payload);
    if (error) throw error;
    form.reset();
    formMessage.textContent = "Request received! We'll contact you to confirm availability, gifting eligibility and the final price. No payment has been taken.";
    formMessage.classList.add("success");
  } catch (error) {
    console.error(error);
    formMessage.textContent = "We couldn't save your request. Please try again later or contact the store.";
    formMessage.classList.add("error");
  } finally {
    submitButton.disabled = false;
    submitButton.innerHTML = 'Send order request <span>→</span>';
  }
});
