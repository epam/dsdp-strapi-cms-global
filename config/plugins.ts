export default ({ env }) => ({
  'simple-icons': {
    enabled: true,
    resolve: './src/plugins/simple-icons',
  },
  prometheus: {
    enabled: env.bool('METRICS_ENABLED', true),
    config: {
      collectDefaultMetrics: {},
      labels: {
        app: 'strapi-global',
        environment: env('NODE_ENV', 'development'),
      },
      server: {
        port: env.int('METRIC_PORT', 9000),
        host: env('METRIC_HOST', '0.0.0.0'),
        path: '/metrics',
      },
      // Collapses dynamic path segments (uuids / numeric ids) so per-entity
      // paths don't each become their own metric-label cardinality explosion.
      normalize: (ctx: { path: string }): string => {
        let path = (ctx.path ?? '').split('?')[0];
        path = path.replace(
          /[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}/gi,
          ':uuid',
        );
        path = path.replace(/\/\d+(?=\/|$)/g, '/:id');
        path = path.replace(/\/{2,}/g, '/');
        return path.length > 1 && path.endsWith('/') ? path.slice(0, -1) : path;
      },
    },
  },
  upload: {
    config: {
      provider: '@strapi/provider-upload-aws-s3',
      providerOptions: {
        baseUrl: env('S3_PUBLIC_BASE_URL'),
        region: env('S3_REGION'),
        credentials: {
          accessKeyId: env('S3_ACCESS_KEY_ID'),
          secretAccessKey: env('S3_SECRET_ACCESS_KEY'),
        },
        endpoint: env('S3_ENDPOINT'),
        forcePathStyle: true,
        params: {
          Bucket: env('S3_BUCKET'),
        },
      },
    },
  },
});
