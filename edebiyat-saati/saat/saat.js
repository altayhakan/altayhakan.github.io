/* Edebiyat Saati · web sürümü. iPod uygulamasındaki iki ekranın aynısı. */
const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const GUNLER = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const GUN_MS = 864e5;
const iki = n => String(n).padStart(2, '0');
// Gün farkları UTC gece yarısından hesaplanır, yaz saati geçişi bozmaz
const gunNo = (y, a, g) => Date.UTC(y, a - 1, g) / GUN_MS;

// ?secki=aile: ana sayfa ve Blog'daki küçük saat için çocuğa ve aileye uygun alt seçki (veri.js'e dokunmaz)
const AILE_DISI = /(aşk|âşık|aşık|sevgili|öp|seviş|yatak|beden|ten[iı]|çıplak|arzu|şehvet|fahişe|kadın|erkek|evlen|kocası|karısı|ölüm|öl[dmeüu]|ölü|intihar|mezar|cenaze|kan[ıl ]|kanlı|öldür|cinayet|katil|vur[du]|silah|savaş|asker|top ses|yara|çarmıh|son nefes|korku|kork|dehşet|nefret|kin|öfke|yasak|hapis|zindan|cezaevi|polis|işkence|darbe|devrim|siyas|faşi|komün|tanrı|allah|şeytan|cehennem|günah|din[ ie]|içki|şarap|rakı|bira|sarhoş|sigara|uyuşt|delir|deli[ ,.]|çılgın|umutsuz|keder|acı çek|yalnızlık|yalnız|ağla|gözyaş|intikam|yalan|aldat|ihanet|kötülük|hiçlik|boşluk|anlamsız|cesed|leş|çürü|hastalık|gece yarısı|geceyarısı|yoksul|aç kal|açlık|dilen)/i;
const AILE_DISI_YAZAR = /(Bataille|Beauvoir|Bukowski|Sade|Nietzsche|Cioran|Schopenhauer)/;
const aileye = c => !AILE_DISI.test(c[0]) && !AILE_DISI_YAZAR.test(c[1] + ' ' + c[2]);
const AILE = typeof location !== 'undefined' && new URLSearchParams(location.search).get('secki') === 'aile';
const HAVUZ = AILE ? SOZLER.filter(aileye) : SOZLER;
const SAAT_HAVUZ = AILE ? Object.fromEntries(Object.entries(SAATLI).map(([k, v]) => [k, v.filter(aileye)]).filter(([, v]) => v.length)) : SAATLI;

/** [cümle, kitap, yazar, saat ifadesi?]; içinde saat geçen cümle kendi dakikasında, ötekiler kalan dakikalarda döner. */
function cumle(tarih) {
  const saat = iki(tarih.getHours()) + ':' + iki(tarih.getMinutes());
  const gun = gunNo(tarih.getFullYear(), tarih.getMonth() + 1, tarih.getDate());
  if (SAAT_HAVUZ[saat]) return SAAT_HAVUZ[saat][gun % SAAT_HAVUZ[saat].length];
  const dakika = gun * 1440 + tarih.getHours() * 60 + tarih.getMinutes();
  return HAVUZ[dakika * 211 % HAVUZ.length];
}

function isoHafta(y, a, g) {
  const n = gunNo(y, a, g), persembe = n - (n + 3) % 7 + 3; // 1 Ocak 1970 perşembe
  return Math.floor((persembe - gunNo(new Date(persembe * GUN_MS).getUTCFullYear(), 1, 1)) / 7) + 1;
}

const BIRLER = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'];
const ONLAR = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
const yazi = n => [n >= 100 ? 'yüz' : '', ONLAR[Math.floor(n % 100 / 10)], BIRLER[n % 10]].filter(Boolean).join(' ');
const EKLER = { bir: 'inci', iki: 'nci', üç: 'üncü', beş: 'inci', altı: 'ncı', yedi: 'nci', sekiz: 'inci', dokuz: 'uncu', on: 'uncu', yirmi: 'nci', otuz: 'uncu', kırk: 'ıncı', elli: 'nci', altmış: 'ıncı', yetmiş: 'inci', seksen: 'inci', doksan: 'ıncı', yüz: 'üncü' };
function kacinci(n) {
  const s = yazi(n), son = s.split(' ').pop();
  const k = son === 'dört' ? s.slice(0, -1) + 'düncü' : s + EKLER[son];
  return k[0].toLocaleUpperCase('tr') + k.slice(1);
}
const kalan = n => n < 28 ? yazi(n) + ' gün' : n % 30 <= 3 || n % 30 >= 28 ? yazi(Math.floor((n + 2) / 30)) + ' ay' : n + ' gün';

const TEK_GUN = {
  '2-20': ['Birinci cemre', 'Cemre havaya düştü.'], '2-27': ['İkinci cemre', 'Cemre suya düştü.'],
  '3-6': ['Üçüncü cemre', 'Cemre toprağa düştü.'], '3-21': ['Nevruz', 'Baharın ilk günü.'],
  '5-6': ['Hıdırellez', 'Hızır günleri başladı, yaz kapıda.'], '11-8': ['Kasım', 'Kasım günleri başladı, halk takviminde kış geldi.']
};
// Kısa dönem uzunun önüne geçer
const DONEMLER = [
  ['Kocakarı soğukları', 3, 11, 3, 17, () => 'kışın son hamlesi.'],
  ['Sitte-i sevir', 4, 21, 4, 26, () => 'altı günlük bahar fırtınası.'],
  ['Eyyam-ı bahur', 8, 1, 8, 7, () => 'yazın en sıcak haftası.'],
  ['Zemheri', 12, 22, 1, 30, k => `soğuğun bitmesine ${k} var.`],
  ['Hamsin', 1, 31, 3, 20, k => `bahara ${k} var.`],
  ['Hızır günleri', 5, 6, 11, 7, k => `Kasım’a ${k} var.`],
  ['Kasım günleri', 11, 8, 5, 5, k => `Hıdırellez’e ${k} var.`]
];
function mevsim(y, a, g) {
  if (TEK_GUN[a + '-' + g]) return TEK_GUN[a + '-' + g];
  const bugun = gunNo(y, a, g);
  for (const [ad, a1, g1, a2, g2, metin] of DONEMLER) for (const yil of [y, y - 1]) {
    const bas = gunNo(yil, a1, g1), son = gunNo(a2 < a1 ? yil + 1 : yil, a2, g2);
    if (bugun >= bas && bugun <= son) return [ad, `${kacinci(bugun - bas + 1)} gün; ${metin(kalan(son - bugun + 1))}`];
  }
}

function yaprakVerisi(t) {
  const y = t.getFullYear(), a = t.getMonth() + 1, g = t.getDate();
  const [yil, olay, metin, kelime, anlam] = TAKVIM[iki(a) + '-' + iki(g)];
  return {
    gun: g, ay: AYLAR[a - 1], haftaGunu: GUNLER[t.getDay()],
    sayim: [`${isoHafta(y, a, g)}. hafta`, `${gunNo(y, a, g) - gunNo(y, 1, 1) + 1}. gün, ${y}`],
    bloklar: [['tarihte bugün ' + yil, olay, metin], ['günün kelimesi', kelime, anlam], ['doğa takvimi', ...mevsim(y, a, g)]]
  };
}

if (typeof document !== 'undefined') {
  const $ = id => document.getElementById(id), kok = document.documentElement;
  const gomulu = window.top !== window;
  if (gomulu) kok.classList.add('gomulu');
  // ?ekran=takvim: takvim yaprağıyla başlar ve ona döner; ?renk=kagit: kâğıt renkleri
  const Q = new URLSearchParams(location.search), ILK_TAKVIM = Q.get('ekran') === 'takvim';
  let takvim = ILK_TAKVIM, sonDakika = '', donus, sakin;

  const el = (ad, metin) => Object.assign(document.createElement(ad), { textContent: metin });

  /** Alana taşmadan sığan en büyük punto. */
  function sigdir() {
    if (takvim) {
      const y = $('yaprak'), govde = y.querySelector('.bloklar'), bas = y.querySelector('.bas');
      for (let k = 1; k > .4; k -= .04) {
        y.style.setProperty('--k', k);
        if (govde.scrollHeight <= govde.clientHeight && y.scrollWidth <= y.clientWidth && bas.scrollWidth <= bas.clientWidth) break;
      }
      return;
    }
    const p = $('soz'), alan = p.parentElement;
    let az = 10, cok = Math.min(innerWidth, innerHeight) * .17;
    while (cok - az > .5) {
      const orta = (az + cok) / 2;
      p.style.fontSize = orta + 'px';
      if (p.offsetHeight <= alan.clientHeight && p.scrollWidth <= alan.clientWidth) az = orta; else cok = orta;
    }
    p.style.fontSize = az + 'px';
  }

  function ciz() {
    const t = new Date();
    $('saat').hidden = takvim;
    $('yaprak').hidden = !takvim;
    $('cevir').textContent = takvim ? 'Saat' : 'Takvim';
    if (takvim) {
      const v = yaprakVerisi(t), bas = el('header', ''), yan = el('div', ''), govde = el('div', '');
      bas.className = 'bas'; govde.className = 'bloklar';
      const sayim = el('small', v.sayim[0]);
      sayim.append(document.createElement('br'), v.sayim[1]);
      yan.append(el('b', v.ay), el('em', v.haftaGunu), sayim);
      bas.append(el('strong', v.gun), yan);
      for (const [k, b, m] of v.bloklar) { const d = el('div', ''); d.append(el('small', k), el('b', b), el('p', m)); govde.append(d); }
      $('yaprak').textContent = '';
      $('yaprak').append(bas, govde);
    } else {
      const [soz, kitap, yazar, ifade] = cumle(t), p = $('soz'), yer = ifade ? soz.indexOf(ifade) : -1;
      $('zaman').textContent = iki(t.getHours()) + ':' + iki(t.getMinutes());
      if (yer < 0) p.textContent = soz;
      else { p.textContent = ''; p.append(soz.slice(0, yer), el('b', ifade), soz.slice(yer + ifade.length)); }
      $('kitap').textContent = kitap;
      $('yazar').textContent = yazar;
    }
    sigdir();
  }

  function cevir() {
    takvim = !takvim;
    clearTimeout(donus);
    if (takvim !== ILK_TAKVIM) donus = setTimeout(() => { takvim = ILK_TAKVIM; ciz(); }, 60000);
    ciz();
  }

  function renk(kagit) {
    kok.classList.toggle('kagit', kagit);
    $('renk').textContent = kagit ? 'Gece' : 'Kâğıt';
    document.querySelector('meta[name=theme-color]').content = kagit ? '#e9e0cf' : '#100c0a';
    try { localStorage.setItem('es-renk', kagit ? 'kagit' : 'gece'); } catch (e) {}
  }

  function uyandir() {
    kok.classList.remove('sakin');
    clearTimeout(sakin);
    sakin = setTimeout(() => kok.classList.add('sakin'), 5000);
  }

  // Ekran kararmasın; destek yoksa sessizce geçilir
  const acikTut = () => { if (!gomulu && !document.hidden && navigator.wakeLock) navigator.wakeLock.request('screen').catch(() => {}); };

  document.querySelector('main').addEventListener('click', cevir);
  $('cevir').addEventListener('click', cevir);
  $('renk').addEventListener('click', () => renk(!kok.classList.contains('kagit')));
  if (document.fullscreenEnabled && !gomulu) {
    $('tam').hidden = false;
    $('tam').addEventListener('click', () => document.fullscreenElement ? document.exitFullscreen() : kok.requestFullscreen());
    document.addEventListener('fullscreenchange', () => { $('tam').textContent = document.fullscreenElement ? 'Küçült' : 'Tam ekran'; });
  }
  ['pointermove', 'pointerdown', 'keydown'].forEach(o => addEventListener(o, uyandir));
  addEventListener('resize', sigdir);
  document.addEventListener('visibilitychange', () => { acikTut(); tik(); });

  function tik() {
    const d = new Date().toString().slice(0, 21);
    if (d !== sonDakika && !document.hidden) { sonDakika = d; ciz(); }
  }

  let kayitli; try { kayitli = localStorage.getItem('es-renk'); } catch (e) {}
  renk(Q.get('renk') === 'kagit' || (kayitli === 'kagit' && !gomulu));
  tik(); uyandir(); acikTut();
  if (document.fonts) document.fonts.ready.then(sigdir);
  setInterval(tik, 1000);
  if (!gomulu && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
}

if (typeof module !== 'undefined') module.exports = { cumle, isoHafta, mevsim, yaprakVerisi };
