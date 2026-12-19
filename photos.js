/* Foto asli dari Wikimedia Commons (lisensi bebas). Disimpan di folder img/, kredit ada di halaman. */
const PHOTOS = {
 "m1": {
  "src": "img/m1.jpg",
  "page": "https://commons.wikimedia.org/wiki/File:Hainanese_chicken_rice.jpg",
  "title": "Hainanese chicken rice",
  "license": "CC BY 4.0",
  "artist": "Misaochan",
  "remote": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d4/Hainanese_chicken_rice.jpg/960px-Hainanese_chicken_rice.jpg"
 },
 "m2": {
  "src": "img/m2.jpg",
  "page": "https://commons.wikimedia.org/wiki/File:Mi_Goreng_GM.jpg",
  "title": "Mi Goreng GM",
  "license": "CC BY-SA 3.0",
  "artist": "Gunawan Kartapranata",
  "remote": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f0/Mi_Goreng_GM.jpg/960px-Mi_Goreng_GM.jpg"
 },
 "m3": {
  "src": "img/m3.jpg",
  "page": "https://commons.wikimedia.org/wiki/File:Sate_taichan_jakarta.jpg",
  "title": "Sate taichan jakarta",
  "license": "CC BY 3.0",
  "artist": "Kuliner Pinggiran",
  "remote": "https://upload.wikimedia.org/wikipedia/commons/1/16/Sate_taichan_jakarta.jpg"
 },
 "m4": {
  "src": "img/m4.jpg",
  "page": "https://commons.wikimedia.org/wiki/File:Nasi_Bakar_Ayam.JPG",
  "title": "Nasi Bakar Ayam",
  "license": "CC BY-SA 3.0",
  "artist": "Gunawan Kartapranata",
  "remote": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6f/Nasi_Bakar_Ayam.JPG/960px-Nasi_Bakar_Ayam.JPG"
 },
 "m5": {
  "src": "img/m5.jpg",
  "page": "https://commons.wikimedia.org/wiki/File:Bakso_khas_Solo.jpg",
  "title": "Bakso khas Solo",
  "license": "CC BY-SA 4.0",
  "artist": "Wiwik P",
  "remote": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/55/Bakso_khas_Solo.jpg/960px-Bakso_khas_Solo.jpg"
 },
 "m6": {
  "src": "img/m6.jpg",
  "page": "https://commons.wikimedia.org/wiki/File:Ayam_geprek_pedas.jpg",
  "title": "Ayam geprek pedas",
  "license": "CC BY-SA 4.0",
  "artist": "Wiwik P",
  "remote": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2e/Ayam_geprek_pedas.jpg/960px-Ayam_geprek_pedas.jpg"
 },
 "d1": {
  "src": "img/d1.jpg",
  "page": "https://commons.wikimedia.org/wiki/File:Es_kopi_susu_kekinian_di_Yogyakarta,_Indonesia.jpg",
  "title": "Es kopi susu kekinian di Yogyakarta, Indonesia",
  "license": "CC BY-SA 4.0",
  "artist": "Gunarta",
  "remote": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/54/Es_kopi_susu_kekinian_di_Yogyakarta%2C_Indonesia.jpg/960px-Es_kopi_susu_kekinian_di_Yogyakarta%2C_Indonesia.jpg"
 },
 "d2": {
  "src": "img/d2.jpg",
  "page": "https://commons.wikimedia.org/wiki/File:Green_tea_latte.png",
  "title": "Green tea latte",
  "license": "CC BY-SA 2.0",
  "artist": "ecodallaluna",
  "remote": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/94/Green_tea_latte.png/960px-Green_tea_latte.png"
 },
 "d3": {
  "src": "img/d3.jpg",
  "page": "https://commons.wikimedia.org/wiki/File:Iced_lychee_tea_and_Es_teh_manis_-_Bali_2025-09-25.jpg",
  "title": "Iced lychee tea and Es teh manis - Bali 2025-09-25",
  "license": "CC0",
  "artist": "Andy Li",
  "pos": "center 85%",
  "remote": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d4/Iced_lychee_tea_and_Es_teh_manis_-_Bali_2025-09-25.jpg/960px-Iced_lychee_tea_and_Es_teh_manis_-_Bali_2025-09-25.jpg"
 },
 "d4": {
  "src": "img/d4.jpg",
  "page": "https://commons.wikimedia.org/wiki/File:Mango_Juice_03.jpg",
  "title": "Mango Juice 03",
  "license": "CC BY-SA 4.0",
  "artist": "Ssemmanda will",
  "remote": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e7/Mango_Juice_03.jpg/960px-Mango_Juice_03.jpg"
 },
 "s1": {
  "src": "img/s1.jpg",
  "page": "https://commons.wikimedia.org/wiki/File:Mango_pudding_by_FotoosVanRobin.jpg",
  "title": "Mango pudding by FotoosVanRobin",
  "license": "CC BY-SA 2.0",
  "artist": "FotoosVanRobin from Netherlands",
  "remote": "https://upload.wikimedia.org/wikipedia/commons/5/5e/Mango_pudding_by_FotoosVanRobin.jpg"
 },
 "s2": {
  "src": "img/s2.jpg",
  "page": "https://commons.wikimedia.org/wiki/File:Pancake_with_matcha_ice_cream.jpg",
  "title": "Pancake with matcha ice cream",
  "license": "CC BY-SA 4.0",
  "artist": "Alnrhh",
  "remote": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cd/Pancake_with_matcha_ice_cream.jpg/960px-Pancake_with_matcha_ice_cream.jpg"
 },
 "s3": {
  "src": "img/s3.jpg",
  "page": "https://commons.wikimedia.org/wiki/File:Roti_Bakar_Aik_Seng.jpg",
  "title": "Roti Bakar Aik Seng",
  "license": "CC BY-SA 4.0",
  "artist": "Mfook",
  "remote": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b3/Roti_Bakar_Aik_Seng.jpg/960px-Roti_Bakar_Aik_Seng.jpg"
 },
 "c1": {
  "src": "img/c1.jpg",
  "page": "https://commons.wikimedia.org/wiki/File:Truffle_oil_french_fries_(33024792848).jpg",
  "title": "Truffle oil french fries (33024792848)",
  "license": "CC BY-SA 2.0",
  "artist": "Tony Webster from Minneapolis, Minnesota, United States",
  "remote": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8e/Truffle_oil_french_fries_%2833024792848%29.jpg/960px-Truffle_oil_french_fries_%2833024792848%29.jpg"
 },
 "c2": {
  "src": "img/c2.jpg",
  "page": "https://commons.wikimedia.org/wiki/File:Tahu_Goreng.jpg",
  "title": "Tahu Goreng",
  "license": "CC BY-SA 4.0",
  "artist": "Supardisahabu",
  "remote": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/93/Tahu_Goreng.jpg/960px-Tahu_Goreng.jpg"
 },
 "c3": {
  "src": "img/c3.jpg",
  "page": "https://commons.wikimedia.org/wiki/File:Pisang_Goreng.jpg",
  "title": "Pisang Goreng",
  "license": "CC BY-SA 4.0",
  "artist": "Supardisahabu",
  "remote": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0f/Pisang_Goreng.jpg/960px-Pisang_Goreng.jpg"
 }
};
