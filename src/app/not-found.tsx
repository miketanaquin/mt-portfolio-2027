import Link from 'next/link';

export default function NotFound() {
  return <section className="shell route-head"><p className="eyebrow">404</p><h1>Page unavailable<span>.</span></h1><p>The page may have moved. The portfolio and playground are still available.</p><Link href="/" className="button primary">Back to home</Link></section>;
}
