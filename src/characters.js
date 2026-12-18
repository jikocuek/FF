import * as THREE from 'three';
import {pick} from './util.js';

/* ============ karakter pelanggan ============
   Semua model dibuat dari bentuk dasar yang dipakai ulang (geometri & material di-cache),
   jadi memunculkan pelanggan baru tidak membuat game tersendat. */

const MC = {};
const mat = c => MC[c] || (MC[c] = new THREE.MeshLambertMaterial({color: c}));
const basic = c => MC['b' + c] || (MC['b' + c] = new THREE.MeshBasicMaterial({color: c}));
const GE = {
  cap: new THREE.CapsuleGeometry(1, 1, 4, 10), sph: new THREE.SphereGeometry(1, 14, 10),
  hemi: new THREE.SphereGeometry(1, 14, 8, 0, Math.PI * 2, 0, Math.PI * .55),
  box: new THREE.BoxGeometry(1, 1, 1), cyl: new THREE.CylinderGeometry(1, 1, 1, 14),
  cone: new THREE.ConeGeometry(1, 1, 14), spike: new THREE.ConeGeometry(1, 1, 5),
  tor: new THREE.TorusGeometry(1, .09, 6, 16, Math.PI),
};

const NAMES = ['Budi', 'Siti', 'Joko', 'Dewi', 'Rizky', 'Ayu', 'Agus', 'Putri', 'Bima', 'Nina', 'Dimas', 'Rani'];
const SKINS = [0xf6cf9e, 0xe9b883, 0xd39a62, 0xa56a3c, 0x7a4a26];
const SHIRTS = [0xd32f2f, 0x1976d2, 0x2e7d32, 0xf9a825, 0x7b1fa2, 0xef6c00, 0x00838f, 0x37474f, 0xec407a];
const PANTS = [0x263238, 0x1a237e, 0x4e342e, 0x37474f, 0x3e5c76];
const SHOES = [0xffffff, 0x212121, 0xd32f2f];
const HAIRS = [0x111111, 0x111111, 0x2b1b12, 0x4a2c17, 0x1c1c1c];

/* w = bobot kemunculan, pay = pengali bayaran, pat = pengali kesabaran, play = pengali lama main */
export const ROLES = {
  biasa:    {w: 30, pay: 1,   pat: 1,   play: 1},
  hoodie:   {w: 10, pay: 1,   pat: 1,   play: 1.15, shirt: [0x37474f, 0x212121, 0x5d4037, 0x4a148c]},
  ibu:      {w: 8,  pay: 1,   pat: 1.2, play: .9,  n: 'Bu Ani', girl: true, shirt: [0xe91e63, 0x8e24aa, 0x00897b, 0xfb8c00]},
  sd:       {w: 8,  pay: .6,  pat: 1.3, play: 1.2, n: 'Adek SD', shirt: 0xffffff, pants: 0xd32f2f, shoe: 0x212121, scale: .82, sitY: -.19, intro: '🎒 Anak sekolah datang. Bayarnya murah, tapi sabar.'},
  ojol:     {w: 7,  pay: 1,   pat: .9,  play: .6,  n: 'Bang Ojol', girl: false, shirt: 0x2e9e44, pants: 0x37474f, shoe: 0x212121, intro: '🛵 Abang ojol mampir main sebentar.'},
  polisi:   {w: 5,  pay: 1.1, pat: 1.1, play: 1,   n: 'Pak Polisi', girl: false, shirt: 0x7b5a34, pants: 0x4e342e, shoe: 0x111111},
  bos:      {w: 5,  pay: 2,   pat: .7,  play: 1.1, n: 'Om Bos', girl: false, shirt: 0x1c1c24, pants: 0x15151b, shoe: 0x111111, intro: '🕶️ Om Bos datang! Bayarannya dobel, tapi gampang marah.'},
  bajak:    {w: 4,  pay: 1.2, pat: 1,   play: 1.2, n: 'Kapten Bajak', girl: false, shirt: 0xf5f5f5, pants: 0x3e2723, shoe: 0x212121},
  penyihir: {w: 4,  pay: 1.3, pat: 1,   play: 1,   n: 'Mbak Penyihir', girl: true, shirt: 0x2a1b3d, pants: 0x2a1b3d, shoe: 0x111111, intro: '🧙‍♀️ Penyihir main game online!'},
  alien:    {w: 4,  pay: 1.4, pat: 1,   play: 1,   n: 'Alien Zorg', girl: false, skin: 0x82e08f, shirt: 0x90a4ae, pants: 0x607d8b, intro: '👽 Alien mendarat di warnetmu!'},
  hero:     {w: 4,  pay: 1.2, pat: 1,   play: .9,  n: 'Super Budi', girl: false, shirt: 0xe53935, pants: 0x1e3a8a, shoe: 0xfdd835, intro: '🦸 Pahlawan super butuh WiFi!'},
  pocong:   {w: 2,  pay: 1.6, pat: .8,  play: 1,   n: 'Pocong', girl: false, hop: true, skin: 0xcfe3c8, shirt: 0xffffff, pants: 0xffffff, shoe: 0xffffff, intro: '👻 Ada pocong ikut ngenet… untung ramah.'},
};
const TOTAL_W = Object.values(ROLES).reduce((a, r) => a + r.w, 0);
export function pickRole() {
  let x = Math.random() * TOTAL_W;
  for (const k in ROLES) { x -= ROLES[k].w; if (x <= 0) return k; }
  return 'biasa';
}
export const roleName = k => ROLES[k].n || pick(NAMES);

export function buildNPC(key = 'biasa') {
  const R = ROLES[key], g = new THREE.Group();
  const girl = R.girl ?? Math.random() < .5;
  const one = v => Array.isArray(v) ? pick(v) : v;
  const skin = mat(one(R.skin) ?? pick(SKINS)), shirt = mat(one(R.shirt) ?? pick(SHIRTS)), pants = mat(R.pants ?? pick(PANTS)), shoe = mat(R.shoe ?? pick(SHOES));
  const dk = mat(0x1b1b1b), wh = mat(0xffffff);
  const mk = (geo, m, sx, sy, sz, x, y, z, p = g) => { const o = new THREE.Mesh(geo, m); o.scale.set(sx, sy, sz); o.position.set(x, y, z); p.add(o); return o; };
  if (R.scale) g.scale.setScalar(R.scale);

  /* badan */
  const torso = new THREE.Group(); torso.position.y = 1.1; g.add(torso);
  mk(GE.cap, shirt, .2, .17, .14, 0, 0, 0, torso);
  mk(GE.box, mat(0x4e342e), .4, .05, .27, 0, -.28, 0, torso);
  const leg = x => { const p = new THREE.Group(); p.position.set(x, .8, 0); g.add(p); mk(GE.cap, pants, .085, .2, .085, 0, -.37, 0, p); mk(GE.box, shoe, .17, .09, .28, 0, -.76, .04, p); return p; };
  const legs = [leg(-.1), leg(.1)];
  const arm = x => { const p = new THREE.Group(); p.position.set(x, 1.34, 0); g.add(p); mk(GE.cap, shirt, .07, .06, .07, 0, -.08, 0, p); mk(GE.cap, skin, .05, .1, .05, 0, -.27, 0, p); mk(GE.sph, skin, .06, .06, .06, 0, -.42, 0, p); return p; };
  const arms = [arm(-.27), arm(.27)];

  /* kepala & wajah */
  const head = new THREE.Group(); head.position.set(0, 1.42, 0); g.add(head);
  const brows = [];
  mk(GE.cap, skin, .05, .04, .05, 0, -.02, 0, head);
  mk(GE.sph, skin, .215, .225, .205, 0, .22, 0, head);
  [-1, 1].forEach(s => {
    if (key === 'alien') {
      const e = mk(GE.sph, dk, .062, .085, .03, s * .085, .235, .185, head); e.rotation.z = s * .35;
      mk(GE.sph, wh, .012, .016, .01, s * .07, .26, .212, head);
    } else if (key === 'pocong') {
      mk(GE.sph, dk, .062, .07, .03, s * .08, .235, .186, head);
      mk(GE.sph, wh, .018, .022, .01, s * .08, .24, .212, head);
    } else {
      mk(GE.sph, wh, .052, .062, .03, s * .08, .24, .185, head);
      mk(GE.sph, dk, .03, .04, .02, s * .08, .24, .205, head);
      mk(GE.sph, wh, .01, .012, .01, s * .07, .255, .222, head);
    }
    mk(GE.sph, skin, .04, .05, .03, s * .215, .2, 0, head);
    const b = mk(GE.box, dk, .06, .012, .01, s * .08, .305, .2, head); b.userData.s = s; brows.push(b);
    mk(GE.sph, new THREE.MeshBasicMaterial({color: 0xff7a70, transparent: true, opacity: .4}), .035, .02, .01, s * .13, .16, .163, head);
  });
  mk(GE.sph, mat(0xb23a3a), .035, .016, .012, 0, .12, .184, head);

  /* helper rambut */
  const hairCap = (c, k = 1) => mk(GE.hemi, mat(c), .232 * k, .25 * k, .232 * k, 0, .265, -.04, head);
  const fringe = c => { mk(GE.box, mat(c), .2, .05, .06, 0, .37, .17, head).rotation.x = -.25; };
  const longHair = c => mk(GE.cap, mat(c), .08, .2, .08, 0, -.02, -.17, head);
  const skirt = m => mk(GE.cone, m, .31, .78, .31, 0, .5, 0, g);
  const hijab = c => { const h = mat(c); mk(GE.sph, h, .26, .265, .25, 0, .215, -.065, head); mk(GE.sph, h, .22, .12, .17, 0, -.02, 0, head); };
  const headset = () => {
    mk(GE.tor, mat(0x222222), .225, .23, .225, 0, .22, 0, head);
    [-1, 1].forEach(s => { mk(GE.cyl, mat(pick([0xe11d2e, 0x22d3ee, 0x76ff03])), .05, .04, .05, s * .235, .2, 0, head).rotation.z = Math.PI / 2; });
  };

  switch (key) {
    case 'alien': {
      [-1, 1].forEach(s => {
        const st = mk(GE.cyl, mat(0x6bcf7f), .01, .13, .01, s * .07, .5, 0, head); st.rotation.z = -s * .25;
        mk(GE.sph, basic(0xfff176), .03, .03, .03, s * .105, .575, 0, head);
      });
      break;
    }
    case 'penyihir': {
      skirt(shirt); longHair(0x3b1a5a); hairCap(0x3b1a5a);
      mk(GE.cyl, mat(0x1d1030), .3, .02, .3, 0, .43, 0, head);
      const hat = mk(GE.cone, mat(0x2a1b3d), .17, .42, .17, 0, .64, 0, head); hat.rotation.z = .12;
      mk(GE.cyl, mat(0xfdd835), .175, .035, .175, 0, .45, 0, head);
      break;
    }
    case 'bajak': {
      for (let i = 0; i < 3; i++) mk(GE.box, mat(0xd32f2f), .405, .035, .285, 0, -.12 + i * .13, 0, torso).scale.z = .285;
      const bd = mk(GE.hemi, mat(0xd32f2f), .24, .26, .24, 0, .265, -.04, head);
      mk(GE.sph, mat(0xd32f2f), .06, .06, .06, 0, .3, -.24, head);
      mk(GE.sph, dk, .06, .06, .022, .08, .24, .208, head);
      mk(GE.box, dk, .46, .014, .012, 0, .3, .12, head).rotation.z = .35;
      mk(GE.sph, mat(0x2b1b12), .13, .08, .1, 0, .07, .125, head);
      void bd;
      break;
    }
    case 'bos': {
      mk(GE.box, wh, .1, .22, .01, 0, .02, .145, torso);
      mk(GE.box, mat(0xc62828), .045, .2, .012, 0, 0, .15, torso);
      hairCap(0x9e9e9e); fringe(0x9e9e9e);
      [-1, 1].forEach(s => mk(GE.box, dk, .075, .048, .01, s * .08, .24, .224, head));
      mk(GE.box, dk, .05, .012, .01, 0, .25, .222, head);
      break;
    }
    case 'polisi': {
      mk(GE.cyl, mat(0x5d4037), .17, .06, .17, 0, .45, 0, head);
      mk(GE.box, dk, .2, .014, .1, 0, .415, .17, head);
      mk(GE.cyl, mat(0x5d4037), .2, .02, .2, 0, .42, 0, head);
      mk(GE.sph, basic(0xffd54f), .035, .04, .01, .09, .06, .142, torso);
      mk(GE.sph, basic(0xffd54f), .02, .02, .01, 0, .46, .19, head);
      break;
    }
    case 'ojol': {
      mk(GE.hemi, mat(0xf5f5f5), .25, .27, .25, 0, .265, -.04, head);
      mk(GE.box, mat(0x263238), .2, .06, .02, 0, .335, .195, head);
      mk(GE.box, mat(0x2e9e44), .36, .36, .2, 0, .05, -.2, torso);
      break;
    }
    case 'sd': {
      hairCap(pick(HAIRS)); fringe(0x111111);
      mk(GE.box, mat(pick([0x1976d2, 0xef6c00, 0x7b1fa2])), .3, .3, .14, 0, .05, -.2, torso);
      mk(GE.box, mat(0xd32f2f), .2, .035, .016, 0, .27, .14, torso);
      break;
    }
    case 'pocong': {
      const sh = mk(GE.cyl, wh, .27, 1.3, .22, 0, .76, 0, g);
      mk(GE.sph, wh, .26, .265, .25, 0, .215, -.065, head); mk(GE.sph, wh, .22, .12, .17, 0, -.02, 0, head);
      mk(GE.sph, wh, .07, .07, .07, 0, .48, -.02, head);
      mk(GE.cone, wh, .06, .12, .06, 0, .56, -.02, head);
      mk(GE.sph, mat(0xc9c9c9), .28, .035, .24, 0, 1.2, 0, g);
      void sh;
      break;
    }
    case 'hero': {
      const cape = mk(GE.box, mat(0x1565c0), .5, .85, .02, 0, -.15, -.17, torso); cape.rotation.x = .14;
      mk(GE.box, mat(0x0d47a1), .2, .06, .01, 0, .24, .205, head);
      mk(GE.sph, basic(0xffeb3b), .07, .07, .012, 0, .03, .142, torso);
      hairCap(pick(HAIRS)); fringe(0x111111);
      break;
    }
    case 'ibu': {
      skirt(shirt);
      if (Math.random() < .6) hijab(pick([0xf48fb1, 0x90caf9, 0xa5d6a7, 0xffe082, 0xce93d8]));
      else { hairCap(0x1b1b1b); mk(GE.sph, mat(0x1b1b1b), .09, .08, .08, 0, .38, -.15, head); }
      mk(GE.box, mat(0x6d4c41), .12, .14, .06, .26, -.2, 0, torso);
      break;
    }
    case 'hoodie': {
      mk(GE.sph, shirt, .23, .19, .13, 0, .12, -.17, head);
      hairCap(pick(HAIRS)); if (!girl) fringe(0x111111); headset();
      break;
    }
    default: {                                        // pelanggan biasa
      const hc = pick(HAIRS);
      if (girl && Math.random() < .55) hijab(pick([0xf48fb1, 0x90caf9, 0xa5d6a7, 0xffe082, 0xffffff, 0xce93d8, 0x80cbc4]));
      else if (girl) {
        hairCap(hc); longHair(hc); fringe(hc);
        if (Math.random() < .5) mk(GE.sph, mat(hc), .07, .07, .07, 0, .4, -.16, head);
        if (Math.random() < .4) headset();
      } else {
        hairCap(hc); fringe(hc);
        const r = Math.random();
        if (r < .3) mk(GE.cyl, mat(0x161616), .155, .09, .155, 0, .43, 0, head);
        else if (r < .55) { for (let i = 0; i < 5; i++) { const c = mk(GE.spike, mat(hc), .05, .1, .05, (i - 2) * .07, .45, .02, head); c.rotation.z = (i - 2) * -.25; } }
        else if (r < .8) headset();
      }
    }
  }
  return {g, arms, legs, head, torso, brows};
}
