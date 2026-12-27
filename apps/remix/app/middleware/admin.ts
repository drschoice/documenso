import { type MiddlewareFunction, redirect } from 'react-router';

import { getOptionalSession } from '@documenso/auth/server/lib/utils/get-session';
import { isAdmin } from '@documenso/lib/utils/is-admin';

/**
 * Gate for every route nested under the admin layout. Middleware runs before any
 * matched loader or action, unlike the layout loader, which can be left out of a
 * data request.
 */
export const adminMiddleware: MiddlewareFunction = async ({ request }, next) => {
  const { user } = await getOptionalSession(request);

  if (!user || !isAdmin(user)) {
    throw redirect('/');
  }

  return next();
};
