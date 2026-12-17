const EVENT = "cinelog:reviews-changed";

export function notifyReviewsChanged() {
  window.dispatchEvent(new Event(EVENT));
}

/** Returns an unsubscribe function, so it can be returned from useEffect. */
export function onReviewsChanged(fn: () => void) {
  window.addEventListener(EVENT, fn);
  return () => window.removeEventListener(EVENT, fn);
}