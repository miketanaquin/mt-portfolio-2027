export type Project = {
  slug: string;
  title: string;
  category: string;
  year: string;
  status: string;
  color: string;
  role: string;
  stack: string[];
  description: string;
  objective: string;
  implementation: string;
  features: string[];
  artwork?: { src: string; alt: string; label: string; mobile?: string };
  demo?: string;
  source?: string;
  workOnly?: boolean;
};

export const projects: Project[] = [
  {
    slug: 'milocinema', title: 'MiloCinema', category: 'Film & TV discovery', year: '2026',
    status: 'Public project', color: 'blue', role: 'Web application development',
    stack: ['Next.js', 'React', 'TypeScript', 'TMDB'],
    description: 'A movie and TV discovery site with trailers, cast information, and regional streaming availability.',
    objective: 'Help viewers decide what to watch and find out where a title is available in their country.',
    implementation: 'The server fetches catalog data from TMDB and keeps its API token private. JustWatch availability comes through TMDB, with regional results based on the visitor’s country. The catalog displays an unavailable state when the upstream service cannot respond.',
    features: ['Movie and TV discovery', 'Credits, reviews, and trailer links', 'Regional watch availability', 'Catalog error handling'],
    demo: 'https://milocinema.netlify.app/',
    source: 'https://github.com/miketanaquin/video-streaming-website',
    artwork: { src: '/images/projects/milocinema-desktop.webp', alt: 'Desktop MiloCinema homepage with a featured movie and catalog navigation', label: 'Desktop screenshot', mobile: '/images/projects/milocinema-mobile.webp' },
  },
  {
    slug: 'pixevora', title: 'Pixevora', category: 'Photography & editorial', year: '2026',
    status: 'Portfolio project', color: 'warm', role: 'Web application development',
    stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Unsplash'],
    description: 'An independent photography journal with curated collections, original stories, and live photo discovery powered by Unsplash.',
    objective: 'Give readers a place to explore photography through curated themes and essays, discover new work, and revisit the photos they save.',
    implementation: 'The editorial archive uses curated content bundled with the site. Next.js route handlers fetch live results from Unsplash with a server-side access key. The discover page stores search and filters in the URL so readers can share a view, and the saved gallery stores photo references in the browser.',
    features: ['Curated collections and original photography essays', 'Live search with orientation, color, and sorting filters', 'Photo details with photographer credits and links to Unsplash', 'Browser-local saved gallery and theme preferences'],
    demo: 'https://pixevora.netlify.app/',
    source: 'https://github.com/miketanaquin/pixevora',
    artwork: { src: '/images/projects/pixevora-desktop.webp', alt: 'Desktop Pixevora homepage with a mountain landscape and photography navigation', label: 'Desktop screenshot', mobile: '/images/projects/pixevora-mobile.webp' },
    workOnly: true,
  },
  {
    slug: 'pokenexora', title: 'PokéNexora', category: 'Interactive reference', year: '2026',
    status: 'Portfolio project', color: 'mint', role: 'Interface design and front-end development',
    stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'PokéAPI'],
    description: 'An unofficial Pokémon field archive for exploring species, comparing stats, and building teams.',
    objective: 'Make it easy to look up a Pokémon, trace its evolutions, and see how it fits into a team.',
    implementation: 'A local catalog snapshot supports collection-wide search and filters. A cached Next.js API route fetches detailed data from PokéAPI, and browser storage keeps favorites and teams available on the same device.',
    features: ['National Pokédex with search and filters', 'Species profiles with evolution trees and learnsets', 'Side-by-side comparison of up to three Pokémon', 'Team builder with defensive type coverage'],
    demo: 'https://pokenexora.netlify.app/',
    source: 'https://github.com/miketanaquin/pokenexora',
    artwork: { src: '/images/projects/pokenexora-desktop.webp', alt: 'Desktop PokéNexora homepage and navigation to its Pokémon tools', label: 'Desktop screenshot', mobile: '/images/projects/pokenexora-mobile.webp' },
  },
  {
    slug: 'aurakicks', title: 'AuraKicks', category: 'Commerce', year: '2026',
    status: 'Public project', color: 'warm', role: 'Storefront design and web application development',
    stack: ['Next.js', 'React', 'TypeScript', 'SQLite', 'Supabase'],
    description: 'A sneaker storefront with original campaign art, a persistent shopping bag, and simulated checkout.',
    objective: 'Create a complete portfolio storefront that makes browsing, choosing a size, and placing a sample order easy to try.',
    implementation: 'The local demo uses SQLite to persist orders and stock. Supabase adds hosted accounts and shared inventory when configured. Checkout uses simulated orders by default, with an optional Stripe test-mode integration.',
    features: ['Catalog and size selection', 'Persistent shopping bag and wishlist', 'Simulated checkout and order receipts', 'Optional account and inventory integration'],
    demo: 'https://aura-kicks.netlify.app/',
    source: 'https://github.com/miketanaquin/sneaker-ecommerce-website',
    artwork: { src: '/images/projects/aurakicks-desktop.webp', alt: 'Desktop AuraKicks storefront with sneaker campaign and collection navigation', label: 'Desktop screenshot', mobile: '/images/projects/aurakicks-mobile.webp' },
  },
  {
    slug: 'announcement-system', title: 'Announcement System', category: 'Internal communications', year: '2023',
    status: 'Internal application', color: 'mint', role: 'System development and communication workflow design',
    stack: ['React', 'Laravel', 'Tailwind CSS', 'MySQL'],
    description: 'An internal tool for broadcasting updates to the Data Entry Department at CCK City Network.',
    objective: 'Give the department a central workflow for sending time-sensitive messages and notifications across communication channels.',
    implementation: 'React and Tailwind CSS supported the interface. Laravel and MySQL supported the application and its data. The workflow centers on publishing announcements and delivering updates to employees.',
    features: ['Announcement publishing', 'Department notifications', 'Updates across communication channels'],
  },
  {
    slug: 'cck-philippines', title: 'CCK Philippines Website', category: 'Corporate website', year: '2024',
    status: 'Company project', color: 'blue', role: 'Front-end implementation and feature development',
    stack: ['React', 'Next.js', 'Tailwind CSS', 'Laravel'],
    description: 'A company website designed to explain CCK Philippines’ services to prospective clients.',
    objective: 'Present the company’s capabilities clearly and give potential clients a way to learn about its services.',
    implementation: 'I worked with a teammate on design and development. The portfolio documents React, Next.js, Tailwind CSS, and Laravel as part of the implementation.',
    features: ['Company and service presentation', 'Client-facing content'],
  },
  {
    slug: 'aws-support', title: 'Data Entry AWS Support System', category: 'Internal operations', year: '2023',
    status: 'Internal application', color: 'mint', role: 'Maintenance and back-end support',
    stack: ['JavaScript', 'Bootstrap', 'Laravel', 'MySQL', 'AWS'],
    description: 'Maintenance and support for an existing task-monitoring platform used by the Data Entry Department.',
    objective: 'Keep day-to-day task monitoring reliable while supporting an existing application.',
    implementation: 'The platform uses Laravel and MySQL, with AWS and Google APIs supporting task tracking. My responsibilities focused on troubleshooting and maintaining the system.',
    features: ['Task monitoring', 'AWS and Google integrations', 'Operational support'],
  },
  {
    slug: 'inventory-system', title: 'Inventory System', category: 'Inventory management', year: '2022',
    status: 'Portfolio project', color: 'warm', role: 'Front-end development and selected back-end features',
    stack: ['Vue.js', 'Laravel', 'Tailwind CSS', 'MySQL'],
    description: 'A web application for tracking goods, sales, and stock levels.',
    objective: 'Give operators a clearer picture of what is in stock and when to reorder.',
    implementation: 'Vue and Tailwind CSS supported the interface, with Laravel and MySQL behind inventory features. I worked on interface elements and several back-end functions.',
    features: ['Inventory and stock tracking', 'Reordering', 'Sales monitoring'],
  },
  {
    slug: 'exam-applications', title: 'Eiken & Kanken Exam Applications', category: 'Education', year: '2022',
    status: 'School project', color: 'blue', role: 'Front-end contribution and back-end feature development',
    stack: ['JavaScript', 'Bootstrap', 'Google Apps Script', 'Spreadsheets'],
    description: 'An exam application website for Manila Japanese School.',
    objective: 'Simplify how the school manages and processes Eiken and Kanken exam applications.',
    implementation: 'I built interface components and application functions using JavaScript, Bootstrap, and Google Apps Script, with spreadsheets supporting the data workflow.',
    features: ['Exam application workflow', 'Spreadsheet-backed processing'],
  },
];

export const generalProjects = projects.filter((project) => !project.workOnly);
export const featuredProjects = ['milocinema', 'pokenexora', 'aurakicks'].flatMap((slug) => generalProjects.filter((project) => project.slug === slug));
