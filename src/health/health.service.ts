import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { Connection } from 'mongoose';

export interface HealthStatus {
  readonly status: 'ok';
  readonly database: 'connected';
}

@Injectable()
export class HealthService {
  constructor(@InjectConnection() private readonly connection: Connection) {}

  async check(): Promise<HealthStatus> {
    if (!this.connection.db) {
      throw new ServiceUnavailableException('Database is not available');
    }

    try {
      await this.connection.db.admin().ping();

      return {
        status: 'ok',
        database: 'connected',
      };
    } catch {
      throw new ServiceUnavailableException('Database is not available');
    }
  }
}
