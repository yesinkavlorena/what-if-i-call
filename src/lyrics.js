/* =====================================================================
   FILE INI SATU-SATUNYA YANG PERLU DIISI.
   Isi LYRICS dengan baris-baris Anda (atau hasil dari AI lain).
   Format tiap baris:   { t: detik_mulai, text: 'isi baris' }

   - text boleh sudah berupa SINTAKS (kode apa adanya, hanya diberi warna),
     contoh:  'if sepi.ada() { return Ok(hujan); }'
   - text juga boleh teks biasa; nanti diubah otomatis jadi gaya kode.
   - Jumlah baris bebas. Urutkan dari t terkecil ke terbesar.
   ===================================================================== */

export const WATERMARK = 'venus' // baris komentar di paling atas layar
export const AUDIO = 'lagu.mp3' // file di folder /public

// Isi di bawah hanya CONTOH/placeholder. Ganti seluruhnya.
export const LYRICS = [
  { t: 0, text: '//belong to adin' },
  { t: 0.5, text: 'fn what_if() -> i_call {' },
  { t: 1.1, text: 'yeah.i_miss(you)' },
  { t: 5.1, text: ' .you_know(its_true);' },
  { t: 9.6, text: 'so.what_if(i.call())' },
  { t: 14.5, text: '.and(you.pick_up(the_phone));' },
  { t: 18.9, text: 'and.i_use(this.holiday())' },
  { t: 21.9, text: ' .to_make(my_way)' },
  { t: 24.2, text: '.to(your_ghost);' },
  { t: 27.9, text: ' oh.what_if(youre.lonely());' },
  { t: 32.5, text: 'and.you_know(i.am(too));' },
  { t: 37.2, text: ' and.i_get(the_chance)' },
  { t: 39.4, text: '.to_say("merry_christmas")' },
  { t: 42.2, text: '.i_miss(you);' },
  { t: 46.7, text: 'i.miss(you); // 🥀' },
  { t: 49, text: '}' },
]
