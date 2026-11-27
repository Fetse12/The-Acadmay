/**
 * Privacy-first telemetry and analytics for Timhirt Academy.
 * Strictly respects user privacy preferences (DNT / Global Privacy Control)
 * and never transmits personally identifiable information (PII).
 */

export interface AnalyticsEvent {
  name:
    | 'page_view'
    | 'course_view'
    | 'course_enroll'
    | 'checkout_initiated'
    | 'checkout_completed'
    | 'lesson_start'
    | 'lesson_complete'
    | 'quiz_submitted'
    | 'certificate_viewed'
    | 'certificate_verified';
  properties?: Record<string, string | number | boolean | null | undefined>;
}

export function trackEvent(name: AnalyticsEvent['name'], properties: AnalyticsEvent['properties'] = {}): void {
  if (typeof window === 'undefined') return;

  // Respect Global Privacy Control and Do Not Track headers
  if (
    navigator.doNotTrack === '1' ||
    (window as any).doNotTrack === '1' ||
    (navigator as any).globalPrivacyControl === true
  ) {
    return;
  }

  try {
    const payload = {
      event: name,
      timestamp: new Date().toISOString(),
      path: window.location.pathname,
      properties: {
        ...properties,
        screen: `${window.innerWidth}x${window.innerHeight}`,
      },
    };

    // Safe, non-blocking telemetry logging
    if (process.env.NODE_ENV === 'development') {
      console.debug('[Telemetry]', payload);
    }
  } catch {
    // Fail silently to never disrupt learner experience
  }
}
