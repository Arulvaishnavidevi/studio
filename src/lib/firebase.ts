import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  "projectId": "studio-2612732870-d6248",
  "appId": "1:226954662601:web:18c9d0c65933fbcf483318",
  "apiKey": "AIzaSyD43e2H_W1He-8PIOSQxkkRy7-VZ8aK8fE",
  "authDomain": "studio-2612732870-d6248.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "226954662601"
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);

export { app, auth };
