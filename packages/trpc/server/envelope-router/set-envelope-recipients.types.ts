import { EnvelopeType, RecipientRole } from '@prisma/client';
import { z } from 'zod';

import {
  MAX_ITEMS_PER_REQUEST,
  MAX_RECIPIENTS_PER_REQUEST,
} from '@documenso/lib/constants/request-limits';
import { ZRecipientActionAuthTypesSchema } from '@documenso/lib/types/document-auth';
import {
  ZRecipientEmailSchema,
  ZRecipientLiteSchema,
  ZRecipientNamePartsRequestSchema,
} from '@documenso/lib/types/recipient';

export const ZSetEnvelopeRecipientSchema = z.object({
  id: z.number().optional(),
  email: ZRecipientEmailSchema,
  name: z.string().max(255),
  ...ZRecipientNamePartsRequestSchema,
  role: z.nativeEnum(RecipientRole),
  signingOrder: z.number().optional(),
  actionAuth: z
    .array(ZRecipientActionAuthTypesSchema)
    .max(MAX_ITEMS_PER_REQUEST)
    .optional()
    .default([]),
});

export const ZSetEnvelopeRecipientsRequestSchema = z.object({
  envelopeId: z.string(),
  envelopeType: z.nativeEnum(EnvelopeType),
  recipients: ZSetEnvelopeRecipientSchema.array().max(MAX_RECIPIENTS_PER_REQUEST),
});

export const ZSetEnvelopeRecipientsResponseSchema = z.object({
  data: ZRecipientLiteSchema.omit({
    documentId: true,
    templateId: true,
  }).array(),
});

export type TSetEnvelopeRecipientsRequest = z.infer<typeof ZSetEnvelopeRecipientsRequestSchema>;
export type TSetEnvelopeRecipientsResponse = z.infer<typeof ZSetEnvelopeRecipientsResponseSchema>;
