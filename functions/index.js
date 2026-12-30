/**
 * Firebase Cloud Function — Auto-hapus dokumen Firestore `members/{uid}`
 * saat akun dihapus dari Firebase Authentication (Console maupun API).
 *
 * Catatan: Cloud Functions membutuhkan Firebase Blaze plan.
 * Deploy:
 *   cd functions && npm install
 *   firebase deploy --only functions
 */
/* eslint-env node */
const functions = require('firebase-functions/v1');
const admin = require('firebase-admin');

if (!admin.apps.length) {
  admin.initializeApp();
}

const db = admin.firestore();

exports.cleanupMemberOnAuthDelete = functions.auth.user().onDelete(async (user) => {
  const uid = user.uid;
  const memberRef = db.collection('members').doc(uid);
  const snap = await memberRef.get();

  if (!snap.exists) {
    functions.logger.info(`No members document found for deleted auth user uid=${uid}`);
    return null;
  }

  await memberRef.delete();
  functions.logger.info(`Deleted orphan members document for uid=${uid} email=${user.email || 'unknown'}`);
  return null;
});
