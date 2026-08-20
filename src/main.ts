import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
import { configureApp } from './configure-app';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  configureApp(app);
  app.enableShutdownHooks();

  await app.listen(configService.getOrThrow<number>('PORT'), '0.0.0.0');
}

void bootstrap();
