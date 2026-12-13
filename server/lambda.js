import fs from 'fs';
import serverless from 'serverless-http';
import { S3Client, GetObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3';
import app from './index.js';
import { resetDbCache } from './services/dbService.js';

const s3 = new S3Client({});
const Bucket = 'campuspulse-data-177062635021';
const Key = 'db.json';
const FILE = '/tmp/data/db.json';
const run = serverless(app);
const read = () => (fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf-8') : null);

export const handler = async (event, context) => {
  fs.mkdirSync('/tmp/data', { recursive: true });
  try {
    const obj = await s3.send(new GetObjectCommand({ Bucket, Key }));
    fs.writeFileSync(FILE, await obj.Body.transformToString());
  } catch (e) {
    if (e.name !== 'NoSuchKey') throw e;
    fs.rmSync(FILE, { force: true });
  }
  resetDbCache();
  const before = read();
  const response = await run(event, context);
  const after = read();
  if (after && after !== before) {
    await s3.send(new PutObjectCommand({ Bucket, Key, Body: after, ContentType: 'application/json' }));
  }
  return response;
};
