const SUPABASE_URL = "https://dzjlvrsemmnvzrumqiqr.supabase.co";
const SUPABASE_KEY = "sb_publishable_-aYOUBL93nEwcBBtcYuSWQ_N7X1XYxd";

const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

async function uploadFile(bucket, file) {
  if (!file) return null;

  const fileExt = file.name.split(".").pop();
  const fileName = `${Date.now()}-${Math.random()
    .toString(36)
    .substring(2)}.${fileExt}`;

  const { error } = await supabaseClient.storage
    .from(bucket)
    .upload(fileName, file);

  if (error) {
    alert("Erreur upload fichier : " + error.message);
    return null;
  }

  const { data } = supabaseClient.storage
    .from(bucket)
    .getPublicUrl(fileName);

  return data.publicUrl;
}

async function saveService() {
  const id = document.getElementById("serviceId").value;
  const title = document.getElementById("title").value.trim();
  const icon = document.getElementById("icon").value.trim();
  const display_order = document.getElementById("displayOrder").value;
  const description = document.getElementById("description").value.trim();
  const videoFile = document.getElementById("videoFile").files[0];

  if (!title || !description) {
    alert("Le titre et la description sont obligatoires");
    return;
  }

  const video_url = await uploadFile("service-videos", videoFile);

  const serviceData = {
    title,
    icon,
    display_order: display_order ? Number(display_order) : null,
    description
  };

  if (video_url) {
    serviceData.video_url = video_url;
  }

  let result;

  if (id) {
    result = await supabaseClient
      .from("services")
      .update(serviceData)
      .eq("id", id);
  } else {
    result = await supabaseClient
      .from("services")
      .insert([serviceData]);
  }

  if (result.error) {
    alert("Erreur enregistrement : " + result.error.message);
    return;
  }

  alert("Service enregistré ✅");
  resetForm();
  loadServices();
}

async function loadServices() {
  const { data, error } = await supabaseClient
    .from("services")
    .select("*")
    .order("display_order", { ascending: true });

  if (error) {
    alert("Erreur chargement services : " + error.message);
    return;
  }

  const container = document.getElementById("servicesList");
  container.innerHTML = "";

  data.forEach(service => {
    const div = document.createElement("div");
    div.className = "service-item";

    div.innerHTML = `
      <h3>${service.icon || ""} ${service.title}</h3>
      <p>${service.description}</p>
      <button onclick='editService(${JSON.stringify(service)})'>Modifier</button>
      <button onclick="deleteService('${service.id}')">Supprimer</button>
    `;

    container.appendChild(div);
  });
}

function editService(service) {
  document.getElementById("serviceId").value = service.id;
  document.getElementById("title").value = service.title || "";
  document.getElementById("icon").value = service.icon || "";
  document.getElementById("displayOrder").value = service.display_order || "";
  document.getElementById("description").value = service.description || "";

  window.scrollTo({ top: 0, behavior: "smooth" });
}

async function deleteService(id) {
  if (!confirm("Supprimer ce service ?")) return;

  const { error } = await supabaseClient
    .from("services")
    .delete()
    .eq("id", id);

  if (error) {
    alert("Erreur suppression : " + error.message);
    return;
  }

  alert("Service supprimé ✅");
  loadServices();
}

function resetForm() {
  document.getElementById("serviceId").value = "";
  document.getElementById("title").value = "";
  document.getElementById("icon").value = "";
  document.getElementById("displayOrder").value = "";
  document.getElementById("description").value = "";
  document.getElementById("videoFile").value = "";
}

loadServices();