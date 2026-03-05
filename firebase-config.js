// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBG0ISgvCehuLC4hzsSK3_9SNGJUioSAfY",

    authDomain: "cyclex-6fe7f.firebaseapp.com",

    projectId: "cyclex-6fe7f",

    storageBucket: "cyclex-6fe7f.firebasestorage.app",

    messagingSenderId: "727528389114",

    appId: "1:727528389114:web:a88da289271e6d07398c43",

    measurementId: "G-5KGWBW6ELW"

};

// Initialize Firebase
const app = firebase.initializeApp(firebaseConfig);

// Initialize Firebase services
const auth = firebase.auth();
const db = firebase.firestore();
const storage = firebase.storage();