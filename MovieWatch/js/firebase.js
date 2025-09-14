import { initializeApp } from "https://www.gstatic.com/firebasejs/9.6.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/9.6.0/firebase-auth.js";
import { getDatabase } from "https://www.gstatic.com/firebasejs/9.6.0/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyC9GYr8ALX45MvX_OxFtl678e9JZ01DM0I",
  authDomain: "watchmovie-d0131.firebaseapp.com",
  databaseURL: "https://watchmovie-d0131-default-rtdb.firebaseio.com",
  projectId: "watchmovie-d0131",
  storageBucket: "watchmovie-d0131.firebasestorage.app",
  messagingSenderId: "563531914528",
  appId: "1:563531914528:web:bf809253075f685dddcb45",
  measurementId: "G-21WG5EVF5D"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const database = getDatabase(app);

export{auth, database};