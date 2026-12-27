import { type APIRequestContext, type Page, expect, test } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import path from 'node:path';

import { NEXT_PUBLIC_WEBAPP_URL } from '@documenso/lib/constants/app';
import { seedPendingDocumentWithFullFields } from '@documenso/prisma/seed/documents';
import { seedUser } from '@documenso/prisma/seed/users';

import { apiSignin } from '../fixtures/authentication';

/**
 * Access checks for every route below the admin and signed-in layouts.
 *
 * The routes are read from the app's own route config, so a new page is covered
 * as soon as it exists. Each one is requested as a page and as data. The data
 * request names a single route (`?_routes=`), which makes the server skip the
 * loaders of the layouts above it: a check that lives only in a layout loader
 * passes the page request and fails the data request.
 */
type RouteConfig = { id: string; path?: string; file: string; children?: RouteConfig[] };
type AppRoute = { id: string; pattern: string; ancestors: string[] };

const ADMIN_LAYOUT_ID = 'routes/_authenticated+/admin+/_layout';
const AUTHENTICATED_LAYOUT_ID = 'routes/_authenticated+/_layout';

const flattenRoutes = (
  routes: RouteConfig[],
  parentPattern = '',
  ancestors: string[] = [],
): AppRoute[] =>
  routes.flatMap((route) => {
    const pattern = route.path ? `${parentPattern}/${route.path}` : parentPattern;

    return [
      { id: route.id, pattern, ancestors },
      ...flattenRoutes(route.children ?? [], pattern, [...ancestors, route.id]),
    ];
  });

const ROUTES = flattenRoutes(
  JSON.parse(
    execFileSync('npx', ['react-router', 'routes', '--json'], {
      cwd: path.join(__dirname, '../../../../apps/remix'),
      encoding: 'utf-8',
    }),
  ),
);

const ADMIN_ROUTES = ROUTES.filter(({ pattern }) => /^\/admin(\/|$)/i.test(pattern));

const SIGNED_IN_ROUTES = ROUTES.filter(({ ancestors }) =>
  ancestors.includes(AUTHENTICATED_LAYOUT_ID),
);

/**
 * A URL that matches the route. The values don't need to exist: access has to be
 * refused before anything is looked up.
 */
const toPathname = (pattern: string, params: Record<string, string> = {}) =>
  pattern
    .replace(/:(\w+)\??/g, (_match, name: string) => params[name] ?? 'envelope_missing')
    .replace(/\*$/, 'missing') || '/';

const requestPage = async (request: APIRequestContext, pathname: string) =>
  await request.get(`${NEXT_PUBLIC_WEBAPP_URL()}${pathname}`, { maxRedirects: 0 });

const requestData = async (
  request: APIRequestContext,
  { pathname, routeId, search = {} }: { pathname: string; routeId: string; search?: object },
) =>
  await request.get(`${NEXT_PUBLIC_WEBAPP_URL()}${pathname}.data`, {
    maxRedirects: 0,
    params: { ...search, _routes: routeId },
  });

/** React Router answers a redirected data request with a 202 that carries the target. */
const expectDataRedirect = async (
  response: Awaited<ReturnType<typeof requestData>>,
  location: string,
) => {
  const body = await response.text();

  expect(response.status(), body.slice(0, 200)).toBe(202);
  expect(body).toContain('"redirect"');
  expect(body).toContain(`"${location}"`);
};

const expectRefused = async (page: Page, route: AppRoute, location: string) => {
  const { request } = page.context();
  const pathname = toPathname(route.pattern);

  const pageResponse = await requestPage(request, pathname);

  expect(pageResponse.status()).toBe(302);
  expect(pageResponse.headers().location).toBe(location);

  await expectDataRedirect(await requestData(request, { pathname, routeId: route.id }), location);

  // An action on the same route, as a page and as data.
  for (const suffix of ['', '.data']) {
    const response = await request.post(`${NEXT_PUBLIC_WEBAPP_URL()}${pathname}${suffix}`, {
      maxRedirects: 0,
      form: { probe: '1' },
    });

    expect(response.status()).toBe(suffix ? 202 : 302);
  }
};

const seedDocumentWithSecrets = async () => {
  const { user: sender, team, organisation } = await seedUser();

  const { document, recipients } = await seedPendingDocumentWithFullFields({
    owner: sender,
    teamId: team.id,
    recipients: ['route-access-recipient@test.documenso.com'],
  });

  return { sender, organisation, document, recipient: recipients[0] };
};

test.describe('[ADMIN_ROUTES]', () => {
  test('every /admin route sits below the admin layout', () => {
    expect(ADMIN_ROUTES.length).toBeGreaterThan(10);

    const outside = ADMIN_ROUTES.filter(
      ({ id, ancestors }) => id !== ADMIN_LAYOUT_ID && !ancestors.includes(ADMIN_LAYOUT_ID),
    );

    expect(outside.map(({ id }) => id)).toEqual([]);
  });

  test('signed out: every admin page, data request and action is refused', async ({ page }) => {
    for (const route of ADMIN_ROUTES) {
      await test.step(route.id, async () => expectRefused(page, route, '/signin'));
    }
  });

  test('signed in without the admin role: every admin page, data request and action is refused', async ({
    page,
  }) => {
    const { user } = await seedUser();

    await apiSignin({ page, email: user.email });

    for (const route of ADMIN_ROUTES) {
      await test.step(route.id, async () => expectRefused(page, route, '/'));
    }
  });

  test('admin: pages and data requests still work', async ({ page }) => {
    const { organisation, document, recipient } = await seedDocumentWithSecrets();
    const { user: admin } = await seedUser({ isAdmin: true });

    await apiSignin({ page, email: admin.email });

    const { request } = page.context();

    for (const route of ADMIN_ROUTES) {
      await test.step(route.id, async () => {
        const id = route.pattern.includes('documents') ? document.id : organisation.id;
        const pathname = toPathname(route.pattern, { id });

        const pageResponse = await requestPage(request, pathname);

        // The admin index only forwards to the stats page.
        if (pathname === '/admin') {
          expect(pageResponse.headers().location).toBe('/admin/stats');
          return;
        }

        expect(pageResponse.status()).toBe(200);
      });
    }

    const documentData = await requestData(request, {
      pathname: `/admin/documents/${document.id}`,
      routeId: 'routes/_authenticated+/admin+/documents.$id',
    });

    expect(documentData.status()).toBe(200);
    expect(await documentData.text()).toContain(recipient.email);

    await page.goto(`${NEXT_PUBLIC_WEBAPP_URL()}/admin/users`);
    await expect(page.getByRole('heading', { name: 'Manage users' })).toBeVisible();
  });
});

test.describe('[SIGNED_IN_ROUTES]', () => {
  test('signed out: every signed-in page, data request and action is refused', async ({ page }) => {
    expect(SIGNED_IN_ROUTES.length).toBeGreaterThan(ADMIN_ROUTES.length);

    for (const route of SIGNED_IN_ROUTES) {
      await test.step(route.id, async () => expectRefused(page, route, '/signin'));
    }
  });
});
