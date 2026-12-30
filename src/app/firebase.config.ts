import type { FirebaseOptions } from 'firebase/app';

/**
 * Identifica el proyecto de Firebase. No es secreto: los datos los protege firestore.rules.
 * Con null, la app funciona solo en este dispositivo y no ofrece entrar con Google.
 */
export const firebaseConfig: FirebaseOptions | null = null;
