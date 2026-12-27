import { OrganisationMemberRole } from '@prisma/client';
import { z } from 'zod';

import { MAX_ITEMS_PER_REQUEST } from '@documenso/lib/constants/request-limits';

// export const createOrganisationGroupMeta: TrpcOpenApiMeta = {
//   openapi: {
//     method: 'POST',
//     path: '/organisation/{teamId}/groups',
//     summary: 'Create organisation group',
//     description: 'Create a new group for a organisation',
//     tags: ['Organisation'],
//   },
// };

export const ZCreateOrganisationGroupRequestSchema = z.object({
  organisationId: z.string(),
  organisationRole: z.nativeEnum(OrganisationMemberRole),
  name: z.string().max(100),
  memberIds: z.array(z.string()).max(MAX_ITEMS_PER_REQUEST),
});

export const ZCreateOrganisationGroupResponseSchema = z.void();
