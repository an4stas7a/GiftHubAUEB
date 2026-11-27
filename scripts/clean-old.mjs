import fs from 'node:fs';

let code = fs.readFileSync('src/catalog.ts', 'utf8');

// Βρίσκει πού ξεκινάει το CATALOG: Gift[] = [
const startMarker = 'export const CATALOG: Gift[] = [';
const startIdx = code.indexOf(startMarker);

// Βρίσκει το πρώτο δικό σου προϊόν (που ξεκινάει με διπλά εισαγωγικά gift(" )
const firstNewGiftIdx = code.indexOf('gift("', startIdx);

if (startIdx !== -1 && firstNewGiftIdx !== -1) {
  const before = code.slice(0, startIdx + startMarker.length);
  const after = code.slice(firstNewGiftIdx);
  code = `${before}\n  ${after}`;
  fs.writeFileSync('src/catalog.ts', code, 'utf8');
  console.log('ΕΠΙΤΥΧΙΑ! Διαγράφηκαν όλα τα παλιά γενικά προϊόντα.');
} else {
  console.log('Δεν βρέθηκαν παλιά προϊόντα ή έχουν ήδη διαγραφεί.');
}