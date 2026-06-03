// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyCb6TQeByBeundfsXc7tY8LsSIGIpuyEnM",
    authDomain: "pixel-coins-web-app.firebaseapp.com",
    projectId: "pixel-coins-web-app",
    storageBucket: "pixel-coins-web-app.firebasestorage.app",
    messagingSenderId: "19376811235",
    appId: "1:19376811235:web:cde87d4448c6719617a9d6"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Отримуємо доступ до сервісу авторизації і одразу його ЕКСПОРТУЄМО
export const auth = getAuth(app);