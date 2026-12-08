/* MLINA GROUP enquiry form: routes each submission to the selected operating business. */
(() => {
  "use strict";

  const CONFIG = {
    publicKey: "F-ZxZ2fcCY3y-HoG3",
    serviceId: "service_brfkkne",
    templates: {
      mlina: "template_rlfwfqo",
      internetworking: "template_5h3nvaj"
    }
  };

  document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("group-enquiry-form");
    if (!form) return;

    const submit = document.getElementById("group-submit");
    const status = document.getElementById("group-form-status");
    let sending = false;

    const showStatus = (message, type) => {
      if (!status) return;
      status.textContent = message;
      status.className = "group-form-status " + type;
    };

    if (!window.emailjs || typeof window.emailjs.sendForm !== "function") {
      showStatus("The enquiry service is temporarily unavailable. Please email info@internetworkingsolutions.cc or call +254 724 367535.", "error");
      return;
    }

    try {
      window.emailjs.init({ publicKey: CONFIG.publicKey });
    } catch (error) {
      console.error("MLINA GROUP EmailJS initialisation failed:", error);
      showStatus("The enquiry service could not be started. Please contact our team directly.", "error");
      return;
    }

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (sending) return;

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      const trap = form.querySelector('[name="website"]');
      if (trap && trap.value.trim()) {
        form.reset();
        showStatus("Your request could not be processed. Please try again.", "error");
        return;
      }

      if (!navigator.onLine) {
        showStatus("You appear to be offline. Check your connection and try again.", "error");
        return;
      }

      const business = form.elements.business.value;
      const templateId = CONFIG.templates[business];
      if (!templateId) {
        showStatus("Please select the operating business you want to contact.", "error");
        form.elements.business.focus();
        return;
      }

      sending = true;
      if (submit) {
        submit.disabled = true;
        submit.textContent = "Submitting enquiry...";
      }
      showStatus("Sending your enquiry securely. Please wait...", "loading");

      try {
        const response = await window.emailjs.sendForm(CONFIG.serviceId, templateId, form);
        if (!response || response.status !== 200) {
          throw new Error("Unexpected email service response: " + (response ? response.status : "no response"));
        }

        showStatus("Thank you. Your enquiry has been submitted to the selected business. The team will follow up using the contact details you provided.", "success");
        form.reset();
      } catch (error) {
        console.error("MLINA GROUP enquiry submission failed:", {
          status: error.status || "Unavailable",
          text: error.text || "No additional error details",
          message: error.message || "Unknown error"
        });
        showStatus("We could not submit your enquiry. Please try again or email info@internetworkingsolutions.cc directly.", "error");
      } finally {
        sending = false;
        if (submit) {
          submit.disabled = false;
          submit.innerHTML = 'Submit enquiry <span aria-hidden="true">→</span>';
        }
      }
    });
  });
})();
