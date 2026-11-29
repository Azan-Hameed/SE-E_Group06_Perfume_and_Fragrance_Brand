// i263240 - New & Sale page filters
document.addEventListener("DOMContentLoaded", function () {
  var grid = document.getElementById("new-sale-grid");
  var chips = document.querySelectorAll("[data-newsale-filter]");
  var countEl = document.getElementById("new-sale-count");
  if (!grid || !chips.length) return;

  var SALE_IDS = new Set(["vetiver-cuir", "bergamote-sauvage", "la-collection-royale-trunk"]);
  var NEW_IDS = new Set(["vetiver-cuir", "bergamote-sauvage"]);

  function applyFilter(filter) {
    var cards = grid.querySelectorAll(".product-card");
    var visible = 0;

    cards.forEach(function (card) {
      var id = card.getAttribute("data-product-id");
      var show =
        filter === "all" ||
        (filter === "sale" && SALE_IDS.has(id)) ||
        (filter === "new" && NEW_IDS.has(id));

      card.style.display = show ? "" : "none";
      if (show) visible += 1;
    });

    if (countEl) {
      countEl.textContent = visible + " Creation" + (visible === 1 ? "" : "s");
    }
  }

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      chips.forEach(function (currentChip) {
        currentChip.classList.remove("is-active");
        currentChip.setAttribute("aria-pressed", "false");
      });
      chip.classList.add("is-active");
      chip.setAttribute("aria-pressed", "true");
      applyFilter(chip.getAttribute("data-newsale-filter"));
    });
  });

  applyFilter("all");
});
