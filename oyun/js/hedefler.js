// Partiye özel dönem hedefleri. Hepsi oyun durumundan ölçülür; motor.js ve arayüz okur, DOM bilmez.
import { oyOrani } from './motor.js';

const oran = x => x.toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
// Sayılabilen bir değerin eşiğe ulaşması
const esik = (ad, deger, hedef, yaz = String) => ({ ad, tamam: S => deger(S) >= hedef, durum: S => `${yaz(deger(S))} / ${yaz(hedef)}` });
const yasalar = (ad, ...l) => ({ ad, tamam: S => l.every(id => S.yasalar[id]), durum: S => `${l.filter(id => S.yasalar[id]).length} / ${l.length} yasa` });
const guven = (ad, a, b) => ({ ad, tamam: S => S.grup[a[0]] >= 50 && S.grup[b[0]] >= 50, durum: S => `${a[1]} ${Math.round(S.grup[a[0]])}, ${b[1]} ${Math.round(S.grup[b[0]])} (en az 50)` });

export const HEDEFLER = {
  CHP: [
    esik('1977\'de oyların en az %38\'ini alın', S => +((S.sonSecim?.final ? S.sonSecim.oy : oyOrani(S)).CHP).toFixed(1), 38, x => '%' + oran(x)),
    yasalar('Genel affı ve grev hakkını yasalaştırın', 'af', 'grev'),
    guven('Emek örgütlerinin güvenini koruyun', ['disk', 'DİSK'], ['turkis', 'Türk-İş']),
    esik('En az 12 ay başbakanlıkta kalın', S => S.karne.basbakanAy, 12, x => x + ' ay'),
  ],
  AP: [
    esik('1977\'de en az 200 vekile ulaşın', S => S.sandalye.AP, 200, x => x + ' vekil'),
    yasalar('İhracat teşviki ile enerji seferberliğini yasalaştırın', 'ihracat', 'enerji'),
    guven('Sanayicinin ve üreticinin güvenini koruyun', ['tusiad', 'TÜSİAD'], ['ziraat', 'Ziraat']),
    esik('En az 12 ay başbakanlıkta kalın', S => S.karne.basbakanAy, 12, x => x + ' ay'),
  ],
  MSP: [
    yasalar('Ağır Sanayi Hamlesi\'ni yasalaştırın', 'agirsanayi'),
    yasalar('İmam-hatip düzenlemesini ve ahlak dersini yasalaştırın', 'imamhatip', 'ahlak'),
    esik('En az 18 ay hükûmette kalın', S => S.karne.iktidarAy, 18, x => x + ' ay'),
    esik('1977 sonunda en az 75 vekiliniz olsun', S => S.sandalye.MSP, 75, x => x + ' vekil'),
  ],
  DP: [
    esik('1977 sonunda en az 50 vekiliniz olsun', S => S.sandalye.DP, 50, x => x + ' vekil'),
    yasalar('Taban fiyatlarını ve ihracat teşvikini yasalaştırın', 'taban', 'ihracat'),
    guven('Üreticinin ve esnafın güvenini koruyun', ['ziraat', 'Ziraat'], ['esnafk', 'Esnaf']),
    esik('En az 12 ay hükûmette kalın', S => S.karne.iktidarAy, 12, x => x + ' ay'),
  ],
  CGP: [
    esik('1977 sonunda en az 20 vekiliniz olsun', S => S.sandalye.CGP, 20, x => x + ' vekil'),
    yasalar('Üniversite özerkliğini ve ihracat teşvikini yasalaştırın', 'universite', 'ihracat'),
    guven('Sanayicinin ve memurun güvenini koruyun', ['tusiad', 'TÜSİAD'], ['tobder', 'Memur']),
    esik('En az 12 ay hükûmette kalın', S => S.karne.iktidarAy, 12, x => x + ' ay'),
  ],
  MHP: [
    esik('1977 sonunda en az 16 vekiliniz olsun', S => S.sandalye.MHP, 16, x => x + ' vekil'),
    yasalar('Taban fiyatlarını ve küçük sanayi kredisini yasalaştırın', 'taban', 'kucuksanayi'),
    guven('Esnafın ve üreticinin güvenini koruyun', ['esnafk', 'Esnaf'], ['ziraat', 'Ziraat']),
    esik('En az 12 ay hükûmette kalın', S => S.karne.iktidarAy, 12, x => x + ' ay'),
  ],
};
export const hedefSonuclari = S => (HEDEFLER[S.parti] || []).map(h => ({ ad: h.ad, tamam: !!h.tamam(S), durum: h.durum(S) }));
