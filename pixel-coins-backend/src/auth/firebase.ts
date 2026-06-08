import * as admin from 'firebase-admin';

let initialized = false;

export function initFirebase() {
  if (initialized) return;

  let projectId = process.env.FIREBASE_PROJECT_ID;
  let clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  let privateKey = process.env.FIREBASE_PRIVATE_KEY;

  // Strip surrounding quotes if present
  if (projectId?.startsWith('"') && projectId.endsWith('"')) {
    projectId = projectId.slice(1, -1);
  }
  if (clientEmail?.startsWith('"') && clientEmail.endsWith('"')) {
    clientEmail = clientEmail.slice(1, -1);
  }
  if (privateKey?.startsWith('"') && privateKey.endsWith('"')) {
    privateKey = privateKey.slice(1, -1);
  }

  // Handle newlines in private key
  if (privateKey) {
    privateKey = privateKey.replace(/\\n/g, '\n');
  }

  if (!projectId || !clientEmail || !privateKey || privateKey.includes('your-key-here')) {
    console.warn(
      '⚠️  Firebase Admin credentials not configured. Auth will reject all requests.\n' +
      '   Set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY in .env',
    );
    initialized = true;
    return;
  }

  try {
    admin.initializeApp({
      credential: admin.credential.cert({ projectId, clientEmail, privateKey }),
    });
    console.log('🛡️  Firebase Admin successfully initialized!');
  } catch (error) {
    console.error('❌ Failed to initialize Firebase Admin SDK:', error);
  }
  initialized = true;
}

export { admin };

