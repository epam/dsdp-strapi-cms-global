import fs from 'node:fs';
import path from 'node:path';

export default ({ env }) => {
  const client = env('DATABASE_CLIENT', 'sqlite');

  const sslConfig = () =>
    env.bool('DATABASE_SSL', false) && {
      key: fs.readFileSync(env('DATABASE_SSL_KEY_PATH')).toString(),
      cert: fs.readFileSync(env('DATABASE_SSL_CERT_PATH')).toString(),
      ca: fs.readFileSync(env('DATABASE_SSL_CA_PATH')).toString(),
      capath: env('DATABASE_SSL_CAPATH', undefined),
      cipher: env('DATABASE_SSL_CIPHER', undefined),
      rejectUnauthorized: env.bool('DATABASE_SSL_REJECT_UNAUTHORIZED', true),
    };

  const connections: Record<string, Record<string, unknown>> = {
    sqlite: {
      connection: {
        filename: path.join(__dirname, '..', '..', env('DATABASE_FILENAME', '.tmp/data.db')),
      },
      useNullAsDefault: true,
    },
    postgres: {
      connection: env('DATABASE_URL')
        ? { connectionString: env('DATABASE_URL'), ssl: sslConfig() }
        : {
            host: env('DATABASE_HOST', 'localhost'),
            port: env.int('DATABASE_PORT', 5432),
            database: env('DATABASE_NAME', 'strapi'),
            user: env('DATABASE_USERNAME', 'strapi'),
            password: env('DATABASE_PASSWORD', 'strapi'),
            ssl: sslConfig(),
          },
      pool: { min: env.int('DATABASE_POOL_MIN', 2), max: env.int('DATABASE_POOL_MAX', 10) },
    },
  };

  return {
    connection: {
      client,
      ...connections[client],
      acquireConnectionTimeout: env.int('DATABASE_CONNECTION_TIMEOUT', 60_000),
    },
  };
};
