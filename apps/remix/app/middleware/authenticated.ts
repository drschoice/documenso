import { type MiddlewareFunction, redirect } from 'react-router';

import { getOptionalSession } from '@documenso/auth/server/lib/utils/get-session';

/**
 * Gate for the `_authenticated+` route tree. Middleware rather than the layout
 * loader, so it runs for every page and data request below the layout.
 */
export const authenticatedMiddleware: MiddlewareFunction = async ({ request }, next) => {
  const { isAuthenticated } = await getOptionalSession(request);

  if (!isAuthenticated) {
    throw redirect('/signin');
  }

  return next();
};
