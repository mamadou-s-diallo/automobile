const SUPABASE_URL = "https://dzjlvrsemmnvzrumqiqr.supabase.co";
const SUPABASE_KEY = "sb_publishable_-aYOUBL93nEwcBBtcYuSWQ_N7X1XYxd";
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const WHATSAPP_NUMBER = "224613816381";

let services = [];
let currentService = null;

document.addEventListener("DOMContentLoaded", () => {
  setupMobileMenu();
  setupModalClosing();

  const page = document.body.dataset.page;

  if (page === "home") {
    initializeHomePage();
  }

  if (page === "service") {
    initializeServicePage();
  }
});

async function initializeHomePage() {
  await loadServicesForHome();
  startHeroSlider();
}

async function initializeServicePage() {
  await loadCurrentService();
}

function setupMobileMenu() {
  const toggle = document.getElementById("menuToggle");
  const nav = document.getElementById("mainNav");

  if (!toggle || !nav) {
    return;
  }

  toggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(isOpen));

    const icon = toggle.querySelector("i");
    if (icon) {
      icon.className = isOpen ? "fa-solid fa-xmark" : "fa-solid fa-bars";
    }
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");

      const icon = toggle.querySelector("i");
      if (icon) {
        icon.className = "fa-solid fa-bars";
      }
    });
  });
}

function setupModalClosing() {
  document.querySelectorAll(".modal").forEach((modal) => {
    modal.addEventListener("click", (event) => {
      if (event.target === modal) {
        closeModal(modal.id);
      }
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      document.querySelectorAll(".modal.is-open").forEach((modal) => {
        closeModal(modal.id);
      });
    }
  });
}

function openModal(id) {
  const modal = document.getElementById(id);

  if (!modal) {
    return;
  }

  modal.classList.add("is-open");
  document.body.classList.add("modal-open");
}

function closeModal(id) {
  const modal = document.getElementById(id);

  if (!modal) {
    return;
  }

  modal.classList.remove("is-open");

  if (!document.querySelector(".modal.is-open")) {
    document.body.classList.remove("modal-open");
  }
}

function openDevis() {
  openModal("devisModal");
}

function closeDevis() {
  closeModal("devisModal");
}

function openReservation(serviceTitle = "") {
  openModal("reservationModal");

  if (serviceTitle) {
    const select = document.getElementById("service");
    if (select) {
      select.value = serviceTitle;
    }
  }
}

function closeReservation() {
  closeModal("reservationModal");
}

function getValue(id) {
  const element = document.getElementById(id);
  return element ? element.value.trim() : "";
}

function sendDevis() {
  const nom = getValue("d_nom");
  const email = getValue("d_email");
  const tel = getValue("d_tel");
  const marque = getValue("d_marque");
  const modele = getValue("d_modele");
  const annee = getValue("d_annee");
  const km = getValue("d_km");
  const probleme = getValue("d_probleme");

  if (!nom || !email || !probleme) {
    alert("Veuillez remplir le nom, l’adresse e-mail et la description du problème.");
    return;
  }

  const message = encodeURIComponent(
    `Demande de devis 🚗
Nom : ${nom}
E-mail : ${email}
Téléphone : ${tel || "Non renseigné"}
Véhicule : ${marque || "Non renseigné"} ${modele || ""} ${annee ? `(${annee})` : ""}
Kilométrage : ${km || "Non renseigné"}
Problème : ${probleme}`
  );

  window.open(
    `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`,
    "_blank",
    "noopener"
  );

  closeDevis();
}

function sendReservation() {
  const name = getValue("name");
  const email = getValue("email");
  const date = getValue("date");
  const time = getValue("time");
  const service = getValue("service");

  if (!name || !email || !date || !time || !service) {
    alert("Veuillez remplir tous les champs de la réservation.");
    return;
  }

  const message = encodeURIComponent(
    `Nouvelle réservation 🚗
Nom : ${name}
E-mail : ${email}
Service : ${service}
Date : ${date}
Heure : ${time}`
  );

  window.open(
    `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`,
    "_blank",
    "noopener"
  );

  closeReservation();
}

async function fetchServices() {
  const { data, error } = await supabaseClient
    .from("services")
    .select("*")
    .order("display_order", { ascending: true, nullsFirst: false })
    .order("created_at", { ascending: true });

  if (error) {
    throw error;
  }

  services = data || [];
  return services;
}

async function loadServicesForHome() {
  const container = document.getElementById("servicesButtons");
  const select = document.getElementById("service");

  try {
    const data = await fetchServices();

    if (container) {
      container.innerHTML = "";

      if (data.length === 0) {
        container.innerHTML = `
          <div class="error-card">
            <i class="fa-solid fa-circle-info"></i>
            Aucune prestation n’est disponible pour le moment.
          </div>
        `;
      } else {
        data.forEach((service) => {
          container.appendChild(createServiceCard(service));
        });
      }
    }

    if (select) {
      fillServiceSelect(select, data);
    }
  } catch (error) {
    console.error("Erreur lors du chargement des services :", error);

    if (container) {
      container.innerHTML = `
        <div class="error-card">
          <i class="fa-solid fa-triangle-exclamation"></i>
          Impossible de charger les services. Veuillez réessayer plus tard.
        </div>
      `;
    }

    if (select) {
      select.innerHTML = '<option value="">Services indisponibles</option>';
    }
  }
}

function createServiceCard(service) {
  const link = document.createElement("a");
  link.className = "service-card";
  link.href = `service.html?id=${encodeURIComponent(service.id)}`;

  const icon = service.icon ? escapeHtml(service.icon) : "🔧";
  const title = escapeHtml(service.title || "Service automobile");
  const summary = escapeHtml(createSummary(service.description));

  link.innerHTML = `
    <div class="service-card-icon">${icon}</div>
    <h3>${title}</h3>
    <p>${summary}</p>
    <span class="service-card-link">
      Découvrir la prestation
      <i class="fa-solid fa-arrow-right"></i>
    </span>
  `;

  return link;
}

function fillServiceSelect(select, data) {
  select.innerHTML = '<option value="">Choisir un service</option>';

  data.forEach((service) => {
    const option = document.createElement("option");
    option.value = service.title;
    option.textContent = `${service.icon || ""} ${service.title}`.trim();
    select.appendChild(option);
  });

  const other = document.createElement("option");
  other.value = "Autre";
  other.textContent = "Autre";
  select.appendChild(other);
}

function createSummary(text, maxLength = 125) {
  const normalized = String(text || "")
    .replace(/\s+/g, " ")
    .trim();

  if (!normalized) {
    return "Découvrez cette prestation proposée par Speed Garage PRO.";
  }

  if (normalized.length <= maxLength) {
    return normalized;
  }

  return `${normalized.slice(0, maxLength).trim()}…`;
}

async function loadCurrentService() {
  const loading = document.getElementById("serviceLoading");
  const content = document.getElementById("serviceContent");
  const errorBox = document.getElementById("serviceError");

  const params = new URLSearchParams(window.location.search);
  const serviceId = params.get("id");

  if (!serviceId) {
    showServiceError(loading, content, errorBox);
    return;
  }

  try {
    const { data, error } = await supabaseClient
      .from("services")
      .select("*")
      .eq("id", serviceId)
      .single();

    if (error || !data) {
      throw error || new Error("Service introuvable");
    }

    currentService = data;
    renderCurrentService(data);

    if (loading) {
      loading.style.display = "none";
    }

    if (errorBox) {
      errorBox.hidden = true;
    }

    if (content) {
      content.hidden = false;
    }
  } catch (error) {
    console.error("Erreur lors du chargement du service :", error);
    showServiceError(loading, content, errorBox);
  }
}

function renderCurrentService(service) {
  const title = document.getElementById("serviceTitle");
  const description = document.getElementById("serviceDescription");
  const icon = document.getElementById("serviceIcon");
  const image = document.getElementById("serviceImage");
  const video = document.getElementById("serviceVideo");

  document.title = `${service.title} | Speed Garage PRO`;

  if (title) {
    title.textContent = service.title || "Service automobile";
  }

  if (description) {
    description.textContent =
      service.description ||
      "Contactez Speed Garage PRO pour obtenir davantage d’informations sur cette prestation.";
  }

  if (icon) {
    icon.textContent = service.icon || "🔧";
  }

  if (image) {
    const localImage = chooseServiceImage(service.title);
    image.src = localImage;
    image.alt = `Illustration du service ${service.title || "automobile"}`;
    image.hidden = false;
  }

  if (video && service.video_url) {
    video.src = service.video_url;
    video.hidden = false;

    if (image) {
      image.hidden = true;
    }
  }
}

function showServiceError(loading, content, errorBox) {
  if (loading) {
    loading.style.display = "none";
  }

  if (content) {
    content.hidden = true;
  }

  if (errorBox) {
    errorBox.hidden = false;
  }
}

function normalizeText(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function chooseServiceImage(title) {
  const normalized = normalizeText(title);

  if (normalized.includes("clim")) {
    return "image/climatisation.jpeg";
  }

  if (
    normalized.includes("pneu") ||
    normalized.includes("roue")
  ) {
    return "image/reparation_auto.jpeg";
  }

  if (
    normalized.includes("diagnostic") ||
    normalized.includes("controle")
  ) {
    return "image/diagnostic_auto.jpg";
  }

  if (
    normalized.includes("revision") ||
    normalized.includes("entretien")
  ) {
    return "image/nos-services-complets.jpeg";
  }

  if (
    normalized.includes("frein") ||
    normalized.includes("courroie")
  ) {
    return "image/service.png";
  }

  return "image/nos-services-complets.jpeg";
}

function reserveCurrentService() {
  if (!currentService) {
    return;
  }

  const message = encodeURIComponent(
    `Bonjour, je souhaite prendre rendez-vous pour le service : ${currentService.title}.`
  );

  window.open(
    `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`,
    "_blank",
    "noopener"
  );
}

function quoteCurrentService() {
  if (!currentService) {
    return;
  }

  const message = encodeURIComponent(
    `Bonjour, je souhaite demander un devis pour le service : ${currentService.title}.`
  );

  window.open(
    `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`,
    "_blank",
    "noopener"
  );
}

function startHeroSlider() {
  const sliderImage = document.getElementById("sliderImage");

  if (!sliderImage) {
    return;
  }

  const images = [
    "image/reparation_auto.jpeg",
    "image/nos-services-complets.jpeg",
    "image/climatisation.jpeg",
    "image/Mercedes_C.jpg",
    "image/Toyota-RAV4.jpg"
  ];

  let current = 0;

  window.setInterval(() => {
    current = (current + 1) % images.length;
    sliderImage.style.opacity = "0";

    window.setTimeout(() => {
      sliderImage.src = images[current];
      sliderImage.style.opacity = "1";
    }, 220);
  }, 3500);
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
