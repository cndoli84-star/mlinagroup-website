/* MLINA GROUP enquiry form: each operating company uses its own EmailJS account. */
(() => {
  "use strict";

  const BUSINESS_CONFIG = {
    mlina: {
      name: "MLINA Networking Technologies Ltd",
      serviceId: "service_brfkkne",
      publicKey: "F-ZxZ2fcCY3y-HoG3",
      enquiryTemplate: "template_rlfwfqo",
      autoReplyTemplate: "template_01td4w5",
      fallbackEmail: "info@internetworkingsolutions.cc"
    },
    internetworking: {
      name: "Internetworking Solutions Ltd",
      serviceId: "service_3gwhh2g",
      publicKey: "GnmCBmRqTNAZnYtY1",
      enquiryTemplate: "template_5h3nvaj",
      autoReplyTemplate: "template_88rjpqj",
      fallbackEmail: "info@internetworkingsolutions.cc"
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

    const setBusinessName = (name) => {
      let field = form.elements.business_name;
      if (!field) {
        field = document.createElement("input");
        field.type = "hidden";
        field.name = "business_name";
        form.appendChild(field);
      }
      field.value = name;
    };

    if (!window.emailjs || typeof window.emailjs.sendForm !== "function" || typeof window.emailjs.send !== "function" || typeof window.emailjs.init !== "function") {
      showStatus("The enquiry service is temporarily unavailable. Please email info@internetworkingsolutions.cc or call +254 724 367535.", "error");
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
      const config = BUSINESS_CONFIG[business];
      if (!config) {
        showStatus("Please select the operating business you want to contact.", "error");
        form.elements.business.focus();
        return;
      }

      sending = true;
      if (submit) {
        submit.disabled = true;
        submit.textContent = "Submitting enquiry...";
      }

      setBusinessName(config.name);
      const titleField = form.querySelector('[name="title"]');
      if (titleField) titleField.value = "New project enquiry - " + config.name;
      showStatus("Sending your enquiry to " + config.name + ". Please wait...", "loading");

      try {
        // Initialise only the selected company's EmailJS account for this submission.
        window.emailjs.init({ publicKey: config.publicKey });
        const enquiryResponse = await window.emailjs.sendForm(
          config.serviceId,
          config.enquiryTemplate,
          form
        );

        if (!enquiryResponse || enquiryResponse.status !== 200) {
          throw new Error("Enquiry notification was not accepted by EmailJS.");
        }

        // The business notification is now accepted. A failure in the separate
        // customer confirmation must not turn the original enquiry into a failure.
        let confirmationSent = false;

        try {
          // EmailJS documents a one-request-per-second limit. Pause between the
          // admin notification and customer auto-reply to avoid throttling.
          await new Promise((resolve) => window.setTimeout(resolve, 1100));

          const replyParams = {
            name: form.elements.name.value.trim(),
            email: form.elements.email.value.trim(),
            company: form.elements.company.value.trim(),
            phone: form.elements.phone.value.trim(),
            project_type: form.elements.project_type.value,
            project_size: form.elements.project_size.value,
            service: form.elements.service.value,
            project_location: form.elements.project_location.value.trim(),
            budget: form.elements.budget.value,
            timeline: form.elements.timeline.value,
            message: form.elements.message.value.trim(),
            business_name: config.name,
            title: "New project enquiry - " + config.name,
            source_website: "MLINA GROUP Website",
            title: "New project enquiry - " + config.name,
            user_email: form.querySelector('[name="email"]').value.trim(),
            to_email: form.querySelector('[name="email"]').value.trim()
          };

          // Reinitialise the same company's account before sending its customer reply.
          window.emailjs.init({ publicKey: config.publicKey });
          const replyResponse = await window.emailjs.send(
            config.serviceId,
            config.autoReplyTemplate,
            replyParams
          );
          confirmationSent = !!replyResponse && replyResponse.status === 200;
        } catch (error) {
          console.error("Customer confirmation failed for " + config.name + ":", {
            status: error.status || "Unavailable",
            text: error.text || "No additional error details",
            message: error.message || "Unknown error"
          });
        }

        if (confirmationSent) {
          showStatus("Thank you. Your enquiry has been sent to " + config.name + ", and a confirmation email has been sent to your email address.", "success");
        } else {
          showStatus("Your enquiry has been received by " + config.name + ". However, we could not send the automatic confirmation email. The team can still follow up using your contact details.", "success");
        }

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
