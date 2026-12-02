/**
 * window.gtag が利用可能な場合に GA4 カスタムイベントを送信する。
 */
export function sendGtagEvent(
  eventName: string,
  params: Record<string, string | number>
) {
  if (typeof window === 'undefined') return;
  const gtagFn = (window as unknown as { gtag?: (...args: unknown[]) => void })
    .gtag;
  if (typeof gtagFn === 'function') {
    gtagFn('event', eventName, params);
  }
}
