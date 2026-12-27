import { describe, expect, it } from 'vitest';

import {
  maxMultipartBodyBytes,
  MAX_REQUEST_BODY_BYTES,
  isMultipartRequest,
} from './request-body-limit';

describe('isMultipartRequest', () => {
  it('matches multipart bodies whatever the case or boundary', () => {
    expect(isMultipartRequest('multipart/form-data; boundary=abc')).toBe(true);
    expect(isMultipartRequest('Multipart/Form-Data')).toBe(true);
  });

  it('treats JSON, form posts and a missing header as non-multipart', () => {
    expect(isMultipartRequest('application/json')).toBe(false);
    expect(isMultipartRequest('application/x-www-form-urlencoded')).toBe(false);
    expect(isMultipartRequest(undefined)).toBe(false);
  });
});

describe('body limits', () => {
  it('caps non-upload bodies at 10 MB', () => {
    expect(MAX_REQUEST_BODY_BYTES).toBe(10 * 1024 * 1024);
  });

  it('lets an upload carry ten full-size files plus its JSON payload', () => {
    expect(maxMultipartBodyBytes(50)).toBe(510 * 1024 * 1024);
  });
});
