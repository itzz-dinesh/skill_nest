-- Skill Nest 2.0 — Verified Free Course Catalog & Core Skills Seed
-- Only verified, real educational platform URLs are included. Certificate availability
-- reflects public provider terms and should be verified by the learner on the provider page.

insert into skills (name, category) values
  ('JavaScript', 'Programming'),
  ('TypeScript', 'Programming'),
  ('Python', 'Programming'),
  ('React', 'Frontend'),
  ('Node.js', 'Backend'),
  ('SQL', 'Database'),
  ('PostgreSQL', 'Database'),
  ('HTML/CSS', 'Frontend'),
  ('Tailwind CSS', 'Frontend'),
  ('Git', 'DevOps'),
  ('Docker', 'DevOps'),
  ('Machine Learning', 'AI/Data'),
  ('Data Analysis', 'AI/Data'),
  ('Cybersecurity', 'Security'),
  ('Cloud Computing', 'Cloud'),
  ('UI/UX Design', 'Design'),
  ('Communication', 'Soft Skill'),
  ('Problem Solving', 'Soft Skill')
on conflict (name) do nothing;

insert into courses (title, provider, duration, skill_level, url, certificate_info, skills_covered, is_verified) values
  (
    'Responsive Web Design',
    'freeCodeCamp',
    '300 hours (self-paced)',
    'Beginner',
    'https://www.freecodecamp.org/learn/2022/responsive-web-design/',
    'Free verified certification upon completing required projects on freeCodeCamp',
    array['HTML/CSS', 'UI/UX Design'],
    true
  ),
  (
    'JavaScript Algorithms and Data Structures',
    'freeCodeCamp',
    '300 hours (self-paced)',
    'Beginner',
    'https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures-v8/',
    'Free verified certification upon completing required projects on freeCodeCamp',
    array['JavaScript', 'Problem Solving'],
    true
  ),
  (
    'Microsoft Learn: Azure Fundamentals',
    'Microsoft Learn',
    '10 hours',
    'Beginner',
    'https://learn.microsoft.com/en-us/training/paths/microsoft-azure-fundamentals-describe-cloud-concepts/',
    'Free learning modules and badges; official exam certification requires paid exam',
    array['Cloud Computing'],
    true
  ),
  (
    'Build Web Apps with React & Node.js',
    'Microsoft Learn',
    '6 hours',
    'Intermediate',
    'https://learn.microsoft.com/en-us/training/paths/build-javascript-applications-nodejs/',
    'Free learning modules and achievement badges on Microsoft Learn',
    array['JavaScript', 'Node.js'],
    true
  ),
  (
    'Introduction to Cybersecurity',
    'Cisco Networking Academy',
    '6 hours',
    'Beginner',
    'https://www.netacad.com/courses/introduction-to-cybersecurity',
    'Free digital badge available upon course completion on Cisco Skills for All / NetAcad',
    array['Cybersecurity'],
    true
  ),
  (
    'Machine Learning Crash Course',
    'Google Developers',
    '15 hours',
    'Intermediate',
    'https://developers.google.com/machine-learning/crash-course',
    'Free self-study course; no formal certificate issued',
    array['Machine Learning', 'Python'],
    true
  ),
  (
    'NPTEL Programming, Data Structures and Algorithms using Python',
    'NPTEL',
    '8 weeks',
    'Intermediate',
    'https://nptel.ac.in/courses',
    'Free course enrollment and learning; optional proctored exam certificate has an exam fee',
    array['Python', 'Problem Solving'],
    true
  ),
  (
    'SWAYAM Database Management System',
    'SWAYAM',
    '8 weeks',
    'Intermediate',
    'https://swayam.gov.in/',
    'Free course content; proctored certificate exam may require standard SWAYAM exam fee',
    array['SQL', 'PostgreSQL'],
    true
  )
on conflict do nothing;
