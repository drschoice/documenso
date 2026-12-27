import { z } from 'zod';

import { MAX_BULK_IDS_PER_REQUEST } from '@documenso/lib/constants/request-limits';

// export const deleteOrganisationMembersMeta: TrpcOpenApiMeta = {
//   openapi: {
//     method: 'POST',
//     path: '/organisation/member/delete-many',
//     summary: 'Delete organisation members',
//     description: 'Delete organisation members',
//     tags: ['Organisation'],
//   },
// };

export const ZDeleteOrganisationMembersRequestSchema = z.object({
  organisationId: z.string(),
  organisationMemberIds: z
    .array(z.string())
    .max(MAX_BULK_IDS_PER_REQUEST)
    .refine((items) => new Set(items).size === items.length, {
      message: 'Organisation member ids must be unique, no duplicate values allowed',
    }),
});

export const ZDeleteOrganisationMembersResponseSchema = z.void();
