import test from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import {deflateSync} from 'node:zlib';
import {decodeContentImage} from '../content-image.mjs';

test('private images are fully decoded with exact dimensions and sanitized errors',async()=>{
  const image=sharp({create:{width:320,height:240,channels:3,background:'#345678'}});
  for(const format of ['png','jpeg']){
    const bytes=await image.clone()[format]().toBuffer();
    const result=await decodeContentImage(bytes);
    assert.deepEqual(result,{mime:`image/${format}`,width:320,height:240});
    await assert.rejects(decodeContentImage(bytes.subarray(0,bytes.length-25)),e=>e.status===422&&e.code==='invalid_image');
  }
  await assert.rejects(decodeContentImage(Buffer.from('<svg><script>bad()</script></svg>')),e=>e.status===415);
  await assert.rejects(decodeContentImage(Buffer.alloc(5*1024*1024+1)),e=>e.status===413);
  const huge=await sharp({create:{width:4097,height:100,channels:3,background:'#000'}}).png().toBuffer();
  await assert.rejects(decodeContentImage(huge),e=>e.status===422);
});

function pngChunk(name,data){
  const type=Buffer.from(name),body=Buffer.concat([type,data]);let checksum=0xffffffff;
  for(const byte of body){checksum^=byte;for(let bit=0;bit<8;bit++)checksum=(checksum>>>1)^((checksum&1)?0xedb88320:0);}
  const length=Buffer.alloc(4),crc=Buffer.alloc(4);length.writeUInt32BE(data.length);crc.writeUInt32BE((checksum^0xffffffff)>>>0);
  return Buffer.concat([length,body,crc]);
}
function pngFixture(animated){
  const width=100,height=100,header=Buffer.alloc(13);header.writeUInt32BE(width);header.writeUInt32BE(height,4);header[8]=8;header[9]=6;
  const pixels=Buffer.alloc(height*(1+width*4));
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){const at=y*(1+width*4)+1+x*4;pixels[at]=255;pixels[at+3]=255;}
  // A literal acTL inside uncompressed IDAT pixel data is not a control chunk.
  Buffer.from('acTL').copy(pixels,1);
  const data=deflateSync(pixels,{level:0}),chunks=[pngChunk('IHDR',header)];
  const control=sequence=>{const result=Buffer.alloc(26);result.writeUInt32BE(sequence);result.writeUInt32BE(width,4);result.writeUInt32BE(height,8);result.writeUInt16BE(1,20);result.writeUInt16BE(10,22);return result;};
  if(animated){const animation=Buffer.alloc(8);animation.writeUInt32BE(2);chunks.push(pngChunk('acTL',animation),pngChunk('fcTL',control(0)));}
  chunks.push(pngChunk('IDAT',data));
  if(animated){const sequence=Buffer.alloc(4);sequence.writeUInt32BE(2);chunks.push(pngChunk('fcTL',control(1)),pngChunk('fdAT',Buffer.concat([sequence,data])));}
  chunks.push(pngChunk('IEND',Buffer.alloc(0)));
  return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),...chunks]);
}

test('rejects real animated PNG chunks without mistaking IDAT bytes for animation',async()=>{
  const apng=pngFixture(true),staticPng=pngFixture(false);
  assert.equal(staticPng.includes(Buffer.from('acTL')),true);
  assert.deepEqual(await decodeContentImage(staticPng),{mime:'image/png',width:100,height:100});
  await assert.rejects(decodeContentImage(apng),e=>e.status===422&&e.code==='animated_image_unsupported');
});
