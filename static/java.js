
/* OUVERTURE / FERMETURE DES MODALS */
const SUPABASE_URL = "https://dzjlvrsemmnvzrumqiqr.supabase.co";

const SUPABASE_KEY = "sb_publishable_-aYOUBL93nEwcBBtcYuSWQ_N7X1XYxd";

const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

function openDevis() { document.getElementById('devisModal').style.display = 'flex'; }
function closeDevis() { document.getElementById('devisModal').style.display = 'none'; }

function openReservation() { document.getElementById('reservationModal').style.display = 'flex'; }
function closeReservation() { document.getElementById('reservationModal').style.display = 'none'; }

/* ENVOI DU DEVIS */
function sendDevis() {
  const nom = d_nom.value;
  const email = d_email.value;
  const tel = d_tel.value;
  const marque = d_marque.value;
  const modele = d_modele.value;
  const annee = d_annee.value;
  const km = d_km.value;
  const probleme = d_probleme.value;

  if(!nom || !email || !probleme){
    alert('Veuillez remplir les champs obligatoires');
    return;
  }

  const message = encodeURIComponent(
    `Demande de devis 🚗\nNom: ${nom}\nEmail: ${email}\nTel: ${tel}\nVéhicule: ${marque} ${modele} (${annee})\nKM: ${km}\nProblème: ${probleme}`
  );

  window.open(`https://wa.me/224613816381?text=${message}`, '_blank');
  alert('Demande envoyée ✅');
  closeDevis();
}

/* ENVOI RÉSERVATION */
function sendReservation() {
  const name = document.getElementById('name').value;
  const email = document.getElementById('email').value;
  const date = document.getElementById('date').value;
  const time = document.getElementById('time').value;
  const service = document.getElementById('service').value;

  if(!name || !email || !date || !time || !service){
    alert('Veuillez remplir tous les champs');
    return;
  }

  const subject = encodeURIComponent('Nouvelle réservation garage');
  const body = encodeURIComponent(
    `Nom: ${name}\nEmail: ${email}\nService: ${service}\nDate: ${date}\nHeure: ${time}`
  );

  window.open(`mailto:speedgaragepro3@gmail.com?subject=${subject}&body=${body}`);

  const message = encodeURIComponent(
    `Nouvelle réservation 🚗\nNom: ${name}\nEmail: ${email}\nService: ${service}\nDate: ${date}\nHeure: ${time}`
  );

  window.open(`https://wa.me/224613816381?text=${message}`, '_blank');

  alert('Réservation envoyée ✅');
  closeReservation();
}


let services = [];

async function loadServices() {
  const { data, error } = await supabaseClient
    .from("services")
    .select("*")
    .order("created_at", { ascending: true });

  if (error) {
    console.error(error);
    alert("Erreur lors du chargement des services depuis Supabase");
    return;
  }

  services = data;
  const container = document.getElementById("servicesButtons");
container.innerHTML = "";

services.forEach(service => {
  const button = document.createElement("button");
  button.className = "btn btn-red";
  button.textContent = `${service.icon || ""} ${service.title}`;

  button.onclick = () => showService(service.title);

  container.appendChild(button);
});
}

async function showService(type) {
  if (services.length === 0) {
    await loadServices();
  }

  const service = services.find(s => s.title === type);

  if (!service) {
    alert("Service introuvable dans Supabase : " + type);
    return;
  }

  document.getElementById("serviceDetail").style.display = "flex";
  document.getElementById("serviceTitle").textContent = service.title;
  document.getElementById("serviceDescription").textContent = service.description;

  const video = document.getElementById("serviceVideo");

  if (service.video_url) {
    video.src = service.video_url;
    video.style.display = "block";
  } else {
    video.removeAttribute("src");
    video.style.display = "none";
  }
}

loadServices();

function openEntretien() {
  document.getElementById('entretienModal').style.display = 'flex';
}

function closeEntretien() {
  document.getElementById('entretienModal').style.display = 'none';
}

let selectedService = "";

function selectService(element) {
  // enlever sélection précédente
  document.querySelectorAll('.selectable').forEach(el => {
    el.classList.remove('selected');
  });

  // ajouter sélection
  element.classList.add('selected');

  // stocker valeur
  selectedService = element.innerText;
}
function goToReservation() {
  if (!selectedService) {
    alert("Veuillez choisir une prestation");
    return;
  }

  // fermer modal entretien
  closeEntretien();

  // ouvrir réservation
  openReservation();

  // remplir automatiquement le service
  document.getElementById("service").value = selectedService;
}
function quickSelect(btn) {
  // reset visuel
  document.querySelectorAll('.service-btn').forEach(b => {
    b.classList.remove('selected');
  });

  btn.classList.add('selected');

  const service = btn.innerText;

  // message WhatsApp direct
  const message = encodeURIComponent(
    `Bonjour 🚗\nJe souhaite un service : ${service}`
  );

  window.open(`https://wa.me/224613816381?text=${message}`, '_blank');
}
function selectServiceAndReserve(btn) {

  // effet visuel sélection
  document.querySelectorAll('.service-btn').forEach(b => {
    b.classList.remove('selected');
  });

  btn.classList.add('selected');

  const service = btn.innerText;

  // ouvrir la réservation
  openReservation();

  // remplir automatiquement le champ service
  document.getElementById("service").value = service;
}
function selectAndOpen(service) {

  // ouvrir le formulaire
  openReservation();

  // attendre que le modal soit visible
  setTimeout(() => {

    const select = document.getElementById("service");

    // sélectionner automatiquement la bonne option
    for (let i = 0; i < select.options.length; i++) {
      if (select.options[i].value === service) {
        select.selectedIndex = i;
        break;
      }
    }

  }, 200);
}
/*const firebaseConfig = {
  apiKey: "TON_API_KEY",
  authDomain: "TON_PROJET.firebaseapp.com",
  projectId: "TON_PROJET",
  storageBucket: "TON_PROJET.appspot.com",
  messagingSenderId: "XXXX",
  appId: "XXXX"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();*/

/* ===== SLIDER AUTOMATIQUE ===== */

const images = [
  "image/reparation_auto.jpeg",
  "image/nos-services-complets.jpeg",
  "image/climatisation.jpeg",
  "image/Mercedes_C.jpg",
  "image/Toyota-RAV4.jpg"
];

let current = 0;

function changeImage() {
  current++;

  if(current >= images.length){
    current = 0;
  }

  document.getElementById("sliderImage").src = images[current];
}

/* changement toutes les 3 secondes */
setInterval(changeImage, 3000);
