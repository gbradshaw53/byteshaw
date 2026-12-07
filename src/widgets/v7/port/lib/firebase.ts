/** ByteShaw stand-in: widgets don't use Firestore or Storage directly. */
import { getAuthInstance, getClientDb, getClientStorage } from '../utils/firebaseClient';

export const db = getClientDb();
export const auth = getAuthInstance();
export const storage = getClientStorage();
