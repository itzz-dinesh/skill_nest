import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { env } from '../config/env.js';

export function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, original] = storedHash.split(':');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(original, 'hex'), Buffer.from(derived, 'hex'));
}

export function signToken(payload) {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(
    JSON.stringify({ ...payload, exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7 })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', env.jwtSecret).update(`${header}.${body}`).digest('base64url');
  return `${header}.${body}.${sig}`;
}

export function verifyToken(token) {
  if (!token || token.split('.').length !== 3) return null;
  const [header, body, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', env.jwtSecret).update(`${header}.${body}`).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
  if (parsed.exp && parsed.exp < Math.floor(Date.now() / 1000)) return null;
  return parsed;
}

const VERIFIED_COURSES = [
  {
    id: 'course-fcc-rwd',
    title: 'Responsive Web Design',
    provider: 'freeCodeCamp',
    duration: '300 hours (self-paced)',
    skill_level: 'Beginner',
    url: 'https://www.freecodecamp.org/learn/2022/responsive-web-design/',
    certificate_info: 'Free verified certification upon completing required projects on freeCodeCamp',
    skills_covered: ['html/css', 'ui/ux design', 'responsive design'],
    is_verified: true,
  },
  {
    id: 'course-fcc-js',
    title: 'JavaScript Algorithms and Data Structures',
    provider: 'freeCodeCamp',
    duration: '300 hours (self-paced)',
    skill_level: 'Beginner',
    url: 'https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures-v8/',
    certificate_info: 'Free verified certification upon completing required projects on freeCodeCamp',
    skills_covered: ['javascript', 'problem solving', 'algorithms'],
    is_verified: true,
  },
  {
    id: 'course-ms-azure',
    title: 'Microsoft Azure Fundamentals',
    provider: 'Microsoft Learn',
    duration: '10 hours',
    skill_level: 'Beginner',
    url: 'https://learn.microsoft.com/en-us/training/paths/microsoft-azure-fundamentals-describe-cloud-concepts/',
    certificate_info: 'Free learning modules & badges; official certification exam is separate/paid',
    skills_covered: ['cloud computing', 'azure'],
    is_verified: true,
  },
  {
    id: 'course-ms-node',
    title: 'Build JavaScript Applications with Node.js',
    provider: 'Microsoft Learn',
    duration: '6 hours',
    skill_level: 'Intermediate',
    url: 'https://learn.microsoft.com/en-us/training/paths/build-javascript-applications-nodejs/',
    certificate_info: 'Free learning modules and achievement badges on Microsoft Learn',
    skills_covered: ['javascript', 'node.js', 'rest api'],
    is_verified: true,
  },
  {
    id: 'course-cisco-cyber',
    title: 'Introduction to Cybersecurity',
    provider: 'Cisco Networking Academy',
    duration: '6 hours',
    skill_level: 'Beginner',
    url: 'https://www.netacad.com/courses/introduction-to-cybersecurity',
    certificate_info: 'Free digital badge upon completion on Cisco Networking Academy',
    skills_covered: ['cybersecurity', 'network security'],
    is_verified: true,
  },
  {
    id: 'course-google-ml',
    title: 'Machine Learning Crash Course',
    provider: 'Google Developers',
    duration: '15 hours',
    skill_level: 'Intermediate',
    url: 'https://developers.google.com/machine-learning/crash-course',
    certificate_info: 'Free self-study course; no formal certificate issued',
    skills_covered: ['machine learning', 'python', 'data analysis'],
    is_verified: true,
  },
  {
    id: 'course-nptel-py',
    title: 'Programming, Data Structures and Algorithms using Python',
    provider: 'NPTEL',
    duration: '8 weeks',
    skill_level: 'Intermediate',
    url: 'https://nptel.ac.in/courses',
    certificate_info: 'Free learning access; proctored exam certificate has an optional exam fee',
    skills_covered: ['python', 'algorithms', 'problem solving'],
    is_verified: true,
  },
  {
    id: 'course-swayam-dbms',
    title: 'Database Management System',
    provider: 'SWAYAM',
    duration: '8 weeks',
    skill_level: 'Intermediate',
    url: 'https://swayam.gov.in/',
    certificate_info: 'Free learning access; optional proctored certificate exam has a standard fee',
    skills_covered: ['sql', 'postgresql', 'database design'],
    is_verified: true,
  },
];

function createDefaultStore() {
  const now = new Date().toISOString();
  const demoStudentId = '11111111-1111-4111-8111-111111111111';
  const demoRecruiterId = '22222222-2222-4222-8222-222222222222';
  const demoAdminId = '33333333-3333-4333-8333-333333333333';

  return {
    users: [
      {
        id: demoStudentId,
        email: 'arjun@demo.skillnest.local',
        passwordHash: hashPassword('DemoPass123!'),
        emailVerified: true,
        isDemo: true,
        createdAt: now,
      },
      {
        id: demoRecruiterId,
        email: 'priya@demo.skillnest.local',
        passwordHash: hashPassword('DemoPass123!'),
        emailVerified: true,
        isDemo: true,
        createdAt: now,
      },
      {
        id: demoAdminId,
        email: 'admin@demo.skillnest.local',
        passwordHash: hashPassword('AdminPass123!'),
        emailVerified: true,
        isDemo: true,
        createdAt: now,
      },
    ],
    profiles: [
      {
        id: demoStudentId,
        email: 'arjun@demo.skillnest.local',
        name: 'Arjun Karthik',
        first_name: 'Arjun',
        last_name: 'Karthik',
        hub: 'skill',
        role: 'student',
        headline: 'Final-Year B.Tech CS Student | Full-Stack & AI Enthusiast',
        about: 'Building accessible web applications and exploring applied machine learning.',
        city: 'Chennai',
        state: 'Tamil Nadu',
        country: 'India',
        education: 'B.Tech Computer Science, Anna University (2027)',
        company: '',
        skills: ['javascript', 'react', 'python', 'sql', 'git'],
        soft_skills: ['communication', 'problem solving', 'teamwork'],
        avatar_url: '',
        cover_url: '',
        is_minor: false,
        birth_year: 2004,
        is_suspended: false,
        profile_visibility: 'public',
        contact_visibility: 'private',
        is_demo: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: demoRecruiterId,
        email: 'priya@demo.skillnest.local',
        name: 'Priya Sundaram',
        first_name: 'Priya',
        last_name: 'Sundaram',
        hub: 'business',
        role: 'recruiter',
        headline: 'Talent Lead at GreenLeaf Tech Labs',
        about: 'Connecting emerging developers and designers with high-impact product teams.',
        city: 'Bengaluru',
        state: 'Karnataka',
        country: 'India',
        education: 'MBA HR & Technology Management',
        company: 'GreenLeaf Tech Labs',
        skills: ['talent acquisition', 'react', 'node.js', 'product design'],
        soft_skills: ['leadership', 'mentoring'],
        avatar_url: '',
        cover_url: '',
        is_minor: false,
        birth_year: 1994,
        is_suspended: false,
        profile_visibility: 'public',
        contact_visibility: 'connections',
        is_demo: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: demoAdminId,
        email: 'admin@demo.skillnest.local',
        name: 'Skill Nest Moderator',
        first_name: 'Skill Nest',
        last_name: 'Moderator',
        hub: 'business',
        role: 'admin',
        headline: 'Platform Trust & Safety Administrator',
        about: 'Ensuring safe, verified opportunities and supportive career growth.',
        city: 'Chennai',
        state: 'Tamil Nadu',
        country: 'India',
        education: 'Platform Operations',
        company: 'Skill Nest',
        skills: ['trust & safety', 'moderation', 'analytics'],
        soft_skills: ['governance'],
        avatar_url: '',
        cover_url: '',
        is_minor: false,
        birth_year: 1990,
        is_suspended: false,
        profile_visibility: 'public',
        contact_visibility: 'private',
        is_demo: true,
        created_at: now,
        updated_at: now,
      },
    ],
    student_profiles: [
      {
        user_id: demoStudentId,
        college: 'College of Engineering, Guindy',
        department: 'Computer Science & Engineering',
        degree: 'B.Tech',
        year_of_study: '4th Year',
        graduation_year: '2027',
        status: 'student',
        preferred_field: 'Full-Stack Web Development',
        work_experience: [],
        internships: [
          { role: 'Frontend Intern', org: 'Campus Innovation Cell', duration: 'May 2026 - Jul 2026', summary: 'Built student event portal with React.' },
        ],
        achievements: ['Smart India Hackathon Regional Finalist'],
        languages_known: ['English', 'Tamil'],
        contact_phone: '+91-90000-00001',
        github_url: 'https://github.com/example-arjun',
        portfolio_url: 'https://example.com/arjun',
        resume_url: '',
        career_interests: ['Software Developer', 'AI Engineer', 'Web Developer'],
        employment_preferences: ['Internship', 'Full-time', 'Remote'],
        updated_at: now,
      },
    ],
    business_profiles: [
      {
        user_id: demoRecruiterId,
        designation: 'Talent Acquisition Lead',
        working_field: 'Software & Sustainable Tech',
        company_name: 'GreenLeaf Tech Labs',
        industry_category: 'SaaS / CleanTech',
        company_logo_url: '',
        company_cover_url: '',
        company_description: 'A mid-sized product studio building energy and learning software.',
        company_size: '51-200 employees',
        company_website: 'https://example.com/greenleaf',
        business_email: 'careers@demo.skillnest.local',
        contact_phone: '+91-90000-00002',
        hiring_requirements: 'Seeking React/Node developers and data interns with strong project portfolios.',
        required_skills: ['react', 'node.js', 'sql', 'python'],
        company_location: 'Bengaluru, India',
        professional_experience: '8 years in technical recruiting',
        verification_status: 'verified',
        updated_at: now,
      },
    ],
    courses: VERIFIED_COURSES,
    saved_courses: [],
    course_progress: [
      { id: 'cp-1', user_id: demoStudentId, course_id: 'course-fcc-rwd', status: 'completed', progress_pct: 100, completed_at: now },
    ],
    certifications: [
      { id: 'cert-1', user_id: demoStudentId, title: 'Responsive Web Design', issuer: 'freeCodeCamp', issue_date: '2026-08', credential_url: 'https://www.freecodecamp.org/learn/2022/responsive-web-design/' },
    ],
    projects: [
      {
        id: 'proj-1',
        owner: demoStudentId,
        title: 'Campus Study Buddy Matcher',
        description: 'Peer study group web app built with React, Express, and PostgreSQL featuring schedule matching.',
        technologies: ['react', 'node.js', 'postgresql', 'tailwind css'],
        image_url: '',
        github_url: 'https://github.com/example-arjun/study-buddy',
        live_url: '',
        skills_demonstrated: ['react', 'sql', 'ui/ux design'],
        completion_date: '2026-09',
        created_at: now,
      },
    ],
    learning_tasks: [
      { id: 'lt-1', owner: demoStudentId, title: 'Build REST API authentication module with Express', stage: 'Intermediate', done: true, created_at: now },
      { id: 'lt-2', owner: demoStudentId, title: 'Practice 10 SQL join & indexing exercises', stage: 'Intermediate', done: false, created_at: now },
    ],
    career_assessments: [],
    career_recommendations: [],
    learning_roadmaps: [],
    roadmap_tasks: [],
    resumes: [],
    mock_interviews: [],
    jobs: [
      {
        id: 'job-1',
        owner: demoRecruiterId,
        company_name: 'GreenLeaf Tech Labs',
        title: 'Junior Full-Stack Developer (React & Node.js)',
        description: 'Join our product engineering team to build accessible dashboards, REST APIs, and Postgres-backed workflows.',
        skills: ['javascript', 'react', 'node.js', 'sql'],
        preferred_skills: ['git', 'tailwind css'],
        qualification: 'B.Tech / B.E. / B.Sc CS or equivalent portfolio',
        experience_required: '0-2 years',
        location: 'Bengaluru / Remote',
        employment_type: 'Full-time',
        work_mode: 'Hybrid',
        salary_range: '₹5.5 LPA - ₹8 LPA',
        deadline: '2027-02-28',
        vacancies: 3,
        age_appropriate_for_minors: false,
        status: 'open',
        is_demo: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: 'job-2',
        owner: demoRecruiterId,
        company_name: 'GreenLeaf Tech Labs',
        title: 'AI & Data Analytics Intern',
        description: 'Work with mentors on data cleaning, exploratory Python notebooks, and transparent skill analytics.',
        skills: ['python', 'sql', 'data analysis'],
        preferred_skills: ['machine learning', 'git'],
        qualification: 'Undergraduate student in CS, IT, or Data Science',
        experience_required: 'Student / Fresher',
        location: 'Remote',
        employment_type: 'Internship',
        work_mode: 'Remote',
        salary_range: '₹15,000 / month',
        deadline: '2027-01-31',
        vacancies: 2,
        age_appropriate_for_minors: true,
        status: 'open',
        is_demo: true,
        created_at: now,
        updated_at: now,
      },
    ],
    applications: [],
    saved_jobs: [],
    shortlisted_candidates: [],
    interviews: [],
    posts: [
      {
        id: 'post-1',
        owner: demoStudentId,
        category: 'project',
        body: 'Demo post: Just completed my Campus Study Buddy Matcher using React and PostgreSQL! Looking forward to feedback from fellow developers. #webdev #react #portfolio',
        image_url: '',
        hashtags: ['webdev', 'react', 'portfolio'],
        likes: [demoRecruiterId],
        saves: [],
        comments: [
          { id: 'c-1', user_id: demoRecruiterId, body: 'Great clean project scope! Keep documenting your architecture decisions.', created_at: now },
        ],
        is_flagged: false,
        is_demo: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: 'post-2',
        owner: demoRecruiterId,
        category: 'job',
        body: 'Demo update: GreenLeaf Tech Labs is hiring a Junior Full-Stack Developer and an AI & Data Analytics Intern. Apply through the Job tab with your project portfolio! #hiring #internship #fullstack',
        image_url: '',
        hashtags: ['hiring', 'internship', 'fullstack'],
        likes: [demoStudentId],
        saves: [],
        comments: [],
        is_flagged: false,
        is_demo: true,
        created_at: now,
        updated_at: now,
      },
    ],
    connections: [
      {
        id: 'conn-1',
        requester_id: demoStudentId,
        addressee_id: demoRecruiterId,
        status: 'accepted',
        is_following: true,
        created_at: now,
        updated_at: now,
      },
    ],
    conversations: [
      {
        id: 'conv-1',
        member_ids: [demoStudentId, demoRecruiterId],
        created_at: now,
        updated_at: now,
      },
    ],
    messages: [
      {
        id: 'msg-1',
        conversation_id: 'conv-1',
        sender_id: demoRecruiterId,
        body: 'Hi Arjun, welcome to Skill Nest! Feel free to share your portfolio when applying to our internship.',
        attachment_url: '',
        attachment_name: '',
        is_read: false,
        created_at: now,
      },
    ],
    notifications: [
      {
        id: 'notif-1',
        user_id: demoStudentId,
        type: 'welcome',
        title: 'Welcome to Skill Nest 2.0',
        body: 'Complete your AI Career Assessment to unlock a personalized learning roadmap.',
        link: 'assessment',
        is_read: false,
        created_at: now,
      },
    ],
    ai_chat_history: [],
    reports: [],
    user_settings: [
      {
        user_id: demoStudentId,
        language: 'en',
        theme: 'light',
        email_notifications: true,
        push_notifications: true,
        profile_visibility: 'public',
        contact_visibility: 'private',
        messaging_permission: 'connections',
        blocked_user_ids: [],
        updated_at: now,
      },
      {
        user_id: demoRecruiterId,
        language: 'en',
        theme: 'light',
        email_notifications: true,
        push_notifications: true,
        profile_visibility: 'public',
        contact_visibility: 'connections',
        messaging_permission: 'everyone',
        blocked_user_ids: [],
        updated_at: now,
      },
      {
        user_id: demoAdminId,
        language: 'en',
        theme: 'light',
        email_notifications: true,
        push_notifications: true,
        profile_visibility: 'public',
        contact_visibility: 'private',
        messaging_permission: 'connections',
        blocked_user_ids: [],
        updated_at: now,
      },
    ],
    reset_tokens: [],
  };
}

class LocalJsonStore {
  constructor(filePath) {
    this.filePath = filePath;
    this.data = null;
  }

  ensureLoaded() {
    if (this.data) return this.data;
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    if (fs.existsSync(this.filePath)) {
      try {
        this.data = JSON.parse(fs.readFileSync(this.filePath, 'utf8'));
        return this.data;
      } catch {
        this.data = createDefaultStore();
        this.save();
        return this.data;
      }
    }
    this.data = createDefaultStore();
    this.save();
    return this.data;
  }

  save() {
    if (!this.data) return;
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(this.filePath, JSON.stringify(this.data, null, 2), 'utf8');
  }

  read() {
    return this.ensureLoaded();
  }

  mutate(fn) {
    const db = this.ensureLoaded();
    const result = fn(db);
    this.save();
    return result;
  }

  resetForTest() {
    this.data = createDefaultStore();
    this.save();
    return this.data;
  }
}

export const localStore = new LocalJsonStore(env.storePath);

export function createNotification(db, { userId, type, title, body, link = '' }) {
  const item = {
    id: crypto.randomUUID(),
    user_id: userId,
    type,
    title,
    body,
    link,
    is_read: false,
    created_at: new Date().toISOString(),
  };
  db.notifications.unshift(item);
  return item;
}
