/**
 * Upper bounds for array lengths in request (input) schemas.
 *
 * These exist to stop a single request from allocating an unbounded number of
 * array elements while being parsed. They are intentionally far above any
 * realistic use.
 */

/**
 * Maximum fields in a single request (set fields, create envelope, templates, etc).
 */
export const MAX_FIELDS_PER_REQUEST = 10_000;

/**
 * Maximum recipients/signers in a single request.
 */
export const MAX_RECIPIENTS_PER_REQUEST = 500;

/**
 * Maximum entries in an option/value list inside field meta (dropdown, checkbox, radio, etc).
 */
export const MAX_FIELD_META_OPTIONS = 1000;

/**
 * Maximum IDs in a bulk operation request.
 */
export const MAX_BULK_IDS_PER_REQUEST = 1000;

/**
 * Maximum entries for any other list in a request (emails, strings, tags, attachments,
 * envelope items, files, auth types, etc).
 */
export const MAX_ITEMS_PER_REQUEST = 1000;
