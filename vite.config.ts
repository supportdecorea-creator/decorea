import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import crypto from 'node:crypto';
import path from 'path';
import Razorpay from 'razorpay';
import { defineConfig, loadEnv, type Plugin } from 'vite';

/**
 * Node-only dev middleware so `npm run dev` handles Razorpay order creation &
 * HMAC-SHA256 signature verification directly using `.env`.
 * RAZORPAY_KEY_SECRET is never bundled or sent to the browser.
 */
function razorpayDevPlugin(env: Record<string, string>): Plugin {
  const keyId = (env.RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID || '').trim();
  const keySecret = (env.RAZORPAY_KEY_SECRET || process.env.RAZORPAY_KEY_SECRET || '').trim();
  const ok = /^rzp_(test|live)_/.test(keyId) && keySecret.length > 10;
  const mode = keyId.startsWith('rzp_live_') ? 'live' : 'test';
  const orderAmounts = new Map<string, number>();

  const readJson = (req: any): Promise<any> =>
    new Promise((resolve) => {
      let body = '';
      req.on('data', (chunk: Buffer) => (body += chunk.toString()));
      req.on('end', () => {
        try {
          resolve(body ? JSON.parse(body) : {});
        } catch {
          resolve({});
        }
      });
    });

  const sendJson = (res: any, status: number, payload: unknown) => {
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Cache-Control', 'no-store');
    res.end(JSON.stringify(payload));
  };

  return {
    name: 'decorea-razorpay-dev-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const urlPath = (req.url || '').split('?')[0].replace(/\/+$/, '');
        if (urlPath === '/api/razorpay/config' && req.method === 'GET') {
          return sendJson(res, 200, { enabled: ok, keyId: ok ? keyId : '', mode });
        }

        const isCreateOrder =
          (urlPath === '/api/create-order' || urlPath === '/api/razorpay/create-order') && req.method === 'POST';
        if (isCreateOrder) {
          if (!ok) {
            return sendJson(res, 401, { success: false, error: 'Razorpay credentials are not configured in .env.' });
          }
          try {
            const body = await readJson(req);
            const rawAmount = Number(body?.amount_paise ?? body?.amount);
            const currency = String(body?.currency || 'INR').toUpperCase();
            const receipt = String(body?.receipt || `rec_${Date.now()}`).slice(0, 40);
            const isPaise =
              body?.amount_paise != null || body?.amountUnit === 'paise' || urlPath === '/api/create-order';
            const amountPaise = isPaise ? Math.round(rawAmount) : Math.round(rawAmount * 100);
            if (!Number.isFinite(rawAmount) || amountPaise < 100 || amountPaise > 50000000) {
              return sendJson(res, 400, {
                success: false,
                error: 'Invalid order amount. Minimum amount is 100 paise (₹1).',
              });
            }
            const rzp = new Razorpay({ key_id: keyId, key_secret: keySecret });
            const order: any = await rzp.orders.create({
              amount: amountPaise,
              currency,
              receipt,
              payment_capture: true,
              notes: { receipt, store: 'DeCorea' },
            });
            orderAmounts.set(order.id, order.amount);
            return sendJson(res, 200, {
              success: true,
              order_id: order.id,
              orderId: order.id,
              amount: order.amount,
              currency: order.currency,
              keyId,
            });
          } catch (err: any) {
            const status = err?.statusCode === 401 ? 401 : 500;
            return sendJson(res, status, {
              success: false,
              error:
                status === 401
                  ? 'Razorpay authentication failed. Check RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.'
                  : err?.error?.description || 'Could not reach the payment gateway.',
            });
          }
        }

        const isVerify =
          (urlPath === '/api/verify-payment' || urlPath === '/api/razorpay/verify-payment') && req.method === 'POST';
        if (isVerify) {
          if (!ok) {
            return sendJson(res, 401, { verified: false, success: false, error: 'Razorpay credentials not configured.' });
          }
          try {
            const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = await readJson(req);
            if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
              return sendJson(res, 400, {
                verified: false,
                success: false,
                error: 'Missing required payment verification fields.',
              });
            }
            const expected = crypto
              .createHmac('sha256', keySecret)
              .update(`${razorpay_order_id}|${razorpay_payment_id}`)
              .digest('hex');
            const a = Buffer.from(expected);
            const b = Buffer.from(String(razorpay_signature));
            if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
              return sendJson(res, 400, { verified: false, success: false, error: 'Payment signature mismatch.' });
            }
            const rzp = new Razorpay({ key_id: keyId, key_secret: keySecret });
            const payment: any = await rzp.payments.fetch(String(razorpay_payment_id));
            const knownAmount = orderAmounts.get(razorpay_order_id);
            const statusOk = payment.status === 'captured' || payment.status === 'authorized';
            if (payment.order_id !== razorpay_order_id || !statusOk || (knownAmount && payment.amount !== knownAmount)) {
              return sendJson(res, 400, {
                verified: false,
                success: false,
                error: 'Payment could not be confirmed with Razorpay.',
              });
            }
            return sendJson(res, 200, {
              verified: true,
              success: true,
              orderId: razorpay_order_id,
              paymentId: payment.id,
              method: payment.method,
              amount: payment.amount / 100,
              status: payment.status,
            });
          } catch (err: any) {
            const status = err?.statusCode === 401 ? 401 : 500;
            return sendJson(res, status, { verified: false, success: false, error: 'Verification error.' });
          }
        }

        return next();
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react(), tailwindcss(), razorpayDevPlugin(env)],
    build: {
      // separate long-lived library files so returning visitors reuse them from cache
      rollupOptions: {
        output: {
          manualChunks(id: string) {
            if (!id.includes('node_modules')) return undefined;
            if (/[\/]@?firebase[\/](analytics|installations)|@firebase[\/](analytics|installations)/.test(id)) return 'vendor-firebase-analytics';
            if (id.includes('firebase') || id.includes('@firebase')) return 'vendor-firebase';
            if (id.includes('react-dom') || id.includes('/react/') || id.includes('scheduler')) return 'vendor-react';
            if (id.includes('motion') || id.includes('framer')) return 'vendor-motion';
            if (id.includes('gsap')) return 'vendor-gsap';
            if (id.includes('three')) return 'vendor-three';
            return undefined;
          },
        },
      },
      chunkSizeWarningLimit: 900,
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
        '@designcodeio/threeui/style.css': path.resolve(__dirname, 'src/shaders/threeui.css'),
        '@designcodeio/threeui': path.resolve(__dirname, 'src/shaders/index.ts'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
