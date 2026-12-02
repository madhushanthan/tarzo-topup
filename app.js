/**
 * TARZO TOPUP — Storefront Controller
 * Strict Pricing Policy:
 * - Never invent, estimate, or display random/dummy prices.
 * - Fetch live package names, quantities, and official prices exclusively from
 *   the serverless Fury Store API proxy (/.netlify/functions/fury-catalog).
 * - When API credentials are not configured yet, display structured package slots
 *   with price explicitly marked as unavailable until Fury Store API sync is active.
 */

const WHATSAPP_NUMBER = "94704486076";
const CATALOG_ENDPOINT = "/.netlify/functions/fury-catalog";

// Structural placeholders ONLY (Zero fabricated prices)
const FALLBACK_CATALOG_STRUCTURE = {
  "free-fire": {
    displayName: "Free Fire",
    subtitle: "Official Fury Store Free Fire package slots (Live pricing requires Fury Store API sync).",
    packages: [
      { id: "ff-slot-1", name: "Free Fire Diamonds — Package Slot 01", quantity: "Awaiting Fury Store API", category: "Diamonds", price: null, currency: null },
      { id: "ff-slot-2", name: "Free Fire Diamonds — Package Slot 02", quantity: "Awaiting Fury Store API", category: "Diamonds", price: null, currency: null },
      { id: "ff-slot-3", name: "Free Fire Weekly Membership", quantity: "Awaiting Fury Store API", category: "Membership", price: null, currency: null },
      { id: "ff-slot-4", name: "Free Fire Monthly Membership", quantity: "Awaiting Fury Store API", category: "Membership", price: null, currency: null }
    ]
  },
  "pubg-mobile": {
    displayName: "PUBG Mobile",
    subtitle: "Official Fury Store PUBG Mobile UC package slots (Live pricing requires Fury Store API sync).",
    packages: [
      { id: "pubg-slot-1", name: "PUBG Mobile UC — Package Slot 01", quantity: "Awaiting Fury Store API", category: "Unknown Cash", price: null, currency: null },
      { id: "pubg-slot-2", name: "PUBG Mobile UC — Package Slot 02", quantity: "Awaiting Fury Store API", category: "Unknown Cash", price: null, currency: null },
      { id: "pubg-slot-3", name: "PUBG Mobile UC — Package Slot 03", quantity: "Awaiting Fury Store API", category: "Unknown Cash", price: null, currency: null },
      { id: "pubg-slot-4", name: "PUBG Mobile Royale Pass Pack", quantity: "Awaiting Fury Store API", category: "Pass", price: null, currency: null }
    ]
  },
  "other-games": {
    displayName: "Other Games",
    subtitle: "Additional Fury Store supported titles & direct WhatsApp top-up requests.",
    packages: [
      { id: "other-slot-1", name: "Mobile Legends Diamonds", quantity: "Awaiting Fury Store API", category: "MOBA", price: null, currency: null },
      { id: "other-slot-2", name: "Valorant Points (VP)", quantity: "Awaiting Fury Store API", category: "FPS", price: null, currency: null },
      { id: "other-slot-3", name: "Call of Duty Mobile CP", quantity: "Awaiting Fury Store API", category: "FPS", price: null, currency: null },
      { id: "other-slot-4", name: "Custom Game Top-Up Request", quantity: "Specify in Order Form", category: "Custom", price: null, currency: null }
    ]
  }
};

const state = {
  apiConnected: false,
  catalog: structuredClone(FALLBACK_CATALOG_STRUCTURE),
  selectedGame: "free-fire",
  selectedPackage: null
};

// DOM References
const gameCards = document.querySelectorAll(".game-card");
const activeGameHeading = document.getElementById("activeGameHeading");
const activeGameSubtext = document.getElementById("activeGameSubtext");
const packagesGrid = document.getElementById("packagesGrid");
const selectedGameInput = document.getElementById("selectedGameInput");
const customGameGroup = document.getElementById("customGameGroup");
const customGameName = document.getElementById("customGameName");
const playerUidInput = document.getElementById("playerUidInput");
const playerIgnInput = document.getElementById("playerIgnInput");
const customerNoteInput = document.getElementById("customerNoteInput");
const formErrorMsg = document.getElementById("formErrorMsg");

const summaryGame = document.getElementById("summaryGame");
const summaryPackage = document.getElementById("summaryPackage");
const summaryQuantity = document.getElementById("summaryQuantity");
const summaryUid = document.getElementById("summaryUid");
const summaryPrice = document.getElementById("summaryPrice");
const whatsappOrderBtn = document.getElementById("whatsappOrderBtn");

const refreshCatalogBtn = document.getElementById("refreshCatalogBtn");
const syncFeedback = document.getElementById("syncFeedback");
const catalogStatusBadge = document.getElementById("catalogStatusBadge");
const heroApiStatusText = document.getElementById("heroApiStatusText");
const apiNoticeBanner = document.getElementById("apiNoticeBanner");

function formatPrice(pkg) {
  if (pkg && pkg.price !== null && pkg.price !== undefined && pkg.price !== "") {
    return `${pkg.currency || ""} ${pkg.price}`.trim();
  }
  return "Price Unavailable (Awaiting Fury Store API)";
}

function renderPackages() {
  const gameData = state.catalog[state.selectedGame];
  if (!gameData) return;

  activeGameHeading.innerHTML = `${gameData.displayName.toUpperCase()} <span class="accent-purple">PACKAGES</span>`;
  activeGameSubtext.textContent = gameData.subtitle;
  packagesGrid.innerHTML = "";

  gameData.packages.forEach((pkg) => {
    const isSelected = state.selectedPackage && state.selectedPackage.id === pkg.id;
    const hasLivePrice = pkg.price !== null && pkg.price !== undefined && pkg.price !== "";

    const card = document.createElement("div");
    card.className = `package-card${isSelected ? " selected" : ""}`;
    card.setAttribute("role", "button");
    card.setAttribute("tabindex", "0");
    card.setAttribute("aria-pressed", isSelected ? "true" : "false");

    card.innerHTML = `
      <div>
        <div class="pkg-top">
          <span class="pkg-type">${pkg.category || "Top-Up"}</span>
          <span class="pkg-select-pill">${isSelected ? "Selected ✓" : "Select"}</span>
        </div>
        <div class="pkg-title">${pkg.name}</div>
        <div class="pkg-qty">Quantity: ${pkg.quantity}</div>
      </div>
      <div class="pkg-price-box">
        <span class="${hasLivePrice ? "pkg-price-live" : "pkg-price-unavailable"}">
          ${formatPrice(pkg)}
        </span>
      </div>
    `;

    const handleSelect = () => {
      state.selectedPackage = pkg;
      renderPackages();
      updateSummary();
      formErrorMsg.textContent = "";
    };

    card.addEventListener("click", handleSelect);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handleSelect();
      }
    });

    packagesGrid.appendChild(card);
  });
}

function updateSummary() {
  const gameData = state.catalog[state.selectedGame];
  const customTitle = customGameName.value.trim();
  const effectiveGameName =
    state.selectedGame === "other-games" && customTitle
      ? `Other Games (${customTitle})`
      : gameData.displayName;

  selectedGameInput.value = effectiveGameName;
  summaryGame.textContent = effectiveGameName;

  if (state.selectedPackage) {
    summaryPackage.textContent = state.selectedPackage.name;
    summaryQuantity.textContent = state.selectedPackage.quantity;
    summaryPrice.textContent = formatPrice(state.selectedPackage);
    summaryPrice.className =
      state.selectedPackage.price !== null ? "" : "price-unavailable-text";
  } else {
    summaryPackage.textContent = "None selected";
    summaryQuantity.textContent = "—";
    summaryPrice.textContent = "Select a package";
    summaryPrice.className = "price-unavailable-text";
  }

  const uid = playerUidInput.value.trim();
  summaryUid.textContent = uid || "Not entered";
}

function selectGame(gameKey) {
  state.selectedGame = gameKey;
  state.selectedPackage = null;

  gameCards.forEach((btn) => {
    const isMatch = btn.dataset.game === gameKey;
    btn.classList.toggle("active", isMatch);
    btn.setAttribute("aria-selected", isMatch ? "true" : "false");
    const indicator = btn.querySelector(".select-indicator");
    if (indicator) {
      indicator.textContent = isMatch ? "Active Catalog →" : "Select Catalog →";
    }
  });

  customGameGroup.hidden = gameKey !== "other-games";
  renderPackages();
  updateSummary();
}

async function syncFuryStoreCatalog(manualTrigger = false) {
  if (manualTrigger) {
    syncFeedback.textContent = "Connecting to /.netlify/functions/fury-catalog ...";
  }

  try {
    const response = await fetch(CATALOG_ENDPOINT, {
      headers: { Accept: "application/json" }
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const payload = await response.json();

    if (payload.status === "connected" && payload.catalog) {
      state.apiConnected = true;
      state.catalog = payload.catalog;
      catalogStatusBadge.innerHTML = `<span class="pulse-dot"></span><span>Fury Store API Connected — Live Prices</span>`;
      heroApiStatusText.textContent = "Fury Store API Sync: Connected (Official Live Catalog)";
      if (apiNoticeBanner) apiNoticeBanner.hidden = true;
      if (manualTrigger) {
        syncFeedback.textContent = "Live Fury Store catalog synced successfully.";
      }
      renderPackages();
      updateSummary();
    } else {
      state.apiConnected = false;
      if (manualTrigger) {
        syncFeedback.textContent =
          payload.message ||
          "Server responded: Fury Store API credentials not configured yet. Prices remain safely marked unavailable.";
      }
    }
  } catch (err) {
    state.apiConnected = false;
    if (manualTrigger) {
      syncFeedback.textContent =
        "Serverless endpoint not active (local static preview or awaiting Netlify deployment & API credentials).";
    }
  }
}

function handleWhatsAppCheckout() {
  const uid = playerUidInput.value.trim();
  if (!state.selectedPackage) {
    formErrorMsg.textContent = "Please select a package from Step 02 before placing your order.";
    document.getElementById("packages").scrollIntoView({ behavior: "smooth" });
    return;
  }

  if (!uid) {
    formErrorMsg.textContent = "Please enter your Player ID / UID to continue.";
    playerUidInput.focus();
    return;
  }

  formErrorMsg.textContent = "";

  const gameData = state.catalog[state.selectedGame];
  const customTitle = customGameName.value.trim();
  const gameLabel =
    state.selectedGame === "other-games" && customTitle
      ? `Other Games - ${customTitle}`
      : gameData.displayName;

  const ign = playerIgnInput.value.trim();
  const notes = customerNoteInput.value.trim();
  const priceLabel = formatPrice(state.selectedPackage);

  const lines = [
    "*NEW ORDER — TARZO TOPUP*",
    "-----------------------------",
    `*Game:* ${gameLabel}`,
    `*Package:* ${state.selectedPackage.name}`,
    `*Quantity:* ${state.selectedPackage.quantity}`,
    `*Price:* ${priceLabel}`,
    `*Player ID / UID:* ${uid}`,
    ign ? `*In-Game Name / Server:* ${ign}` : null,
    notes ? `*Notes:* ${notes}` : null,
    "-----------------------------",
    "Please confirm official Fury Store availability and payment details."
  ].filter(Boolean);

  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
  window.open(whatsappUrl, "_blank", "noopener,noreferrer");
}

// Event Listeners
gameCards.forEach((btn) => {
  btn.addEventListener("click", () => selectGame(btn.dataset.game));
});

playerUidInput.addEventListener("input", updateSummary);
customGameName.addEventListener("input", updateSummary);
whatsappOrderBtn.addEventListener("click", handleWhatsAppCheckout);
refreshCatalogBtn.addEventListener("click", () => syncFuryStoreCatalog(true));

// Mobile Nav Toggle
const mobileMenuBtn = document.getElementById("mobileMenuBtn");
const navLinks = document.getElementById("navLinks");
if (mobileMenuBtn && navLinks) {
  mobileMenuBtn.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    mobileMenuBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
  });
}

// Initialize
document.getElementById("currentYear").textContent = new Date().getFullYear();
renderPackages();
updateSummary();
syncFuryStoreCatalog(false);
