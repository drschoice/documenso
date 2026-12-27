import { RecipientRole } from '@prisma/client';
import { z } from 'zod';

import {
  MAX_ITEMS_PER_REQUEST,
  MAX_RECIPIENTS_PER_REQUEST,
} from '@documenso/lib/constants/request-limits';
import {
  ZRecipientAccessAuthTypesSchema,
  ZRecipientActionAuthTypesSchema,
} from '@documenso/lib/types/document-auth';
import {
  ZRecipientEmailSchema,
  ZRecipientLiteSchema,
  ZRecipientNamePartsRequestSchema,
} from '@documenso/lib/types/recipient';

import type { TrpcRouteMeta } from '../../trpc';

export const updateEnvelopeRecipientsMeta: TrpcRouteMeta = {
  openapi: {
    method: 'POST',
    path: '/envelope/recipient/update-many',
    summary: 'Update envelope recipients',
    description: 'Update multiple recipients for an envelope',
    tags: ['Envelope Recipients'],
  },
};

export const ZUpdateEnvelopeRecipientSchema = z.object({
  id: z.number().describe('The ID of the recipient to update.'),
  email: ZRecipientEmailSchema.optional(),
  name: z.string().max(255).optional(),
  ...ZRecipientNamePartsRequestSchema,
  role: z.nativeEnum(RecipientRole).optional(),
  signingOrder: z.number().optional(),
  accessAuth: z
    .array(ZRecipientAccessAuthTypesSchema)
    .max(MAX_ITEMS_PER_REQUEST)
    .default([])
    .optional(),
  actionAuth: z
    .array(ZRecipientActionAuthTypesSchema)
    .max(MAX_ITEMS_PER_REQUEST)
    .default([])
    .optional(),
});

export const ZUpdateEnvelopeRecipientsRequestSchema = z.object({
  envelopeId: z.string(),
  data: ZUpdateEnvelopeRecipientSchema.array().max(MAX_RECIPIENTS_PER_REQUEST),
});

export const ZUpdateEnvelopeRecipientsResponseSchema = z.object({
  data: ZRecipientLiteSchema.array(),
});

export type TUpdateEnvelopeRecipientsRequest = z.infer<
  typeof ZUpdateEnvelopeRecipientsRequestSchema
>;
export type TUpdateEnvelopeRecipientsResponse = z.infer<
  typeof ZUpdateEnvelopeRecipientsResponseSchema
>;
