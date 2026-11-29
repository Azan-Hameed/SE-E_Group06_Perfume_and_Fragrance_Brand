/* ==========================================================================
   MAISON ZAYN — Contact Atelier Page Logic (Vanilla JS)
   Handles form validation, ticket generation (MZ-2026-XXXX), confirmation state,
   and shared maison_zayn_cart_v1 shopping bag badge synchronization.
   ========================================================================== */

(function () {
  "use strict";

  const CART_KEY = "maison_zayn_cart_v1";
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  /* --------------------------------------------------------------------------
     1. Shared Cart Badge Synchronization (maison_zayn_cart_v1)
     -------------------------------------------------------------------------- */
  function getCart() {
    try {
      const parsed = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function syncCartBadge(bump = false) {
    const cart = getCart();
    const totalCount = cart.reduce((sum, item) => sum + (Number(item.qty) || 0), 0);
    document.querySelectorAll("[data-cart-badge]").forEach((badge) => {
      badge.textContent = String(totalCount);
      if (bump) {
        badge.classList.remove("is-bumped");
        void badge.offsetWidth;
        badge.classList.add("is-bumped");
      }
    });
  }

  /* --------------------------------------------------------------------------
     2. Toast Notification Helper
     -------------------------------------------------------------------------- */
  function showToast(message) {
    let toast = document.getElementById("mz-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "mz-toast";
      toast.className = "toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 3200);
  }

  /* --------------------------------------------------------------------------
     3. Helper to format local date & time
     -------------------------------------------------------------------------- */
  function formatTimestamp(date = new Date()) {
    const options = {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    };
    return date.toLocaleString("en-GB", options);
  }

  /* --------------------------------------------------------------------------
     4. Form Validation & Submission Logic
     -------------------------------------------------------------------------- */
  function initContactForm() {
    const form = document.getElementById("atelier-contact-form");
    if (!form) return;

    const confirmationPanel = document.getElementById("contact-confirmation");
    const resetBtn = document.getElementById("contact-reset-btn");
    const submitBtn = document.getElementById("contact-submit-btn");

    const nameInput = document.getElementById("contact-name");
    const emailInput = document.getElementById("contact-email");
    const subjectSelect = document.getElementById("contact-subject");
    const messageInput = document.getElementById("contact-message");

    const nameError = document.getElementById("name-error");
    const emailError = document.getElementById("email-error");
    const subjectError = document.getElementById("subject-error");
    const messageError = document.getElementById("message-error");

    function setError(inputEl, errorEl, message) {
      if (!inputEl || !errorEl) return;
      inputEl.classList.add("is-invalid");
      inputEl.setAttribute("aria-invalid", "true");
      errorEl.textContent = message;
      errorEl.classList.add("is-visible");
    }

    function clearError(inputEl, errorEl) {
      if (!inputEl || !errorEl) return;
      inputEl.classList.remove("is-invalid");
      inputEl.removeAttribute("aria-invalid");
      errorEl.textContent = "";
      errorEl.classList.remove("is-visible");
    }

    function clearAllErrors() {
      clearError(nameInput, nameError);
      clearError(emailInput, emailError);
      clearError(subjectSelect, subjectError);
      clearError(messageInput, messageError);
    }

    // Real-time error clearing when user interacts
    if (nameInput) {
      nameInput.addEventListener("input", () => {
        if (nameInput.classList.contains("is-invalid") && nameInput.value.trim().length >= 2) {
          clearError(nameInput, nameError);
        }
      });
    }

    if (emailInput) {
      emailInput.addEventListener("input", () => {
        if (emailInput.classList.contains("is-invalid") && EMAIL_REGEX.test(emailInput.value.trim())) {
          clearError(emailInput, emailError);
        }
      });
    }

    if (subjectSelect) {
      subjectSelect.addEventListener("change", () => {
        if (subjectSelect.classList.contains("is-invalid") && subjectSelect.value.trim() !== "") {
          clearError(subjectSelect, subjectError);
        }
      });
    }

    if (messageInput) {
      messageInput.addEventListener("input", () => {
        if (messageInput.classList.contains("is-invalid") && messageInput.value.trim().length >= 10) {
          clearError(messageInput, messageError);
        }
      });
    }

    // Form submit validation
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      clearAllErrors();

      let isValid = true;
      let firstInvalidElement = null;

      const rawName = nameInput ? nameInput.value.trim() : "";
      const rawEmail = emailInput ? emailInput.value.trim() : "";
      const rawSubject = subjectSelect ? subjectSelect.value.trim() : "";
      const rawMessage = messageInput ? messageInput.value.trim() : "";

      // 1. Validate Name
      if (!rawName) {
        setError(nameInput, nameError, "Please enter your full name.");
        isValid = false;
        if (!firstInvalidElement) firstInvalidElement = nameInput;
      } else if (rawName.length < 2) {
        setError(nameInput, nameError, "Full name must be at least 2 characters.");
        isValid = false;
        if (!firstInvalidElement) firstInvalidElement = nameInput;
      }

      // 2. Validate Email
      if (!rawEmail) {
        setError(emailInput, emailError, "Please enter your email address.");
        isValid = false;
        if (!firstInvalidElement) firstInvalidElement = emailInput;
      } else if (!EMAIL_REGEX.test(rawEmail)) {
        setError(emailInput, emailError, "Please provide a valid email format (e.g. name@domain.com).");
        isValid = false;
        if (!firstInvalidElement) firstInvalidElement = emailInput;
      }

      // 3. Validate Subject
      if (!rawSubject) {
        setError(subjectSelect, subjectError, "Please select an inquiry subject from the list.");
        isValid = false;
        if (!firstInvalidElement) firstInvalidElement = subjectSelect;
      }

      // 4. Validate Message
      if (!rawMessage) {
        setError(messageInput, messageError, "Please describe your inquiry or consultation request.");
        isValid = false;
        if (!firstInvalidElement) firstInvalidElement = messageInput;
      } else if (rawMessage.length < 10) {
        setError(messageInput, messageError, "Message must contain at least 10 characters.");
        isValid = false;
        if (!firstInvalidElement) firstInvalidElement = messageInput;
      }

      // Focus first error field if any
      if (!isValid) {
        if (firstInvalidElement) {
          firstInvalidElement.focus();
        }
        return;
      }

      // Generate Ticket Number: MZ-2026-XXXX (4-digit random number)
      const randomTicketSuffix = Math.floor(1000 + Math.random() * 9000);
      const ticketNumber = `MZ-2026-${randomTicketSuffix}`;
      const timestampStr = formatTimestamp(new Date());

      // Show temporary sending feedback on button
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = `<span>TRANSMITTING INQUIRY...</span>`;
      }

      setTimeout(() => {
        // Populate Confirmation Card
        const confirmedTicketEl = document.getElementById("confirmed-ticket");
        const confirmedNameEl = document.getElementById("confirmed-name");
        const confirmedEmailEl = document.getElementById("confirmed-email");
        const confirmedSubjectEl = document.getElementById("confirmed-subject");
        const confirmedTimeEl = document.getElementById("confirmed-time");

        if (confirmedTicketEl) confirmedTicketEl.textContent = ticketNumber;
        if (confirmedNameEl) confirmedNameEl.textContent = rawName;
        if (confirmedEmailEl) confirmedEmailEl.textContent = rawEmail;
        if (confirmedSubjectEl) confirmedSubjectEl.textContent = rawSubject;
        if (confirmedTimeEl) confirmedTimeEl.textContent = timestampStr;

        // Transition views
        form.classList.add("d-none");
        if (confirmationPanel) {
          confirmationPanel.classList.remove("d-none");
          confirmationPanel.focus?.();
          confirmationPanel.scrollIntoView({ behavior: "smooth", block: "start" });
        }

        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = `<span>TRANSMIT ATELIER INQUIRY</span>`;
        }

        showToast(`Inquiry ticket ${ticketNumber} logged successfully`);
      }, 350);
    });

    // Reset button to submit another inquiry
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        form.reset();
        clearAllErrors();
        if (confirmationPanel) {
          confirmationPanel.classList.add("d-none");
        }
        form.classList.remove("d-none");
        if (nameInput) {
          nameInput.focus();
        }
      });
    }
  }

  /* --------------------------------------------------------------------------
     5. Initialization
     -------------------------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", () => {
    syncCartBadge();
    initContactForm();

    // Listen for storage changes across tabs or windows
    window.addEventListener("storage", (e) => {
      if (e.key === CART_KEY) {
        syncCartBadge(true);
      }
    });

    // Custom event if emitted elsewhere in the app
    window.addEventListener("mz:cart-updated", () => {
      syncCartBadge(true);
    });
  });
})();
