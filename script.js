(() => {
  const config = window.SITE_CONFIG || {};
  const byId = (id) => document.getElementById(id);

  // Apply the business details from site-config.js.
  const businessName = config.businessName || "ClearFlow";
  document.querySelectorAll("[data-business-name]").forEach((element) => {
    element.textContent = businessName;
  });
  document.title = `${businessName} Sewer & Drain | Professional Sewer Cleaning`;
  byId("service-area-display").textContent = config.serviceArea || "Homes & businesses in your area";

  if (config.phoneDisplay && config.phoneLink) {
    const phoneLink = byId("phone-link");
    phoneLink.href = `tel:${config.phoneLink}`;
    byId("phone-display").textContent = config.phoneDisplay;
    phoneLink.hidden = false;
  }

  if (config.email) {
    const emailLink = byId("email-link");
    emailLink.href = `mailto:${config.email}`;
    byId("email-display").textContent = config.email;
    emailLink.hidden = false;
  }

  const whatsappNumber = String(config.whatsapp || "").replace(/\D/g, "");
  if (whatsappNumber) {
    const whatsappLink = byId("whatsapp-link");
    whatsappLink.href = `https://wa.me/${whatsappNumber}`;
    whatsappLink.hidden = false;
  }

  // Mobile navigation.
  const menuToggle = byId("menu-toggle");
  const primaryNav = byId("primary-nav");
  menuToggle.addEventListener("click", () => {
    const isOpen = primaryNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
  });
  primaryNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      primaryNav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation");
    });
  });

  // Keep the footer year current.
  byId("current-year").textContent = new Date().getFullYear();

  // Accessible FAQ behaviour: keep one answer open at a time.
  document.querySelectorAll(".faq-item").forEach((item) => {
    item.addEventListener("toggle", () => {
      if (item.open) {
        document.querySelectorAll(".faq-item").forEach((other) => {
          if (other !== item) other.open = false;
        });
      }
    });
  });

  // Front-end-only contact form. It opens a prepared WhatsApp message or email draft.
  const form = byId("service-form");
  const status = byId("form-status");
  const submitButton = form.querySelector("button[type='submit']");
  const emailAddress = String(config.email || "").trim();

  if (whatsappNumber) {
    submitButton.innerHTML = 'Continue to WhatsApp <span aria-hidden="true">↗</span>';
  } else if (emailAddress) {
    submitButton.innerHTML = 'Open email draft <span aria-hidden="true">↗</span>';
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    status.className = "form-status";
    status.textContent = "";

    if (!form.reportValidity()) return;

    const formData = new FormData(form);
    const name = String(formData.get("name") || "").trim();
    const phone = String(formData.get("phone") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const service = String(formData.get("service") || "").trim();
    const message = String(formData.get("message") || "").trim();

    const requestMessage = [
      `Hello ${businessName}, I'd like to request a service estimate.`,
      "",
      `Name: ${name}`,
      `Phone: ${phone}`,
      `Email: ${email || "Not provided"}`,
      `Service needed: ${service}`,
      `Details: ${message}`
    ].join("\n");

    if (whatsappNumber) {
      const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(requestMessage)}`;
      const newWindow = window.open(whatsappUrl, "_blank");
      if (newWindow) newWindow.opener = null;
      status.textContent = "WhatsApp should open with your request. Review the message and press Send to submit it.";
      return;
    }

    if (emailAddress) {
      const subject = `Service request - ${service}`;
      const mailtoUrl = `mailto:${emailAddress}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(requestMessage)}`;
      window.location.href = mailtoUrl;
      status.textContent = "Your email app should open with the request prepared. Review it and press Send to submit it.";
      return;
    }

    status.classList.add("error");
    status.textContent = "The form is ready, but no receiving contact is configured. Add your business WhatsApp number or email address in site-config.js.";
  });
})();
