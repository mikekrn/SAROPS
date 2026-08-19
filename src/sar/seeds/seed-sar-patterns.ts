import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../../app.module';
import { SarPatternSeederService } from './sar-pattern-seeder.service';

const logger = new Logger('SarPatternSeeder');

async function seedSarPatterns(): Promise<void> {
  const application = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'log', 'warn'],
  });

  try {
    const seeder = application.get(SarPatternSeederService);
    const insertedCount = await seeder.seed();

    logger.log(`SAR pattern seed completed; inserted ${insertedCount} records`);
  } finally {
    await application.close();
  }
}

void seedSarPatterns().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : 'Unknown error';

  logger.error(`Unable to seed SAR patterns: ${message}`);
  process.exitCode = 1;
});
