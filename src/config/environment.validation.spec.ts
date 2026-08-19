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
    });
  });

  it('rejects missing MongoDB credentials', (): void => {
    expect(() => validateEnvironment({})).toThrow(
      'Invalid environment configuration',
    );
  });
});
