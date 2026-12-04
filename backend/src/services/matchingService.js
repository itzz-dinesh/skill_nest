export function normalizeSkills(skills) {
  if (!Array.isArray(skills)) {
    if (typeof skills === 'string') {
      return [...new Set(skills.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean))];
    }
    return [];
  }
  return [...new Set(skills.map((s) => String(s).trim().toLowerCase()).filter(Boolean))];
}

/**
 * Deterministic skill-based matching between a candidate's skills and required/preferred job or career skills.
 * Strictly excludes sensitive personal traits (gender, religion, caste, disability) per platform fairness rules.
 */
export function computeSkillMatch(userSkillsInput = [], requiredSkillsInput = [], preferredSkillsInput = []) {
  const userSkills = normalizeSkills(userSkillsInput);
  const required = normalizeSkills(requiredSkillsInput);
  const preferred = normalizeSkills(preferredSkillsInput);

  if (required.length === 0) {
    return {
      matchPercentage: null,
      matchedSkills: [],
      missingSkills: [],
      preferredMatched: preferred.filter((p) => userSkills.includes(p)),
      explanation: 'No required skills specified on this role.',
    };
  }

  const matchedSkills = required.filter((req) =>
    userSkills.some((u) => u === req || u.includes(req) || req.includes(u))
  );
  const missingSkills = required.filter((req) => !matchedSkills.includes(req));
  const preferredMatched = preferred.filter((pref) =>
    userSkills.some((u) => u === pref || u.includes(pref) || pref.includes(u))
  );

  const basePct = (matchedSkills.length / required.length) * 100;
  const bonus = preferred.length > 0 ? (preferredMatched.length / preferred.length) * 10 : 0;
  const matchPercentage = Math.min(100, Math.round(basePct * 0.9 + bonus + (matchedSkills.length === required.length ? 10 : 0)));

  const explanation =
    missingSkills.length === 0
      ? `Matches all ${required.length} required skills (${matchedSkills.join(', ')}).`
      : `Matches ${matchedSkills.length} of ${required.length} required skills. Focus next on: ${missingSkills.join(', ')}.`;

  return {
    matchPercentage,
    matchedSkills,
    missingSkills,
    preferredMatched,
    explanation,
  };
}

export function computeProfileCompletion(profile, studentProfile, businessProfile) {
  if (!profile) return { percentage: 0, missing: ['Complete profile'] };
  const missing = [];
  let checks = [];

  if (profile.hub === 'business') {
    checks = [
      ['Full name', Boolean(profile.name)],
      ['Headline', Boolean(profile.headline)],
      ['City', Boolean(profile.city)],
      ['Company name', Boolean(businessProfile?.company_name || profile.company)],
      ['Designation', Boolean(businessProfile?.designation)],
      ['Industry category', Boolean(businessProfile?.industry_category)],
      ['Company description', Boolean(businessProfile?.company_description)],
      ['Hiring skills', normalizeSkills(businessProfile?.required_skills || profile.skills).length > 0],
    ];
  } else {
    checks = [
      ['Full name', Boolean(profile.name)],
      ['Headline', Boolean(profile.headline)],
      ['City', Boolean(profile.city)],
      ['About summary', Boolean(profile.about)],
      ['Education / College', Boolean(profile.education || studentProfile?.college)],
      ['Technical skills', normalizeSkills(profile.skills).length > 0],
      ['Career field preference', Boolean(studentProfile?.preferred_field)],
      ['Languages known', (studentProfile?.languages_known || []).length > 0],
    ];
  }

  let done = 0;
  for (const [label, ok] of checks) {
    if (ok) done += 1;
    else missing.push(label);
  }
  return {
    percentage: Math.round((done / checks.length) * 100),
    missing,
  };
}

export const CAREER_ROLE_CATALOG = [
  {
    title: 'Full-Stack Web Developer',
    description: 'Builds responsive client interfaces, backend REST APIs, and relational database schemas.',
    requiredSkills: ['javascript', 'react', 'node.js', 'sql', 'html/css', 'git'],
    duration: '12-16 weeks',
    projects: ['RESTful Portfolio Tracker', 'Real-Time Team Task Board'],
  },
  {
    title: 'AI Engineer',
    description: 'Integrates LLM APIs, builds data pipelines, and evaluates applied machine learning workflows.',
    requiredSkills: ['python', 'machine learning', 'sql', 'rest api', 'git'],
    duration: '16-24 weeks',
    projects: ['Structured Document Q&A Assistant', 'Resume & Skill Matching Evaluator'],
  },
  {
    title: 'Data Scientist',
    description: 'Analyzes structured datasets, builds predictive models, and communicates actionable metrics.',
    requiredSkills: ['python', 'sql', 'data analysis', 'machine learning', 'communication'],
    duration: '16-20 weeks',
    projects: ['Regional Job Demand Notebook', 'Customer Churn Cohort Dashboard'],
  },
  {
    title: 'Software Developer',
    description: 'Designs reliable backend services, tests core algorithms, and maintains scalable systems.',
    requiredSkills: ['python', 'javascript', 'algorithms', 'sql', 'git', 'problem solving'],
    duration: '12-20 weeks',
    projects: ['CLI Task Scheduler with Unit Tests', 'Modular Inventory API'],
  },
  {
    title: 'Cybersecurity Analyst',
    description: 'Audits web application security, monitors access controls, and mitigates common vulnerabilities.',
    requiredSkills: ['cybersecurity', 'network security', 'linux', 'python', 'problem solving'],
    duration: '14-20 weeks',
    projects: ['OWASP Auth Checklist Auditor', 'Log Anomaly Reporter'],
  },
];
