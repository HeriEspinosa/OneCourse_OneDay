import { handle } from 'hono/vercel';
import { createApi } from '@/server/api';

const app = createApi();

export const GET = handle(app);
export const OPTIONS = handle(app);
