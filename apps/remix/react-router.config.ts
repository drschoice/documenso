import type { Config } from '@react-router/dev/config';

export default {
  appDirectory: 'app',
  ssr: true,
  future: {
    // Required by the access checks in `app/middleware`: without it they never run.
    v8_middleware: true,
  },
} satisfies Config;
