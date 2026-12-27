import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { CLIENT_ORIGIN, localOnly } from './common/local-only.middleware';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.use(localOnly);
  app.enableCors({
    origin: CLIENT_ORIGIN,
    credentials: true,
  });
  await app.listen(process.env.PORT ?? 3000, '127.0.0.1');
}
bootstrap();
