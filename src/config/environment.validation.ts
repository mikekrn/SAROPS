import { plainToInstance, Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsString,
  Max,
  Min,
  validateSync,
} from 'class-validator';

class EnvironmentVariables {
  @IsString()
  @IsNotEmpty()
  readonly MONGO_ROOT_USERNAME!: string;

  @IsString()
  @IsNotEmpty()
  readonly MONGO_ROOT_PASSWORD!: string;

  @IsString()
  @IsNotEmpty()
  readonly MONGO_HOST: string = 'localhost';

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(65535)
  readonly MONGO_PORT: number = 27017;

  @IsString()
  @IsNotEmpty()
  readonly MONGO_DATABASE: string = 'sar-patterns-db';

  @IsString()
  @IsNotEmpty()
  readonly MONGO_AUTH_SOURCE: string = 'admin';
}

export function validateEnvironment(
  environment: Record<string, unknown>,
): Record<string, unknown> {
  const validatedEnvironment = plainToInstance(
    EnvironmentVariables,
    environment,
    { enableImplicitConversion: true },
  );
  const errors = validateSync(validatedEnvironment, {
    skipMissingProperties: false,
  });

  if (errors.length > 0) {
    throw new Error(`Invalid environment configuration: ${errors.toString()}`);
  }

  return { ...environment, ...validatedEnvironment };
}
