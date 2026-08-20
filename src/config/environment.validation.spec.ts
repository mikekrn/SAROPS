import 'reflect-metadata';
import { validateEnvironment } from './environment.validation';

describe('environment validation', () => {
  it('applies MongoDB connection defaults', (): void => {
    const environment = validateEnvironment({
      MONGO_ROOT_USERNAME: 'sar_root',
      MONGO_ROOT_PASSWORD: 'secret',
    });

    expect(environment).toMatchObject({
      MONGO_HOST: 'localhost',
      MONGO_PORT: 27017,
      MONGO_DATABASE: 'sar-patterns-db',
      MONGO_AUTH_SOURCE: 'admin',
      PORT: 3000,
    });
  });

  it('accepts an Atlas URI without local MongoDB credentials', (): void => {
    const environment = validateEnvironment({
      MONGODB_URI:
        'mongodb+srv://sar-api-user:secret@example.mongodb.net/sar-patterns-db',
      PORT: '4000',
    });

    expect(environment).toMatchObject({
      MONGODB_URI:
        'mongodb+srv://sar-api-user:secret@example.mongodb.net/sar-patterns-db',
      PORT: 4000,
    });
  });

  it('rejects an invalid MongoDB URI', (): void => {
    expect(() =>
      validateEnvironment({ MONGODB_URI: 'https://example.com/database' }),
    ).toThrow('Invalid environment configuration');
  });

  it('rejects missing MongoDB credentials', (): void => {
    expect(() => validateEnvironment({})).toThrow(
      'Invalid environment configuration',
    );
  });
});
