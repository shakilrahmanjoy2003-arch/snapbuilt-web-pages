const sharp = require("sharp");

const svg = `
<svg xmlns="http://www.w3.org/2000/svg"
     width="512" height="512"
     viewBox="0 0 512 512">

  <rect width="512" height="512" fill="#ff5733"/>

  <path d="M100 150 Q256 35 412 150 L256 430 Z"
        fill="#FFD66B"
        stroke="#AD581F"
        stroke-width="8"/>

  <path d="M100 150 Q256 35 412 150"
        fill="none"
        stroke="#C47B36"
        stroke-width="45"
        stroke-linecap="round"/>

  <circle cx="190" cy="180" r="27" fill="#B92D25"/>
  <circle cx="320" cy="180" r="27" fill="#B92D25"/>
  <circle cx="256" cy="265" r="27" fill="#B92D25"/>
  <circle cx="256" cy="350" r="22" fill="#B92D25"/>

</svg>`;

async function generateIcons() {
  for (const size of [192, 512]) {
    await sharp(Buffer.from(svg))
      .resize(size, size)
      .png()
      .toFile("public/icon-" + size + ".png");

    console.log("Created icon-" + size + ".png");
  }
}

generateIcons().catch(console.error);