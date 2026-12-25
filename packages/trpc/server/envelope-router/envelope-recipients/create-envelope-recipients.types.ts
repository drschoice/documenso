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
  ZEnvelopeRecipientLiteSchema,
  ZRecipientEmailSchema,
  ZRecipientNamePartsRequestSchema,
} from '@documenso/lib/types/recipient';

import type { TrpcRouteMeta } from '../../trpc';

export const createEnvelopeRecipientsMeta: TrpcRouteMeta = {
  openapi: {
    method: 'POST',
    path: '/envelope/recipient/create-many',
    summary: 'Create envelope recipients',
    description: 'Create multiple recipients for an envelope',
    tags: ['Envelope Recipients'],
  },
};

export const ZCreateEnvelopeRecipientSchema = z.object({
  email: ZRecipientEmailSchema,
  name: z.string().max(255),
  ...ZRecipientNamePartsRequestSchema,
  role: z.nativeEnum(RecipientRole),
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

export const ZCreateEnvelopeRecipientsRequestSchema = z.object({
  envelopeId: z.string(),
  data: ZCreateEnvelopeRecipientSchema.array().max(MAX_RECIPIENTS_PER_REQUEST),
});

export const ZCreateEnvelopeRecipientsResponseSchema = z.object({
  data: ZEnvelopeRecipientLiteSchema.array(),
});

export type TCreateEnvelopeRecipientsRequest = z.infer<
  typeof ZCreateEnvelopeRecipientsRequestSchema
>;
export type TCreateEnvelopeRecipientsResponse = z.infer<
  typeof ZCreateEnvelopeRecipientsResponseSchema
>;
