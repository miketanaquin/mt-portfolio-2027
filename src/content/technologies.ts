type Technology = readonly [name: string, description: string, icon: string];

export const technologyGroups = [
  { label: 'Front end', items: [
    ['React', 'Reusable interfaces and component composition for MiloCinema and the announcement system.', 'react'],
    ['Next.js', 'Application routing and rendering for MiloCinema, AuraKicks, and the CCK Philippines site.', 'next'],
    ['Vue.js', 'Interface development for the inventory system.', 'vue'],
    ['TypeScript', 'Typed content, component APIs, and interactive controls in this portfolio.', 'typescript'],
    ['JavaScript', 'Interaction and form behavior for exam applications.', 'javascript'],
    ['jQuery', 'DOM interaction in legacy front-end work.', 'jquery'],
  ] },
  { label: 'Styling', items: [
    ['Tailwind CSS', 'Consistent layouts and styling across the CCK, announcement, and inventory interfaces.', 'tailwind'],
    ['Bootstrap', 'Responsive layouts for exam applications.', 'bootstrap'],
    ['Sass', 'Stylesheet preprocessing and organization.', 'sass'],
  ] },
  { label: 'Back end & data', items: [
    ['Laravel', 'Application features and maintenance across CCK systems and the inventory project.', 'laravel'],
    ['PHP', 'Development and maintenance on Laravel applications.', 'php'],
    ['MySQL', 'Relational storage for inventory and communication workflows.', 'mysql'],
    ['Google Apps Script', 'Functions behind the Manila Japanese School exam application.', 'google-apps-script'],
    ['Inertia.js', 'A bridge between server-rendered Laravel routes and JavaScript views in the existing toolkit.', 'inertia'],
    ['JSON', 'Structured data exchange between interfaces and services.', 'json'],
  ] },
  { label: 'Tools', items: [
    ['Figma', 'Preparing and interpreting visual designs before front-end implementation.', 'figma'],
    ['Vite', 'Development and bundling for modern front-end projects.', 'vite'],
    ['GitHub', 'Hosting and reviewing source changes.', 'github'],
    ['VS Code', 'Editing, debugging, and working with project tooling.', 'vscode'],
    ['Linux', 'Working in command-line development environments.', 'linux'],
    ['PuTTY', 'Connecting to remote development environments.', 'putty'],
    ['Adobe Photoshop', 'Preparing and refining image assets.', 'photoshop'],
  ] },
] as const satisfies readonly { label: string; items: readonly Technology[] }[];
