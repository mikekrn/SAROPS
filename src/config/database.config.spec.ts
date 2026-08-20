import { ConfigService } from '@nestjs/config';
import { createMongooseOptions } from './database.config';

describe('createMongooseOptions', () => {
  it('uses MONGODB_URI when it is configured', (): void => {
    const uri =
      'mongodb+srv://sar-api-user:secret@example.mongodb.net/sar-patterns-db';
    const configService = new ConfigService({ MONGODB_URI: uri });

    expect(createMongooseOptions(configService)).toEqual({
      uri,
      serverSelectionTimeoutMS: 5000,
    });
  });

  it('keeps the local MongoDB configuration as a fallback', (): void => {
    const configService = new ConfigService({
      MONGO_HOST: 'localhost',
      MONGO_PORT: 27017,
      MONGO_DATABASE: 'sar-patterns-db',
      MONGO_ROOT_USERNAME: 'sar_root',
      MONGO_ROOT_PASSWORD: 'secret',
      MONGO_AUTH_SOURCE: 'admin',
    });

    expect(createMongooseOptions(configService)).toEqual({
      uri: 'mongodb://localhost:27017',
      dbName: 'sar-patterns-db',
      user: 'sar_root',
      pass: 'secret',
      authSource: 'admin',
      serverSelectionTimeoutMS: 5000,
    });
  });
});
