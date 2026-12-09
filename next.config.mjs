/** @type {import('next').NextConfig} */
const config = {
  devIndicators: false,
  async redirects() {
    return [
      { source: '/home', destination: '/', permanent: true },
      { source: '/projects', destination: '/work', permanent: true },
      { source: '/work/multimedia-streaming', destination: '/work/milocinema', permanent: true },
      { source: '/work/sneaker-commerce', destination: '/work/aurakicks', permanent: true },
      { source: '/about', destination: '/#about', permanent: true },
      { source: '/skills', destination: '/#stack', permanent: true },
      { source: '/cv/Mike_Tanaquin_Resume_2026.pdf', destination: '/resume/Mike_Tanaquin_Resume_2026.pdf', permanent: true },
    ];
  },
};
export default config;
