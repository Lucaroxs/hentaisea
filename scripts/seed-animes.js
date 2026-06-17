const { execute } = require('../src/lib/db');

const animes = [
  ['local-1', 'Jujutsu Kaisen', '/hentaiimages/1.webp', 'https://image.tmdb.org/t/p/original/gmECX1DvFgdUPjtio2zaL8BPYPu.jpg', 9.2, 'Yuji Itadori, lanetli bir gucu kontrol etmeye calisir.'],
  ['local-2', 'Solo Leveling', '/hentaiimages/2.webp', 'https://image.tmdb.org/t/p/original/A6tMQAo6t6eRFCPhsrShmxZLqFB.jpg', 9.1, 'Zayif bir avci, gizemli bir sistemle guclenmeye baslar.'],
  ['local-3', 'Demon Slayer', '/hentaiimages/3.webp', null, 9.0, 'Tanjiro, kiz kardesini kurtarmak icin iblis avcisi olur.'],
  ['local-4', 'Chainsaw Man', '/hentaiimages/4.webp', null, 8.9, 'Denji, seytani guclerle dolu acimasiz bir dunyaya girer.'],
  ['local-5', 'Blue Lock', '/hentaiimages/5.webp', null, 8.8, 'Japon futbolunun en bencil forveti aranir.'],
  ['local-6', 'Kaiju No. 8', '/hentaiimages/6.webp', null, 8.7, 'Kafka Hibino, kaiju tehdidine karsi savasir.'],
  ['local-7', 'Frieren', '/hentaiimages/7.webp', null, 9.2, 'Bir elf buyucu, kahramanlik sonrasi hayati kesfeder.'],
  ['local-8', 'One Piece', '/hentaiimages/8.webp', null, 9.1, 'Luffy ve tayfasi buyuk hazineye dogru yelken acar.'],
  ['local-9', 'Wind Breaker', '/hentaiimages/9.webp', null, 9.0, 'Sakura, kavganin saygi kazandirdigi bir okula gelir.'],
  ['local-10', 'Mashle', '/hentaiimages/10.webp', null, 8.9, 'Buyusuz Mash, kas gucuyle buyu dunyasina kafa tutar.'],
  ['local-11', 'Hell Paradise', '/hentaiimages/11.webp', null, 8.8, 'Olum mahkumlari, olumsuzluk iksirinin pesine duser.'],
  ['local-12', 'Spy x Family', '/hentaiimages/12.webp', null, 8.7, 'Bir casus, gorev icin sahte bir aile kurar.'],
  ['local-13', 'Attack on Titan', '/hentaiimages/13.webp', null, 9.2, 'Insanlik devlerin golgesinde hayatta kalmaya calisir.'],
  ['local-14', 'My Hero Academia', '/hentaiimages/14.webp', null, 9.1, 'Deku, kahraman olmak icin egitim alir.'],
  ['local-15', 'Black Clover', '/hentaiimages/15.webp', null, 9.0, 'Asta, buyusuz olmasina ragmen buyucu krali hedefler.'],
  ['local-16', 'Dr. Stone', '/hentaiimages/16.webp', null, 8.9, 'Senku, bilimi kullanarak taslasmis dunyayi yeniden kurar.'],
  ['local-17', 'Tokyo Revengers', '/hentaiimages/17.webp', null, 8.8, 'Takemichi, gecmise donerek trajedileri degistirmeye calisir.'],
  ['local-18', 'Haikyuu', '/hentaiimages/18.webp', null, 8.7, 'Hinata, voleybolda zirveye cikmak ister.'],
  ['local-19', 'Mob Psycho 100', '/hentaiimages/19.webp', null, 9.2, 'Mob, psişik gucleri ve duygulariyla yuzlesir.'],
  ['local-20', 'Vinland Saga', '/hentaiimages/20.webp', null, 9.1, 'Thorfinn, savas ve intikamin ortasinda buyur.'],
];

(async () => {
  try {
    for (const [id, title, image_url, backdrop_url, score, description] of animes) {
      await execute(
        `INSERT INTO animes (id, title, image_url, backdrop_url, score, description)
         VALUES (?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE title=VALUES(title), image_url=VALUES(image_url), backdrop_url=VALUES(backdrop_url), score=VALUES(score), description=VALUES(description)`,
        [id, title, image_url, backdrop_url, score, description]
      );
      console.log(`Added/Updated: ${title}`);
    }

    console.log(`\nDone! ${animes.length} animes added/updated.`);
    process.exit(0);
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
})();
