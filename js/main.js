document.getElementById("year").textContent = new Date().getFullYear();
document.body.classList.add("js-reveal");

const navToggle = document.getElementById("navToggle");
const mobileNav = document.getElementById("mobileNav");

navToggle.addEventListener("click", () => {
  const isOpen = mobileNav.classList.toggle("is-open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
});

mobileNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    mobileNav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
  });
});

const revealTargets = document.querySelectorAll("[data-reveal]");

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  revealTargets.forEach((el) => observer.observe(el));
} else {
  revealTargets.forEach((el) => el.classList.add("is-visible"));
}

// Preselect "Vecino/a" vs "Organización" in the waitlist form when a
// visitor clicks one of the audience CTAs (data-tipo="...").
document.querySelectorAll("[data-tipo]").forEach((link) => {
  link.addEventListener("click", () => {
    const tipo = link.getAttribute("data-tipo");
    const radio = document.querySelector(`#waitlistForm input[name="tipo"][value="${tipo}"]`);
    if (radio) {
      radio.checked = true;
      radio.dispatchEvent(new Event("change"));
    }
  });
});

// Show the "Nombre de la organización" field (and require it) only when
// the visitor picks "Organización"; relabel "Nombre" to make clear it's
// the contact person, not the organization itself.
const tipoRadios = document.querySelectorAll('#waitlistForm input[name="tipo"]');
const orgGroup = document.getElementById("wl-org-group");
const orgInput = document.getElementById("wl-org");
const nameLabel = document.getElementById("wl-name-label");

function syncOrgField() {
  const isOrg = document.querySelector('#waitlistForm input[name="tipo"]:checked')?.value === "Organización";
  orgGroup.hidden = !isOrg;
  orgInput.required = isOrg;
  nameLabel.textContent = isOrg ? "Nombre de quien nos contacta" : "Nombre";
}

tipoRadios.forEach((radio) => radio.addEventListener("change", syncOrgField));
syncOrgField();

// Waitlist form: submit via fetch so we can show inline success/error
// state without leaving the page (Formspree's documented AJAX pattern).
const waitlistForm = document.getElementById("waitlistForm");
const waitlistStatus = document.getElementById("waitlistStatus");

if (waitlistForm) {
  waitlistForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const submitButton = waitlistForm.querySelector(".form-submit");

    waitlistStatus.textContent = "";
    waitlistStatus.className = "form-status";

    const hasCategoria = waitlistForm.querySelector('input[name="tipo_comunidad"]:checked');
    if (!hasCategoria) {
      waitlistStatus.textContent = "Elige al menos un tipo de comunidad.";
      waitlistStatus.classList.add("error");
      return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Enviando...";

    try {
      const response = await fetch(waitlistForm.action, {
        method: "POST",
        body: new FormData(waitlistForm),
        headers: { Accept: "application/json" },
      });

      if (response.ok) {
        waitlistForm.reset();
        waitlistStatus.textContent = "¡Listo! Te avisaremos apenas puedas sumarte a comuni.";
        waitlistStatus.classList.add("success");
      } else {
        throw new Error("request failed");
      }
    } catch {
      waitlistStatus.textContent = "No pudimos enviar tu respuesta. Intenta de nuevo en unos minutos.";
      waitlistStatus.classList.add("error");
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = "Unirme a la lista de espera";
    }
  });
}
