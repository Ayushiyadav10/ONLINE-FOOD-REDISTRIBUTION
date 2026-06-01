// ================= UTILITY =================
function $id(id) {
  return document.getElementById(id);
}

// ================= LOGIN CHECK =================
const loggedInUser = JSON.parse(localStorage.getItem("user"));

if (!loggedInUser) {
  alert("Please login first");
  window.location.href = "index.html";
}

// ================= MAPS =================
let donorMap, donorMarker;
let ngoMap;
let ngoMarkers = [];

// DONOR MAP
if ($id("donor-map")) {
  donorMap = L.map("donor-map").setView([28.6139, 77.2090], 12);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "© OpenStreetMap"
  }).addTo(donorMap);

  setTimeout(() => donorMap.invalidateSize(), 500);
}

// NGO MAP
if ($id("ngo-map")) {
  ngoMap = L.map("ngo-map").setView([28.6139, 77.2090], 11);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "© OpenStreetMap"
  }).addTo(ngoMap);

  setTimeout(() => ngoMap.invalidateSize(), 500);
}

// ================= LOCATION =================
async function getCoordinates(location) {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(location)}`
    );
    const data = await res.json();

    if (!data.length) return null;

    return {
      lat: parseFloat(data[0].lat),
      lon: parseFloat(data[0].lon)
    };
  } catch {
    return null;
  }
}

// ================= CREATE FOOD =================
const foodForm = $id("food-form");

if (foodForm) {
  foodForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const foodName = $id("food-name").value;
    const quantity = $id("food-qty").value;
    const location = $id("food-location").value;

    const coords = await getCoordinates(location);

    if (coords && donorMap) {
      if (donorMarker) donorMap.removeLayer(donorMarker);

      donorMarker = L.marker([coords.lat, coords.lon])
        .addTo(donorMap)
        .bindPopup(location)
        .openPopup();

      donorMap.setView([coords.lat, coords.lon], 14);
    }

    await fetch("http://localhost:5000/food/create", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        donorName: loggedInUser.name,
        foodName,
        quantity,
        location
      })
    });

    alert("Food listing created");
    foodForm.reset();

    loadDonorListings();
  });
}

// ================= NGO LISTINGS =================
const ngoListings = $id("ngo-listings");
const filterSelect = $id("status-filter");

async function loadNgoListings() {
  if (!ngoListings) return;

  const res = await fetch("http://localhost:5000/food/all");
  const data = await res.json();

  ngoListings.innerHTML = "";

  // clear old markers
  if (ngoMap) {
    ngoMarkers.forEach(m => ngoMap.removeLayer(m));
    ngoMarkers = [];
  }

  let total = data.length;
  let pending = 0;
  let completed = 0;

  const filter = filterSelect ? filterSelect.value : "All";

  for (const food of data) {

    if (food.status === "Pending") pending++;
    if (food.status === "Completed") completed++;

    if (filter !== "All" && food.status !== filter) continue;

    let actionButton = "";
    let statusColor = "";

    if (food.status === "Pending") {
      actionButton = `<button class="btn-primary" onclick="updateStatus('${food._id}','Accepted')">Accept</button>`;
      statusColor = "text-yellow-400";
    } else if (food.status === "Accepted") {
      actionButton = `<button class="btn-secondary" onclick="updateStatus('${food._id}','Completed')">Complete</button>`;
      statusColor = "text-blue-400";
    } else {
      actionButton = `<button class="btn-outline text-red-400" onclick="deleteFood('${food._id}')">Delete</button>`;
      statusColor = "text-green-400";
    }

    ngoListings.innerHTML += `
      <div class="rounded-lg p-4 bg-white/4 flex justify-between items-center">
        <div>
          <div class="font-semibold">${food.foodName}</div>
          <div class="text-xs text-white/60">
            ${food.quantity} meals • ${food.location}
          </div>
          <div class="${statusColor} text-xs font-semibold">
            ● ${food.status}
          </div>
        </div>
        ${actionButton}
      </div>
    `;

    // map markers
    if (ngoMap) {
      const coords = await getCoordinates(food.location);
      if (!coords) continue;

      const marker = L.marker([coords.lat, coords.lon])
        .addTo(ngoMap)
        .bindPopup(`${food.foodName} (${food.status})`);

      ngoMarkers.push(marker);
    }
  }

  // update stats
  if ($id("stat-total")) $id("stat-total").innerText = total;
  if ($id("stat-pending")) $id("stat-pending").innerText = pending;
  if ($id("stat-completed")) $id("stat-completed").innerText = completed;

  // empty state
  if (ngoListings.innerHTML === "") {
    ngoListings.innerHTML = `
      <div class="text-center text-white/60 py-10">
        No food listings available 🍽️
      </div>
    `;
  }
}

loadNgoListings();

if (filterSelect) {
  filterSelect.addEventListener("change", loadNgoListings);
}

// ================= DONOR LISTINGS =================
const donorListings = $id("donor-listings");

async function loadDonorListings() {
  if (!donorListings) return;

  const res = await fetch("http://localhost:5000/food/all");
  const data = await res.json();

  donorListings.innerHTML = "";

  const myListings = data.filter(
    food => food.donorName === loggedInUser.name
  );

  if (!myListings.length) {
    donorListings.innerHTML = `
      <div class="text-white/60">No listings yet</div>
    `;
    return;
  }

  myListings.forEach(food => {
    let statusColor = "";

    if (food.status === "Pending") statusColor = "text-yellow-400";
    else if (food.status === "Accepted") statusColor = "text-blue-400";
    else statusColor = "text-green-400";

    donorListings.innerHTML += `
      <div class="rounded-lg p-4 bg-white/4 flex justify-between items-center">
        <div>
          <div class="font-semibold">${food.foodName}</div>
          <div class="text-xs text-white/60">
            ${food.quantity} meals • ${food.location}
          </div>
        </div>
        <div class="${statusColor} font-semibold">
          ● ${food.status}
        </div>
      </div>
    `;
  });
}

loadDonorListings();

// ================= ACTIVITY LOG =================
function logActivity(text) {
  const log = $id("activity-log");
  if (!log) return;

  const item = document.createElement("p");
  item.innerText = text;
  log.prepend(item);
}

// ================= ACTIONS =================
function updateStatus(id, status) {
  fetch(`http://localhost:5000/food/status/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status })
  }).then(() => {
    logActivity(`Updated status to ${status}`);
    loadNgoListings();
  });
}

function deleteFood(id) {
  if (!confirm("Delete this listing?")) return;

  fetch(`http://localhost:5000/food/delete/${id}`, {
    method: "DELETE"
  }).then(() => {
    logActivity("Deleted a listing");
    loadNgoListings();
  });
}




// ================= LOGOUT =================
const logoutBtn = $id("logout-btn");

if (logoutBtn) {
  logoutBtn.addEventListener("click", () => {
    localStorage.clear();
    window.location.href = "index.html";
  });
}