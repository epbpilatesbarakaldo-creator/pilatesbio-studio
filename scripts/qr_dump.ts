// Imprime en JSON las matrices QR de unos textos de prueba (lo usa scripts/qr_verificar.py)
import { qr } from '../src/engine/qr';
const textos = process.argv.slice(2);
console.log(JSON.stringify(textos.map((t) => ({ t, m: qr(t).map((f) => f.map((b) => (b ? 1 : 0)).join('')) }))));
