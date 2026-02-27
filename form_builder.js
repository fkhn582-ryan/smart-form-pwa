import { db, auth } from "./firebase.js";

import { 
  collection, 
  addDoc, 
  doc, 
  getDoc, 
  updateDoc 
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

import { 
  onAuthStateChanged 
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

// ===============================
// Form State
// ===============================


let formData = {
  title: "Untitled Form",
  theme: "#6366f1",
  fields: []
};

// ===============================
// Elements
// ===============================

const formFields = document.getElementById("formFields");
const saveBtn = document.getElementById("saveToFirebase");

// ===============================
// Load Saved Form
// ===============================

const params = new URLSearchParams(window.location.search);
const formId = params.get("id");

async function initForm() {

  if (formId) {
    // ✅ EDIT MODE
    await loadFormFromFirebase();

  } else {
    // ✅ NEW FORM MODE
    localStorage.removeItem("smartForm");

    formData = {
      title: "Untitled Form",
      theme: "#6366f1",
      fields: []
    };

    renderFields();
  }
}

initForm();

// ===============================
// Save Form
// ===============================

function saveForm() {
  localStorage.setItem("smartForm", JSON.stringify(formData));
}

// ===============================
// Input Preview Generator
// ===============================

function getInputHTML(type, options = []) {
  switch (type) {
    case "Short Text":
      return `<input type="text" class="preview">`;

    case "Long Text":
      return `<textarea class="preview"></textarea>`;

    case "Number":
      return `<input type="number" class="preview">`;

    case "Email":
      return `<input type="email" class="preview">`;

    case "Phone":
      return `<input type="tel" class="preview">`;

    case "Date":
      return `<input type="date" class="preview">`;

    case "Time":
      return `<input type="time" class="preview">`;

    case "Checkbox":
      return options
        .map(
          opt => `
          <label class="radio-option">
            <input type="checkbox" disabled> ${opt}
          </label>`
        )
        .join("");

    case "Single Choice":
      return options
        .map(
          opt => `
          <label class="radio-option">
            <input type="radio" disabled> ${opt}
          </label>`
        )
        .join("");

    case "Dropdown":
      return `
        <select class="preview">
          ${options.map(opt => `<option>${opt}</option>`).join("")}
        </select>
      `;

    default:
      return `<input type="text" class="preview">`;
  }
}

// ===============================
// Render Fields
// ===============================

function renderFields() {
  if (!formFields) return;

  formFields.innerHTML = "";

  formData.fields.forEach((field, index) => {
    // ✅ Safe defaults
    const label = field.label || "";
    const placeholder = field.placeholder || "";
    const options = field.options || [];
    const isRequired = field.required || false;

    const showOptions = ["Checkbox", "Single Choice", "Dropdown"].includes(
      field.type
    );

    const card = document.createElement("div");
    card.className = "field-card";

    card.innerHTML = `
      <!-- HEADER -->
      <div class="field-header">
        <div class="left">
          <span class="drag">⋮⋮</span>
          <span class="badge">${field.type}</span>
          <span class="title">${label || "Untitled Field"}</span>
        </div>
        <button class="delete-btn" data-index="${index}">🗑</button>
      </div>

      <!-- LABEL + PLACEHOLDER -->
      <div class="row-2">
        <div>
          <label>Field Label</label>
          <input class="label-input"
                 data-index="${index}"
                 value="${label}"
                 placeholder="Enter field label">
        </div>

        <div>
          <label>Placeholder Text</label>
          <input class="placeholder-input"
                 data-index="${index}"
                 value="${placeholder}"
                 placeholder="Enter placeholder">
        </div>
      </div>

      ${
        showOptions
          ? `
        <!-- OPTIONS -->
        <div class="options-block">
          <label>Options</label>

          ${options
            .map(
              (opt, i) => `
            <div class="option-row">
              <input class="option-input"
                     data-field="${index}"
                     data-opt="${i}"
                     value="${opt || ""}"
                     placeholder="Option ${i + 1}">
              <button class="delete-option"
                      data-field="${index}"
                      data-opt="${i}">✕</button>
            </div>
          `
            )
            .join("")}

          <button class="add-option full" data-index="${index}">
            + Add Option
          </button>
        </div>
      `
          : `
        <div class="preview-input">
          ${getInputHTML(field.type, options)}
        </div>
      `
      }

      <!-- REQUIRED -->
      <div class="required-row">
        <span>Required Field</span>

        <label class="switch">
          <input type="checkbox"
                 class="required-toggle"
                 data-index="${index}"
                 ${isRequired ? "checked" : ""}>
          <span class="slider"></span>
        </label>
      </div>
    `;

    formFields.appendChild(card);
  });

  attachEvents();
}
async function loadFormFromFirebase() {

  if (!formId) return; // If creating new form, do nothing

  try {
    const snap = await getDoc(doc(db, "forms", formId));

    if (snap.exists()) {
      const data = snap.data();

      formData = {
        title: data.title,
        theme: data.theme,
        fields: data.fields || []
      };

      document.getElementById("formTitle").value = data.title || "";
      document.getElementById("formDesc").value = data.description || "";

      renderFields(); // 🔥 THIS loads old fields into UI
    }

  } catch (error) {
    console.error("Error loading form:", error);
  }
}

// ===============================
// Field Events
// ===============================

function attachEvents() {
  // LABEL
  document.querySelectorAll(".label-input").forEach(input => {
    input.oninput = () => {
      const i = input.dataset.index;
      formData.fields[i].label = input.value;
      saveForm();
    };
  });

  // PLACEHOLDER
  document.querySelectorAll(".placeholder-input").forEach(input => {
    input.oninput = () => {
      const i = input.dataset.index;
      formData.fields[i].placeholder = input.value;
      saveForm();
    };
  });

  // REQUIRED
  document.querySelectorAll(".required-toggle").forEach(toggle => {
    toggle.onchange = () => {
      const i = toggle.dataset.index;
      formData.fields[i].required = toggle.checked;
      saveForm();
    };
  });

  // DELETE FIELD
  document.querySelectorAll(".delete-btn").forEach(btn => {
    btn.onclick = () => {
      const i = btn.dataset.index;
      formData.fields.splice(i, 1);
      renderFields();
      saveForm();
    };
  });

  // OPTION TEXT CHANGE
  document.querySelectorAll(".option-input").forEach(input => {
    input.oninput = () => {
      const fieldIndex = input.dataset.field;
      const optIndex = input.dataset.opt;

      formData.fields[fieldIndex].options[optIndex] = input.value;
      saveForm();
    };
  });

  // ADD OPTION
  document.querySelectorAll(".add-option").forEach(btn => {
    btn.onclick = () => {
      const i = btn.dataset.index;
      formData.fields[i].options.push("New Option");
      renderFields();
      saveForm();
    };
  });

  // DELETE OPTION
  document.querySelectorAll(".delete-option").forEach(btn => {
    btn.onclick = () => {
      const fieldIndex = btn.dataset.field;
      const optIndex = btn.dataset.opt;

      formData.fields[fieldIndex].options.splice(optIndex, 1);
      renderFields();
      saveForm();
    };
  });
}

// ===============================
// Add Field (Sidebar Click)
// ===============================

document.querySelectorAll(".box").forEach(box => {
  box.onclick = () => {
    const type = box.querySelector("span").innerText;

    const field = {
      id: Date.now(),
      type,
      label: "Untitled Field",
      placeholder: "",
      required: false,
      options:
        type === "Checkbox" ||
        type === "Single Choice" ||
        type === "Dropdown"
          ? ["Option 1", "Option 2"]
          : []
    };

    formData.fields.push(field);
    renderFields();
    saveForm();
  };
});
document.querySelectorAll(".add-option").forEach(btn => {
  btn.onclick = () => {
    const i = btn.dataset.index;
    formData.fields[i].options.push("New Option");
    renderFields();
    saveForm();
  };
});
document.querySelectorAll(".option-input").forEach(input => {
  input.oninput = () => {
    const f = input.dataset.field;
    const o = input.dataset.opt;
    formData.fields[f].options[o] = input.value;
    saveForm();
  };
});
document.querySelectorAll(".delete-option").forEach(btn => {
  btn.onclick = () => {
    const f = btn.dataset.field;
    const o = btn.dataset.opt;
    formData.fields[f].options.splice(o, 1);
    renderFields();
    saveForm();
  };
});

// ===============================
// Firebase Save
// ===============================

if (saveBtn) {
  saveBtn.addEventListener("click", async () => {

    onAuthStateChanged(auth, async (user) => {

      if (!user) {
        alert("Login required!");
        return;
      }

      try {

        const title = document.getElementById("formTitle").value;
        const desc = document.getElementById("formDesc").value;

        let docRef;

        if (formId) {
          // ✅ UPDATE EXISTING FORM
          await updateDoc(doc(db, "forms", formId), {
            title,
            description: desc,
            fields: formData.fields,
            theme: formData.theme,
            updatedAt: new Date()
          });

          docRef = { id: formId };

        } else {
          // ✅ CREATE NEW FORM
          docRef = await addDoc(collection(db, "forms"), {
            title,
            description: desc,
            fields: formData.fields,
            theme: formData.theme,
            createdBy: user.uid,
            createdAt: new Date(),
            responses: 0
          });
        }

        alert("Saved Successfully ✅");

        window.location.href = `preview.html?id=${docRef.id}`;

      } catch (err) {
        console.error(err);
        alert("Save failed ❌");
      }

    });

  });
}