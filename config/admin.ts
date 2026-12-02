import { createPreviewConfig } from './preview';

export default ({ env }) => ({
  serveAdminPanel: env.bool('SERVE_ADMIN_PANEL', env('NODE_ENV') !== 'production'),
  auth: {
    secret: env('ADMIN_JWT_SECRET'),
  },
  apiToken: {
    salt: env('API_TOKEN_SALT'),
  },
  transfer: {
    token: {
      salt: env('TRANSFER_TOKEN_SALT'),
    },
  },
  secrets: {
    encryptionKey: env('ENCRYPTION_KEY'),
  },
  flags: {
    nps: env.bool('FLAG_NPS', true),
    promoteEE: env.bool('FLAG_PROMOTE_EE', true),
  },
  preview: createPreviewConfig(env),
});
