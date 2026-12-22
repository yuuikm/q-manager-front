const METRIKA_ID = 95516632;
const GA_ID = import.meta.env.VITE_GA_ID as string | undefined;

type AnalyticsWindow = Window & {
  ym?: (...args: unknown[]) => void;
  gtag?: (...args: unknown[]) => void;
  dataLayer?: unknown[];
};

const win = () => window as AnalyticsWindow;

export const trackPageView = (url: string, title: string, referrer: string) => {
  win().ym?.(METRIKA_ID, 'hit', url, { title, referer: referrer });
  win().gtag?.('event', 'page_view', { page_location: url, page_title: title, page_referrer: referrer });
};

export const loadDeferredAnalytics = () => {
  if (!GA_ID || win().gtag) return;

  const start = () => {
    const w = win();
    w.dataLayer = w.dataLayer || [];
    w.gtag = function gtag() {
      w.dataLayer!.push(arguments);
    };
    w.gtag('js', new Date());
    w.gtag('config', GA_ID);
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
    document.head.appendChild(script);
  };

  const idle = () => ('requestIdleCallback' in window ? window.requestIdleCallback(start, { timeout: 4000 }) : setTimeout(start, 2500));
  if (document.readyState === 'complete') idle();
  else window.addEventListener('load', idle, { once: true });
};
