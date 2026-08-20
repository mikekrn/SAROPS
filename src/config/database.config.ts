import { ConfigService } from '@nestjs/config';
import { MongooseModuleOptions } from '@nestjs/mongoose';

export function createMongooseOptions(
  configService: ConfigService,
): MongooseModuleOptions {
  const mongodbUri = configService.get<string>('MONGODB_URI');

  if (mongodbUri) {
    return {
      uri: mongodbUri,
      serverSelectionTimeoutMS: 5000,
    };
  }

  const host = configService.getOrThrow<string>('MONGO_HOST');
  const port = configService.getOrThrow<number>('MONGO_PORT');

  return {
    uri: `mongodb://${host}:${port}`,
    dbName: configService.getOrThrow<string>('MONGO_DATABASE'),
    user: configService.getOrThrow<string>('MONGO_ROOT_USERNAME'),
    pass: configService.getOrThrow<string>('MONGO_ROOT_PASSWORD'),
    authSource: configService.getOrThrow<string>('MONGO_AUTH_SOURCE'),
    serverSelectionTimeoutMS: 5000,
  };
}
