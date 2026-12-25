import { Role } from '@prisma/client';
import { z } from 'zod';

import { MAX_ITEMS_PER_REQUEST } from '@documenso/lib/constants/request-limits';
import { zEmail } from '@documenso/lib/utils/zod';

export const ZUpdateUserRequestSchema = z.object({
  id: z.number().min(1),
  name: z.string().nullish(),
  email: zEmail().optional(),
  roles: z.array(z.nativeEnum(Role)).max(MAX_ITEMS_PER_REQUEST).optional(),
});

export const ZUpdateUserResponseSchema = z.void();

export type TUpdateUserRequest = z.infer<typeof ZUpdateUserRequestSchema>;
export type TUpdateUserResponse = z.infer<typeof ZUpdateUserResponseSchema>;
