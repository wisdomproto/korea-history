const fs = require('node:fs/promises');
const path = require('node:path');
const { S3Client, PutObjectCommand, HeadObjectCommand } = require('../author-tool/node_modules/@aws-sdk/client-s3');

const [directory, version] = process.argv.slice(2);
if (!directory || !/^\d{8}-[a-f0-9]{12}$/.test(version)) throw new Error('Invalid media release version');
const bucket = process.env.R2_BUCKET_NAME;
const client = new S3Client({
  region: 'auto',
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {accessKeyId: process.env.R2_ACCESS_KEY_ID, secretAccessKey: process.env.R2_SECRET_ACCESS_KEY},
});

async function upload(id) {
  const body = await fs.readFile(path.join(directory, `${id}.mp4`));
  if (body.length < 10000) throw new Error(`Truncated video ${id}`);
  const Key = `driving/${version}/${id}.mp4`;
  await client.send(new PutObjectCommand({Bucket:bucket, Key, Body:body, ContentType:'video/mp4', CacheControl:'public, max-age=31536000, immutable'}));
  const head = await client.send(new HeadObjectCommand({Bucket:bucket, Key}));
  if (head.ContentLength !== body.length || head.ContentType !== 'video/mp4') throw new Error(`R2 verification failed for ${id}`);
  console.log(`Verified ${id} (${body.length} bytes)`);
}

async function main() {
  const ids = Array.from({length:35}, (_,i)=>966+i);
  await Promise.all(Array.from({length:4}, async()=>{
    while (ids.length) await upload(ids.shift());
  }));
}
main().catch(error=>{console.error(error.message);process.exitCode=1;});
