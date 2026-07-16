// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAC1muNtwrWWXl1Et5Sb5nm9NCZF-aKR40",
  authDomain: "deeplender.firebaseapp.com",
  projectId: "deeplender",
  storageBucket: "deeplender.firebasestorage.app",
  messagingSenderId: "424579683481",
  appId: "1:424579683481:web:f2a1883f619840a3ae9408",
  measurementId: "G-726R5SR7QP"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);