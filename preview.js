import { db } from "./firebase.js";
import {
  doc,
  getDoc,
  addDoc,
  collection,
  updateDoc,
  increment
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

window.addEventListener("DOMContentLoaded", async () => {

  const form = document.getElementById("previewForm");
  const titleEl = document.getElementById("previewTitle");
  const descEl = document.getElementById("previewDesc");

  if (!form) return;

  const params = new URLSearchParams(window.location.search);
  const formId = params.get("id");

  let formData = null;

  /* ==========================
     LOAD FORM DATA
  ========================== */

  try {

    if (formId) {
      const snap = await getDoc(doc(db, "forms", formId));

      if (!snap.exists()) {
        form.innerHTML = "<p class='text-red-500 text-center'>Form not found</p>";
        return;
      }

      formData = snap.data();
    }

    if (!formData) {
      formData = JSON.parse(localStorage.getItem("currentPreview"));
    }

    if (!formData) {
      form.innerHTML = "<p class='text-red-500 text-center'>No form found</p>";
      return;
    }

  } catch (error) {
    console.error("Error loading form:", error);
    form.innerHTML = "<p class='text-red-500 text-center'>Error loading form</p>";
    return;
  }

  /* ==========================
     TITLE & DESCRIPTION
  ========================== */

  titleEl.textContent = formData.title || "Untitled Form";
  descEl.textContent = formData.description || "";

  if (formData.theme) {
    titleEl.style.color = formData.theme;
  }

  /* ==========================
     SHARE SECTION
  ========================== */

  const shareSection = document.getElementById("shareSection");
  const shareLinkInput = document.getElementById("shareLink");
  const copyBtn = document.getElementById("copyBtn");
  const whatsappBtn = document.getElementById("whatsappShare");

  if (formId && shareSection) {

    const shareURL = window.location.href;
    const formTitle = formData.title || "Registration Form";

    shareSection.classList.remove("hidden");

    if (shareLinkInput) shareLinkInput.value = shareURL;

    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        navigator.clipboard.writeText(shareURL);
        copyBtn.textContent = "Copied!";
        setTimeout(() => copyBtn.textContent = "Copy", 2000);
      });
    }

    if (whatsappBtn) {
      whatsappBtn.addEventListener("click", () => {
        const message =
          `Hey! Please register here:\n${formTitle}\n${shareURL}`;
        const waURL =
          "https://wa.me/?text=" + encodeURIComponent(message);
        window.open(waURL, "_blank");
      });
    }
  }

  /* ==========================
     GENERATE FIELDS
  ========================== */

  formData.fields?.forEach(field => {

    const wrapper = document.createElement("div");

    const label = document.createElement("label");
    label.className = "block font-semibold mb-1";
    label.innerHTML = field.label +
      (field.required ? " <span class='text-red-500'>*</span>" : "");

    wrapper.appendChild(label);

    let inputElement;

    switch (field.type) {

      case "Short Text":
        inputElement = document.createElement("input");
        inputElement.type = "text";
        break;

      case "Long Text":
        inputElement = document.createElement("textarea");
        break;

      case "Number":
        inputElement = document.createElement("input");
        inputElement.type = "number";
        break;

      case "Email":
        inputElement = document.createElement("input");
        inputElement.type = "email";
        break;

      case "Phone":
        inputElement = document.createElement("input");
        inputElement.type = "tel";
        break;

      case "Date":
        inputElement = document.createElement("input");
        inputElement.type = "date";
        break;

      case "Time":
        inputElement = document.createElement("input");
        inputElement.type = "time";
        break;

      case "Dropdown":
        inputElement = document.createElement("select");
        field.options?.forEach(opt => {
          const option = document.createElement("option");
          option.value = opt;
          option.textContent = opt;
          inputElement.appendChild(option);
        });
        break;

      case "Checkbox":
        inputElement = document.createElement("div");
        field.options?.forEach(opt => {
          const label = document.createElement("label");
          label.className = "block";

          const checkbox = document.createElement("input");
          checkbox.type = "checkbox";
          checkbox.value = opt;
          checkbox.name = field.label;

          label.appendChild(checkbox);
          label.append(" " + opt);
          inputElement.appendChild(label);
        });
        break;

      case "Single Choice":
        inputElement = document.createElement("div");
        field.options?.forEach(opt => {
          const label = document.createElement("label");
          label.className = "block";

          const radio = document.createElement("input");
          radio.type = "radio";
          radio.value = opt;
          radio.name = field.label;

          label.appendChild(radio);
          label.append(" " + opt);
          inputElement.appendChild(label);
        });
        break;

      default:
        inputElement = document.createElement("input");
        inputElement.type = "text";
    }

    if (inputElement.tagName !== "DIV") {
      inputElement.name = field.label;
      inputElement.className = "w-full border px-3 py-2 rounded-lg";
      if (field.required) inputElement.required = true;
    }

    wrapper.appendChild(inputElement);

    form.insertBefore(wrapper, form.querySelector("button"));
  });

  /* ==========================
     SUBMIT
  ========================== */

  form.addEventListener("submit", async (e) => {

    e.preventDefault();

    const response = {};
    const submitBtn = form.querySelector("button");
    if (submitBtn) submitBtn.disabled = true;

    for (const field of formData.fields) {

      if (field.type === "Checkbox") {

        const checked = [
          ...form.querySelectorAll(`input[name="${field.label}"]:checked`)
        ].map(el => el.value);

        if (field.required && checked.length === 0) {
          alert(`${field.label} is required`);
          submitBtn.disabled = false;
          return;
        }

        response[field.label] = checked;

      } else if (field.type === "Single Choice") {

        const selected =
          form.querySelector(`input[name="${field.label}"]:checked`);

        if (field.required && !selected) {
          alert(`${field.label} is required`);
          submitBtn.disabled = false;
          return;
        }

        response[field.label] = selected ? selected.value : "";

      } else {

        const input =
          form.querySelector(`[name="${field.label}"]`);

        const value = input ? input.value.trim() : "";

        if (field.required && !value) {
          alert(`${field.label} is required`);
          submitBtn.disabled = false;
          return;
        }

        response[field.label] = value;
      }
    }

    try {

      if (formId) {

        await addDoc(
          collection(db, "forms", formId, "responses"),
          { ...response, createdAt: new Date() }
        );

        await updateDoc(
          doc(db, "forms", formId),
          { responses: increment(1) }
        );
      }

      form.innerHTML = `
        <div class="bg-green-50 p-6 rounded-xl text-center">
          <h2 class="text-green-600 font-bold text-xl mb-3">
            ✅ Response Submitted Successfully
          </h2>
          <button onclick="location.reload()"
            class="mt-5 bg-indigo-600 text-white px-4 py-2 rounded-lg">
            Submit Another Response
          </button>
        </div>
      `;

    } catch (error) {
      console.error("Error submitting:", error);
      alert("Something went wrong. Try again.");
      submitBtn.disabled = false;
    }

  });

});