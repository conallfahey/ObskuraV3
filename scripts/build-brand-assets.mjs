import { readFile, writeFile, mkdir, copyFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateRawSync } from 'node:zlib';

const root=fileURLToPath(new URL('../',import.meta.url));
const files=[
  ['assets/svg/obskura-dark-logo.svg','logos/obskura-original-dark.svg'],
  ['assets/images/obskura-dark-logo-original.png','logos/obskura-original-dark.png'],
  ['assets/svg/ObskuraWhite150ppi-05.png','logos/obskura-original-white.png'],
  ['assets/svg/obskura-logo-micro.svg','logos/obskura-micro.svg'],
  ['assets/svg/obskura-logo-compact.svg','logos/obskura-compact.svg'],
  ['assets/svg/obskura-logo-standard.svg','logos/obskura-standard.svg'],
  ['assets/svg/obskura-logo-display.svg','logos/obskura-display.svg'],
  ['assets/brand/obskura-wordmark-dark.svg','wordmarks/obskura-wordmark-dark.svg'],
  ['assets/brand/obskura-wordmark-white.svg','wordmarks/obskura-wordmark-white.svg'],
  ['assets/brand/obskura-eyebrow.svg','graphics/obskura-eyebrow.svg'],
  ['assets/images/smiley-dripping.png','graphics/obskura-smiley-dripping.png'],
  ['assets/images/smiley-black-v2.png','graphics/obskura-smiley-solid.png'],
  ['assets/images/smiley-outline-x-eyes-solid.png','graphics/obskura-smiley-outline.png'],
  ['assets/brand/marketing/obskura-feed.png','marketing/obskura-feed.png'],
  ['assets/brand/marketing/obskura-story.png','marketing/obskura-story.png'],
  ['assets/brand/marketing/obskura-landscape.png','marketing/obskura-landscape.png'],
  ['assets/brand/marketing/obskura-square.png','marketing/obskura-square.png'],
  ['assets/brand/obskura-tokens.css','tokens/obskura-tokens.css'],
  ['assets/brand/obskura-palette.json','tokens/obskura-palette.json'],
];
// Standard ZIP records, using Node's built-in compression; no runtime dependency.
const table=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=(n&1)?0xedb88320^(n>>>1):n>>>1;return n>>>0});
const crc32=bytes=>{let crc=0xffffffff;for(const byte of bytes)crc=table[(crc^byte)&255]^(crc>>>8);return(crc^0xffffffff)>>>0};
const local=[],central=[];let offset=0;
const add=(filename,data)=>{
  const name=Buffer.from(filename),compressed=deflateRawSync(data),crc=crc32(data);
  const header=Buffer.alloc(30);header.writeUInt32LE(0x04034b50);header.writeUInt16LE(20,4);header.writeUInt16LE(0x800,6);header.writeUInt16LE(8,8);header.writeUInt16LE(0x5d7e,12);header.writeUInt32LE(crc,14);header.writeUInt32LE(compressed.length,18);header.writeUInt32LE(data.length,22);header.writeUInt16LE(name.length,26);
  local.push(header,name,compressed);
  const record=Buffer.alloc(46);record.writeUInt32LE(0x02014b50);record.writeUInt16LE(20,4);record.writeUInt16LE(20,6);record.writeUInt16LE(0x800,8);record.writeUInt16LE(8,10);record.writeUInt16LE(0x5d7e,14);record.writeUInt32LE(crc,16);record.writeUInt32LE(compressed.length,20);record.writeUInt32LE(data.length,24);record.writeUInt16LE(name.length,28);record.writeUInt32LE(offset,42);
  central.push(record,name);offset+=header.length+name.length+compressed.length;
};
for(const [source,target] of files){
  const destination=path.join(root,'assets/brand/downloads',target);
  await mkdir(path.dirname(destination),{recursive:true});
  await copyFile(path.join(root,source),destination);
  add(target,await readFile(destination));
}
add('START-HERE.txt',Buffer.from(`OBSKURA STUDIOS / BRAND KIT\n\nBrand Bible: https://obskura.us/brand-bible\n\nlogos/ Original dark and white artwork, plus optical stroke variants.\nwordmarks/ Outlined Overused Grotesk Medium wordmarks, dark and white.\ngraphics/ H1 color-block eyebrow and three smileys.\nmarketing/ Feed (1080x1350), story (1080x1920), landscape (1920x1080), square (1080x1080).\ntokens/ Digital palette, font roles, and layout values.\n\nUse dark artwork on light surfaces and white artwork on dark surfaces. Keep the original artwork colors intact. The eyebrow order is blue, action red, yellow, in equal thirds.\nThe original white PNG is 151x141 pixels. The outlined wordmarks and graphic strip are scalable SVGs. The dark original SVG contains the supplied raster artwork.\nTypeface names are listed in the guide and tokens; font binaries are not included.\n`));
const directory=Buffer.concat(central),end=Buffer.alloc(22);end.writeUInt32LE(0x06054b50);end.writeUInt16LE(files.length+1,8);end.writeUInt16LE(files.length+1,10);end.writeUInt32LE(directory.length,12);end.writeUInt32LE(offset,16);
const zip=Buffer.concat([...local,directory,end]);
await writeFile(path.join(root,'assets/brand/obskura-brand-kit.zip'),zip);
console.log(`Prepared ${files.length} individual brand downloads and a ${(zip.length/1024/1024).toFixed(1)} MiB kit.`);
