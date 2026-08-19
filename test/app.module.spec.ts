import { AppModule } from '../src/app.module';

describe('AppModule', () => {
  it('declares the application module', (): void => {
    expect(AppModule).toBeDefined();
  });
});
