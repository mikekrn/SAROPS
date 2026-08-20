import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { createMongooseOptions } from './config/database.config';
import { validateEnvironment } from './config/environment.validation';
import { HealthModule } from './health/health.module';
import { SarModule } from './sar/sar.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      cache: true,
      isGlobal: true,
      validate: validateEnvironment,
    }),
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: createMongooseOptions,
    }),
    HealthModule,
    SarModule,
  ],
})
export class AppModule {}
