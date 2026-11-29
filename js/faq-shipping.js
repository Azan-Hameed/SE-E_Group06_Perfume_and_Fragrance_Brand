/* ==========================================================================
   MAISON ZAYN — Shipping & Returns FAQ Page Logic (Vanilla JS)
   Note: Click toggling for .faq-trigger is already handled by js/main.js.
   This file adds topic filtering, keyword search, expand/collapse all,
   and a live PKR shipping estimator reading the shared cart localStorage key.
   ========================================================================== */

(function () {
  "use strict";

  const CART_KEY = "maison_zayn_cart_v1";
  /* Converted from USD ($150 threshold, $18 fee) at 1 USD = 276.43 PKR */
  const FREE_SHIPPING_THRESHOLD = 41465;
  const STANDARD_SHIPPING_FEE = 4976;

  /* Product prices in PKR (converted from USD at 1 USD = 276.43 PKR) */
  const PRODUCT_PRICES = {
    "oudh-imperial": 40082,
    "santal-de-grasse": 31789,
    "rose-ispahan": 33172,
    "musc-blanc": 30407,
    "vetiver-cuir": 31789,
    "bergamote-sauvage": 27643,
    "la-collection-royale-trunk": 92880
  };

  function formatPKR(amount) {
    return "PKR " + Math.round(Number(amount) || 0).toLocaleString("en-PK");
  }

  /* Transit windows mapped by destination region key */
  const REGION_WINDOWS = {
    domestic: "2–3 business days (Domestic & UAE Express)",
    europe: "3–4 business days (France, UK & Europe Courier)",
    international: "4–6 business days (North America & Worldwide Air)"
  };

  /**
   * Reads the shared shopping bag from localStorage and returns its PKR subtotal.
   * @returns {number} Current cart subtotal in PKR.
   */
  function getCartSubtotalFromStorage() {
    try {
      const raw = localStorage.getItem(CART_KEY) || "[]";
      const items = JSON.parse(raw);
      if (!Array.isArray(items)) return 0;

      return items.reduce(function (total, entry) {
        const unitPrice = PRODUCT_PRICES[entry.id] || Number(entry.price) || 0;
        const qty = Number(entry.qty) || 0;
        return total + unitPrice * qty;
      }, 0);
    } catch (error) {
      return 0;
    }
  }

  /**
   * Sets a single FAQ item open or closed using the same CSS class and maxHeight
   * transition that js/main.js uses.
   * @param {HTMLElement} item - The .faq-item container element.
   * @param {boolean} shouldOpen - True to expand, false to collapse.
   */
  function setFaqItemState(item, shouldOpen) {
    const trigger = item.querySelector(".faq-trigger");
    const panel = item.querySelector(".faq-panel");
    if (!trigger || !panel) return;

    item.classList.toggle("is-open", shouldOpen);
    trigger.setAttribute("aria-expanded", String(shouldOpen));
    panel.style.maxHeight = shouldOpen ? panel.scrollHeight + "px" : "0";
  }

  /**
   * Initializes FAQ topic filtering, keyword filtering, and Expand/Collapse All buttons.
   */
  function initFaqControls() {
    const topicButtons = document.querySelectorAll("[data-faq-topic]");
    const searchInput = document.getElementById("faq-search-input");
    const expandAllBtn = document.getElementById("faq-expand-all");
    const collapseAllBtn = document.getElementById("faq-collapse-all");
    const faqItems = document.querySelectorAll(".faq-item");
    const emptyMessage = document.getElementById("faq-empty-msg");

    if (!faqItems.length) return;

    let activeTopic = "all";
    let keyword = "";

    /**
     * Shows or hides FAQ items based on activeTopic and keyword, and updates empty message.
     */
    function applyFaqFilters() {
      const normalizedKeyword = keyword.trim().toLowerCase();
      let visibleCount = 0;

      faqItems.forEach(function (item) {
        const category = item.dataset.faqCategory || "";
        const matchesTopic = activeTopic === "all" || category === activeTopic;
        const matchesKeyword = !normalizedKeyword || item.textContent.toLowerCase().indexOf(normalizedKeyword) !== -1;
        const isVisible = matchesTopic && matchesKeyword;

        item.hidden = !isVisible;
        if (isVisible) visibleCount += 1;
      });

      if (emptyMessage) {
        emptyMessage.hidden = visibleCount > 0;
      }
    }

    topicButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        topicButtons.forEach(function (btn) {
          btn.classList.remove("is-active");
          btn.setAttribute("aria-pressed", "false");
        });
        button.classList.add("is-active");
        button.setAttribute("aria-pressed", "true");
        activeTopic = button.dataset.faqTopic || "all";
        applyFaqFilters();
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", function (event) {
        keyword = event.target.value;
        applyFaqFilters();
      });
    }

    if (expandAllBtn) {
      expandAllBtn.addEventListener("click", function () {
        faqItems.forEach(function (item) {
          if (!item.hidden) setFaqItemState(item, true);
        });
      });
    }

    if (collapseAllBtn) {
      collapseAllBtn.addEventListener("click", function () {
        faqItems.forEach(function (item) {
          setFaqItemState(item, false);
        });
      });
    }
  }

  /**
   * Initializes the interactive PKR shipping estimator and "Load Current Bag Subtotal" button.
   */
  function initShippingEstimator() {
    const subtotalInput = document.getElementById("estimator-subtotal");
    const regionSelect = document.getElementById("estimator-region");
    const useBagBtn = document.getElementById("estimator-use-bag");
    const resultEl = document.getElementById("estimator-result");

    if (!subtotalInput || !regionSelect || !resultEl) return;

    /**
     * Calculates shipping cost and delivery timeline from input values and updates DOM.
     */
    function updateEstimate() {
      const parsedSubtotal = Math.max(0, Number(subtotalInput.value) || 0);
      const regionKey = regionSelect.value;
      const transitText = REGION_WINDOWS[regionKey] || REGION_WINDOWS.domestic;
      const qualifiesFree = parsedSubtotal >= FREE_SHIPPING_THRESHOLD;
      const shippingCostText = qualifiesFree ? "Complimentary (PKR 0)" : formatPKR(STANDARD_SHIPPING_FEE);
      const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - parsedSubtotal);

      const thresholdNote = qualifiesFree
        ? "Your order qualifies for Complimentary Express Shipping and a complimentary 2ml artisanal sample vial."
        : "Add " + formatPKR(remaining) + " more to unlock Complimentary Express Shipping (orders over " + formatPKR(FREE_SHIPPING_THRESHOLD) + "). Includes a complimentary 2ml sample vial.";

      resultEl.innerHTML =
        '<strong class="estimator-result__headline">Estimated Shipping: ' + shippingCostText + "</strong>" +
        "<p><strong>Estimated Delivery:</strong> " + transitText + "</p>" +
        "<p>" + thresholdNote + "</p>";
    }

    subtotalInput.addEventListener("input", updateEstimate);
    regionSelect.addEventListener("change", updateEstimate);

    if (useBagBtn) {
      useBagBtn.addEventListener("click", function () {
        const bagSubtotal = getCartSubtotalFromStorage();
        subtotalInput.value = String(bagSubtotal);
        updateEstimate();
      });
    }

    /* Seed with live bag subtotal when the user already has items in localStorage */
    const existingBagSubtotal = getCartSubtotalFromStorage();
    if (existingBagSubtotal > 0) {
      subtotalInput.value = String(existingBagSubtotal);
    }

    updateEstimate();
  }

  document.addEventListener("DOMContentLoaded", function () {
    initFaqControls();
    initShippingEstimator();
  });
})();
