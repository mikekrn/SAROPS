import { ServiceUnavailableException } from '@nestjs/common';
import { Connection } from 'mongoose';
import { HealthService } from './health.service';

describe('HealthService', () => {
  it('reports a healthy MongoDB connection', async (): Promise<void> => {
    const ping = jest.fn<Promise<Record<string, unknown>>, []>();
    ping.mockResolvedValue({ ok: 1 });
    const connection = {
      db: {
        admin: () => ({ ping }),
      },
    } as unknown as Connection;
    const service = new HealthService(connection);

    await expect(service.check()).resolves.toEqual({
      status: 'ok',
      database: 'connected',
    });
    expect(ping).toHaveBeenCalledTimes(1);
  });

  it('returns service unavailable when MongoDB cannot be reached', async (): Promise<void> => {
    const ping = jest.fn<Promise<Record<string, unknown>>, []>();
    ping.mockRejectedValue(new Error('connection failed'));
    const connection = {
      db: {
        admin: () => ({ ping }),
      },
    } as unknown as Connection;
    const service = new HealthService(connection);

    await expect(service.check()).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
  });
});
