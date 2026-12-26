import app from '../backend/src/index';

export default function handler(req: any, res: any) {
  const requestUrl = new URL(req.url || '/', `https://${req.headers.host || 'localhost'}`);
  const originalPath = requestUrl.searchParams.get('__api_path');

  if (originalPath) {
    requestUrl.searchParams.delete('__api_path');
    const remainingQuery = requestUrl.searchParams.toString();
    req.url = `${originalPath}${remainingQuery ? `?${remainingQuery}` : ''}`;
  }

  return app(req, res);
}
