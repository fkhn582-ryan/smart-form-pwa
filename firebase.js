import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBixlcdLhBvX6h9tSrgRKb2920PRZEf-gk",
  authDomain: "smart-form-19bbb.firebaseapp.com",
  projectId: "smart-form-19bbb",
  storageBucket: "smart-form-19bbb.appspot.com",
  messagingSenderId: "191243663474",
  appId: "1:191243663474:web:4d654b519e098d1c372aeb"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// ✅ EXPORT THESE (THIS IS THE FIX)
export const auth = getAuth(app);
export const db = getFirestore(app);

// Signup function
window.signup = function () {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  createUserWithEmailAndPassword(auth, email, password)
    .then(() => {
      alert("Signup successful ✅");
      window.location.href = "login.html";
    })
    .catch((error) => {
      alert(error.message);
    });
};
