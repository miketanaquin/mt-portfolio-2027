export const projectEngineering: Partial<Record<string, { heading: string; body: string }[]>> = {
  milocinema: [
      { heading: 'Data flow and regional availability', body: 'The catalog and title pages read movie details from TMDB. For Where to Watch and Upcoming, the hosting platform supplies the visitor’s country. Local development can set a regional fallback for testing.' },
      { heading: 'Testing without external credentials', body: 'The public repository documents Playwright coverage with test-only TMDB responses. This lets the team exercise the catalog and its unavailable state with repeatable data.' },
  ],
  aurakicks: [
      { heading: 'Local and hosted checkout', body: 'The local demo persists orders and stock in SQLite on one Node host. The hosted configuration uses Supabase for shared inventory and accounts. Its mock checkout updates stock and creates the order atomically.' },
      { heading: 'Payment and receipt boundaries', body: 'Guest receipt access follows the browser’s session cookie. The optional Stripe integration uses test mode and records payment after the signed completion event.' },
      { heading: 'Validation', body: 'The repository documents database integration tests and Playwright storefront checks. The portfolio screenshots show the running storefront at desktop and mobile sizes.' },
  ],
};
