import 'reflect-metadata';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';

async function start() {
  const port = Number(process.env.PORT ?? '3010');
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT має бути цілим числом від 1 до 65535.');
  }

  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.setGlobalPrefix('api');
  app.enableShutdownHooks();
  const web = resolve('frontend/dist');
  if (existsSync(resolve(web, 'index.html'))) app.useStaticAssets(web);
  await app.listen(port, '127.0.0.1');
  console.log(`FixPoint: http://127.0.0.1:${port}/`);
}

start().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
