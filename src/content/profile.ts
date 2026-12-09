export const profile = {
  name: 'Mike Louie O. Tañaquin',
  shortName: 'Mike Tañaquin',
  location: 'Taytay, Rizal, Philippines',
  timezone: 'Asia/Manila',
  email: 'tanaquinmike@gmail.com',
  phone: '+639061395059',
  github: 'https://github.com/miketanaquin',
  githubUsername: 'miketanaquin',
  linkedin: 'https://www.linkedin.com/in/mike-louie-tanaquin-003227217/',
  resume: '/resume/Mike_Tanaquin_Resume_2026.pdf',
  availability: null as string | null,
  description: 'Portfolio of Mike Tañaquin, a front-end engineer in the Philippines building responsive web interfaces with React and Next.js.',
  education: {
    school: 'University of the East, Manila',
    degree: 'BS in Electronics and Communications Engineering',
    dates: 'Jun 2015 – Dec 2020',
  },
};

export const experience = [
  {
    company: 'StunnerYPP Corp.',
    role: 'Frontend Developer',
    dates: 'Nov 2024 – Present',
    summary: 'Build reusable interfaces and translate design mockups into responsive web applications.',
    details: ['Collaborate with design teams on component implementation.', 'Test across browsers and refine front-end performance and consistency.'],
    stack: ['Next.js', 'React', 'JavaScript'],
    projects: [],
  },
  {
    company: 'CCK City Network, Inc.',
    role: 'Software Engineer',
    dates: 'Aug 2023 – Nov 2024',
    summary: 'Developed and maintained Laravel systems, from implementing features to testing and debugging releases.',
    details: ['Built an announcement workflow for the Data Entry Department.', 'Maintained an existing task-tracking system that integrated AWS and Google APIs.'],
    stack: ['Laravel', 'PHP', 'React', 'MySQL'],
    projects: ['announcement-system', 'aws-support'],
  },
];
