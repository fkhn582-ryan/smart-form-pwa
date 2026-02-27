import { db } from "./firebase.js";
import {
  collection,
  getDocs,
  deleteDoc,
  doc
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

let formsData = [];
let currentQRUrl = "";

/* ===============================
   LOAD DASHBOARD
================================= */
async function loadDashboard() {
  try {
    const snap = await getDocs(collection(db, "forms"));
    formsData = snap.docs.map(d => ({ id: d.id, ...d.data() }));

    renderStats();
    renderForms(formsData);

  } catch (error) {
    console.error("Error loading forms:", error);
  }
}

/* ===============================
   RENDER STATS
================================= */
function renderStats() {

  const totalForms = formsData.length;
  const activeForms = formsData.filter(f => f.status === "active").length;
  const totalResponses = formsData.reduce(
    (sum, f) => sum + (f.responses || 0),
    0
  );

  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);

  const weekForms = formsData.filter(f => {
    if (!f.createdAt) return false;
    return new Date(f.createdAt.seconds * 1000) > weekAgo;
  }).length;

  document.getElementById("totalForms").innerText = totalForms;
  document.getElementById("activeForms").innerText = activeForms;
  document.getElementById("totalResponses").innerText = totalResponses;
  document.getElementById("weekForms").innerText = weekForms;
}

/* ===============================
   RENDER FORMS
================================= */
function renderForms(data) {

  const container = document.getElementById("formsList");
  container.innerHTML = "";

  if (!data.length) {
    container.innerHTML = "<p>No forms found.</p>";
    return;
  }

  data.forEach(form => {

    const div = document.createElement("div");
    div.className = "form-item";

    div.innerHTML = `
      <h4>${form.title || "Untitled Form"}</h4>
      <p>${form.description || ""}</p>

      <p class="field-count">
        ${form.fields ? form.fields.length : 0} fields
      </p>

      <div class="form-actions">
        <button class="preview-btn">Preview</button>
        <button class="edit-btn">Edit</button>
        <button class="qr-btn">QR</button>
        <button class="delete-btn">Delete</button>
      </div>
    `;

    container.appendChild(div);

    /* ===============================
       BUTTON EVENTS
    ================================= */

    // Preview
    div.querySelector(".preview-btn").addEventListener("click", () => {
      window.location.href = `preview.html?id=${form.id}`;
    });

    // Edit
    div.querySelector(".edit-btn").addEventListener("click", () => {
      window.location.href = `form_builder.html?id=${form.id}`;
    });

    // Delete
    div.querySelector(".delete-btn").addEventListener("click", async () => {
      const confirmDelete = confirm("Are you sure you want to delete this form?");
      if (!confirmDelete) return;

      await deleteDoc(doc(db, "forms", form.id));
      loadDashboard();
    });

    // QR BUTTON
    div.querySelector(".qr-btn").addEventListener("click", () => {

      const modal = document.getElementById("qrModal");
      const canvas = document.getElementById("modalQr");
      const titleEl = document.getElementById("qrFormTitle");
      const linkInput = document.getElementById("qrLinkInput");

      // Clear old QR
      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Set modal title
      titleEl.innerText = `Share Form - ${form.title || "Untitled Form"}`;

      // ✅ LIVE Firebase URL
      const baseURL = "https://smart-form-19bbb.web.app";
      currentQRUrl = `${baseURL}/preview.html?id=${form.id}`;

      // Put link inside input
      linkInput.value = currentQRUrl;

      // Generate QR
      QRCode.toCanvas(canvas, currentQRUrl, { width: 200 }, function (error) {
        if (error) console.error(error);
      });

      // Show modal
      modal.style.display = "flex";
    });

  }); // closes forEach
} // closes renderForms


/* ===============================
   SEARCH
================================= */
document.getElementById("searchInput")
  ?.addEventListener("input", e => {

    const value = e.target.value.toLowerCase();

    const filtered = formsData.filter(f =>
      (f.title || "").toLowerCase().includes(value)
    );

    renderForms(filtered);
  });

/* ===============================
   NEW FORM BUTTON
================================= */
document.getElementById("newFormBtn")
  ?.addEventListener("click", () => {
    window.location.href = "form_builder.html";
  });

/* ===============================
   MODAL CONTROLS
================================= */

// Close Modal
document.getElementById("closeQr").addEventListener("click", () => {
  document.getElementById("qrModal").style.display = "none";
});

// Download QR
document.getElementById("downloadBtn").addEventListener("click", () => {
  const canvas = document.getElementById("modalQr");
  const link = document.createElement("a");
  link.download = "form-qr.png";
  link.href = canvas.toDataURL();
  link.click();
});

// Share Link
document.getElementById("shareBtn").addEventListener("click", async () => {
  if (navigator.share) {
    await navigator.share({
      title: "Fill this form",
      url: currentQRUrl
    });
  } else {
    alert("Sharing not supported on this device");
  }
});

// Copy Link
document.getElementById("copyBtn").addEventListener("click", () => {
  const input = document.getElementById("qrLinkInput");
  input.select();
  input.setSelectionRange(0, 99999);

  navigator.clipboard.writeText(input.value);
  alert("Link copied!");
});

/* ===============================
   INIT
================================= */
loadDashboard();