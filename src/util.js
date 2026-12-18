export const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
export const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const rp = n => 'Rp' + Math.round(n).toLocaleString('id-ID');
export const lerpAngle = (a, b, t) => a + ((((b - a + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) - Math.PI) * t;
