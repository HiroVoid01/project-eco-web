import awardHandler from '../_lib/admin-award.js';
import overviewHandler from '../_lib/admin-overview.js';
import productsHandler from '../_lib/admin-products.js';
import rewardsHandler from '../_lib/admin-rewards.js';
import usersHandler from '../_lib/admin-users.js';
import { sendJson } from '../_lib/http.js';

const ROUTES = {
  award: awardHandler,
  overview: overviewHandler,
  products: productsHandler,
  rewards: rewardsHandler,
  users: usersHandler,
};

function resolveRoute(req) {
  const fromQuery = req.query?.route;
  if (typeof fromQuery === 'string' && fromQuery) {
    return fromQuery;
  }
  if (Array.isArray(fromQuery) && fromQuery[0]) {
    return String(fromQuery[0]);
  }
  const pathname = (req.url || '').split('?')[0];
  const match = pathname.match(/^\/api\/admin\/([^/]+)\/?$/);
  return match ? match[1] : '';
}

export default async function handler(req, res) {
  const route = resolveRoute(req);
  const routeHandler = ROUTES[route];
  if (!routeHandler) {
    return sendJson(res, 404, { error: 'Endpoint admin tidak ditemukan.' });
  }
  return routeHandler(req, res);
}
