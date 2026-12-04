# MASTER DEVELOPMENT PROMPT – SKILL NEST AI

## 1. Project Overview

Develop a complete, professional, responsive, full-stack website named **Skill Nest** based on the problem statement **"AI-Based Career Development."**

**Tagline:** Learn Skills. Build Careers. Connect with Opportunities.

Skill Nest is an AI-powered career development and professional networking platform that bridges the gap between students, job seekers, skilled professionals, startups, businesses and recruiters.

Unlike traditional job portals, Skill Nest should help users identify suitable careers, develop their skills, build professional profiles and connect with relevant employment opportunities.

The website must consist of two integrated phases:

- Phase 1: Skill Hub
- Phase 2: Business Hub

Both phases must be connected through an AI-powered skill and talent matching system.

## 2. Technology Stack

Develop both the frontend and backend with a fully functional database.

- Frontend: React.js, Vite, HTML5, CSS3 and JavaScript.
- Styling: Tailwind CSS.
- Icons: Lucide React.
- Animations: Framer Motion.
- Backend: Node.js and Express.js.
- Database: Supabase PostgreSQL.
- Authentication: Supabase Auth.
- AI Integration: Google Gemini API.
- File Storage: Supabase Storage.
- Real-time Messaging: Supabase Realtime.
- Frontend Hosting: Vercel.
- Backend Hosting: Render or another compatible Node.js hosting platform.

Use reusable components, modular architecture, REST APIs and a clean folder structure.

## 3. UI/UX Design Requirements

Create a professional social networking interface inspired by LinkedIn, without directly copying its branding, logo or proprietary design.

The website must look like a real-world professional networking platform rather than a basic college project.

### Colour Palette

Use warm, minimalist and professional colours.

- Main background: Warm ivory (#F8F7F4).
- Card background: White (#FFFFFF).
- Primary colour: Deep forest green (#315C4C).
- Secondary colour: Sage green (#A8B9A5).
- Accent colour: Warm beige (#E8DCCB).
- Primary text: Charcoal (#26332D).
- Secondary text: Muted grey (#737B75).
- Borders: Soft grey (#E4E5E0).

Maintain accessible colour contrast.

### Design Rules

- Use Inter or a similar professional font.
- Maintain consistent typography throughout the website.
- Avoid oversized headings and buttons.
- Use compact, professional buttons.
- Maintain a consistent 12px corner radius for all cards, tabs, buttons, input fields and icon containers.
- Utilize all available screen space efficiently.
- Avoid unnecessary empty spaces.
- Use a responsive grid layout.
- Maintain consistent spacing and alignment.
- Use subtle shadows and thin borders.
- Avoid excessive gradients, bright colours and decorative elements.
- Provide light mode and optional dark mode.
- Ensure accessibility and keyboard navigation.

### Animations

Add simple, minimalist animations:

- Smooth icon-click animation.
- Subtle button scaling when clicked.
- Smooth tab switching.
- Gentle card hover effects.
- Fade-in animations for newly loaded content.
- Smooth modal opening and closing.
- Animated progress bars.
- Skeleton loading screens.
- Smooth notification transitions.

Keep animations between 150ms and 250ms where appropriate. Respect reduced-motion accessibility preferences.

## 4. Main Website Layout

### Top Navigation

Place the user's profile at the top-left corner.

Include:

- Profile picture.
- User name.
- Professional headline.
- Profile dropdown.
- Skill Nest logo and brand name.
- Global search bar.
- Skill Hub and Business Hub phase switcher.
- Notification icon.
- Settings icon.

The profile dropdown should contain:

- View Profile.
- Edit Profile.
- Account Settings.
- Privacy Settings.
- Switch Hub.
- Logout.

### Fixed Bottom Navigation

Create a fixed, professional bottom navigation bar containing exactly these five main buttons:

1. Home
2. Message
3. Post
4. Job
5. Connections

Use clear icons with small text labels.

Highlight the currently selected tab using the primary theme colour.

Add subtle click animations and notification counters where required.

The bottom navigation must remain accessible on desktop, tablet and mobile without covering page content.

### Desktop Layout

Use a LinkedIn-inspired three-column layout:

**Left section:**

- User profile summary.
- Profile completion percentage.
- Hub switcher.
- Quick access menu.
- Saved items.
- Skill progress or business statistics.

**Centre section:**

- Main content feed.
- Posts.
- Career recommendations.
- Job opportunities.
- Learning content.
- Business recruitment activities.

**Right section:**

- AI recommendations.
- Suggested connections.
- Trending skills.
- Relevant opportunities.
- Industry updates.
- Upcoming interviews.

On smaller screens, convert the layout into a clean single-column interface.

## 5. Authentication and Registration

Create a professional landing page with Skill Nest branding and a clear explanation of both hubs.

Provide:

- Login.
- Sign up.
- Google authentication.
- Email and password authentication.
- Email verification.
- Forgot password.
- Reset password.
- Secure logout.

During registration, allow users to select:

- Student.
- Job seeker.
- Skilled professional.
- Business owner.
- Recruiter.

Redirect users to the appropriate hub based on their selected role.

Allow authorized users to switch between hubs if they have completed the required profiles.

Implement role-based authentication and authorization.

## 6. Phase 1 – Skill Hub

The Skill Hub is designed for students, job seekers and professionals to develop skills, receive career guidance and discover employment opportunities.

### 6.1 Student and Professional Profile

Include the following profile fields:

- Profile picture.
- Cover image.
- First name.
- Last name.
- City.
- State.
- Country.
- College or university.
- Department.
- Degree.
- Year of study.
- Graduation year.
- Student or graduate status.
- Preferred career field.
- Professional headline.
- About section.
- Technical skills.
- Soft skills.
- Work experience.
- Internships.
- Projects.
- Certifications.
- Achievements.
- Languages known.
- Email address.
- Contact information.
- GitHub profile.
- Portfolio website.
- Resume upload.
- Career interests.
- Employment preferences.

Mark compulsory fields with a red asterisk.

If a required field is empty, display a clear validation message and highlight the incomplete field.

Show a profile completion percentage and recommend missing information.

Make personal contact details private by default and allow users to control their visibility.

### 6.2 AI Career Assessment

Create an interactive assessment that collects:

- Educational background.
- Existing skills.
- Personal interests.
- Preferred industries.
- Career goals.
- Experience level.
- Learning preferences.
- Problem-solving interests.

Use AI to analyse the responses and recommend suitable career paths.

Allow users to update their answers and regenerate recommendations.

### 6.3 AI Career Recommendation

Recommend multiple suitable career roles based on the user's profile.

For each career, display:

- Career title.
- Career description.
- Relevant existing skills.
- Required skills.
- Career suitability explanation.
- Learning requirements.
- Estimated preparation duration.
- Relevant opportunities.

Do not present AI predictions as guaranteed employment outcomes.

### 6.4 AI Skill Gap Analysis

Compare the user's current skills with the requirements of a selected career or job.

Display:

- Existing skills.
- Missing skills.
- Skills that need improvement.
- Recommended learning priorities.
- Skill match percentage.
- Suggested courses.
- Recommended practical projects.

Use progress bars and clear visual indicators.

Calculate skill match percentages using transparent skill-based criteria.

### 6.5 Personalized Learning Roadmap

Generate a dynamic AI-powered career roadmap.

Include:

- Beginner, intermediate and advanced stages.
- Weekly learning tasks.
- Semester-wise learning plans for students.
- Recommended technologies.
- Courses and certifications.
- Practical projects.
- Estimated learning duration.
- Progress tracking.
- Completion checkboxes.

Allow users to regenerate and customize their roadmaps.

Update the roadmap when users acquire new skills or change career goals.

### 6.6 Free Course Finder

Recommend relevant free learning resources from platforms such as:

- Microsoft Learn.
- Google learning platforms.
- freeCodeCamp.
- Cisco Networking Academy.
- NPTEL.
- SWAYAM.
- Other verified educational platforms.

Display course title, provider, duration, skill level, learning link and certificate availability.

Do not invent course URLs or claim that certificates are free unless verified.

Allow users to save courses and mark them as completed.

### 6.7 AI Resume Builder

Create a resume builder that uses the user's profile information.

Include:

- Personal details.
- Career objective.
- Education.
- Technical skills.
- Projects.
- Internships.
- Experience.
- Certifications.
- Achievements.

Provide professional ATS-friendly templates.

Allow users to edit, preview and export resumes as PDF.

AI must not fabricate qualifications, experience or achievements.

### 6.8 AI Mock Interview

Create a mock interview system based on the user's preferred job role.

Include:

- Technical questions.
- HR questions.
- Behavioural questions.
- Difficulty selection.
- Text-based answers.
- Optional voice input.
- AI-generated feedback.
- Suggested improvements.
- Interview history.

Evaluate answers based on relevance, clarity and technical accuracy.

### 6.9 Project Portfolio

Allow users to showcase their practical projects.

Each project should contain:

- Project title.
- Description.
- Technologies used.
- Project image.
- GitHub repository link.
- Live website link.
- Skills demonstrated.
- Completion date.

Allow users to add, edit and delete projects.

### 6.10 Job and Internship Finder

Recommend opportunities based on:

- User skills.
- Career interests.
- Education.
- Location preferences.
- Experience level.
- Business requirements.

Include:

- Full-time jobs.
- Part-time jobs.
- Internships.
- Remote opportunities.
- Freelance projects.

Provide search, filters, save job and apply buttons.

Display the user's skill match and explain missing requirements.

### 6.11 Learning Progress Tracker

Display:

- Completed courses.
- Acquired skills.
- Pending learning tasks.
- Roadmap completion percentage.
- Completed projects.
- Certifications.
- Career preparation progress.

Use charts, progress bars and milestone indicators.

### 6.12 AI Career Mentor

Integrate an AI chatbot that provides:

- Career guidance.
- Skill recommendations.
- Learning suggestions.
- Interview preparation.
- Resume improvement suggestions.
- Career-related question answering.

Support English and Tamil.

Allow users to view previous conversations and start new chats.

### 6.13 AI Career Simulator

Allow users to compare multiple career paths.

For example:

- AI Engineer.
- Data Scientist.
- Software Developer.
- Web Developer.
- Cybersecurity Analyst.

Compare:

- Required skills.
- Existing skill match.
- Learning requirements.
- Estimated preparation duration.
- Recommended projects.
- Available opportunities within Skill Nest.

Allow users to select a career path and generate a personalized roadmap.

## 7. Phase 2 – Business Hub

The Business Hub is designed for companies, startups, business owners and recruiters to discover skilled candidates and manage recruitment.

### 7.1 Business Profile

Include:

- Profile picture.
- First name.
- Last name.
- Professional designation.
- City.
- State.
- Country.
- Working field.
- Company or industry name.
- Industry category.
- Company logo.
- Company cover image.
- Company description.
- Company size.
- Company website.
- Business email.
- Contact information.
- Hiring requirements.
- Required skills.
- Company location.
- Professional experience.
- Available opportunities.

Mark compulsory fields with a red asterisk.

Show validation errors for incomplete required fields.

Display business profile completion percentage.

Provide a business verification system with clearly identified verification status.

### 7.2 Business Dashboard

Display:

- Active job postings.
- Total applications.
- Matched candidates.
- Shortlisted candidates.
- Upcoming interviews.
- Selected candidates.
- Hiring progress.
- Recruitment analytics.

Use professional statistic cards and simple charts.

### 7.3 Job Posting System

Allow businesses to create, edit, publish and close job postings.

Each posting must include:

- Job title.
- Company name.
- Job description.
- Required skills.
- Preferred skills.
- Qualification.
- Experience requirements.
- Job location.
- Employment type.
- Remote, hybrid or on-site status.
- Salary range, if provided.
- Application deadline.
- Number of vacancies.

Support jobs, internships and project-based opportunities.

### 7.4 AI Talent Matching

Compare business job requirements with eligible candidate profiles.

Display:

- Candidate name.
- Professional headline.
- Relevant skills.
- Portfolio.
- Relevant experience.
- Certifications.
- Skill match percentage.
- Matched skills.
- Missing skills.
- AI matching explanation.

Allow recruiters to filter and shortlist candidates.

AI recommendations must support human recruitment decisions, not automatically reject candidates.

Do not use sensitive personal characteristics such as religion, gender, caste or disability in candidate scoring.

### 7.5 Candidate Search

Provide advanced filters for:

- Technical skills.
- Career field.
- Relevant qualifications.
- Experience level.
- Certifications.
- Availability.
- Location preferences.

Respect candidate profile visibility and privacy settings.

### 7.6 Portfolio Review

Allow authorized recruiters to review:

- Candidate profiles.
- Resumes.
- Projects.
- GitHub repositories.
- Certifications.
- Relevant skills.
- Professional achievements.

Allow recruiters to save candidates for future opportunities.

### 7.7 Interview Scheduling

Allow recruiters to schedule interviews with shortlisted candidates.

Include:

- Interview date.
- Interview time.
- Interview type.
- Meeting link or location.
- Interview instructions.
- Rescheduling.
- Cancellation.
- Candidate confirmation.
- Interview reminders.

### 7.8 Recruitment Management

Create a recruitment pipeline with the following stages:

- Applied.
- Under Review.
- Shortlisted.
- Interview Scheduled.
- Interview Completed.
- Selected.
- Not Selected.

Allow recruiters to update application status.

Notify candidates whenever their application status changes.

### 7.9 Industry Skill Insights

Analyse skills requested in job postings within Skill Nest.

Display:

- Most requested skills.
- Emerging skill trends.
- Frequently posted job roles.
- Skill availability.
- Recruitment statistics.

Clearly distinguish internal platform data from external industry data.

Use these insights to improve Skill Hub learning recommendations.

## 8. Professional Networking Features

Both hubs must support professional networking.

### Home

Create a professional social feed containing:

- User posts.
- Career achievements.
- Project showcases.
- Course completion updates.
- Job announcements.
- Business updates.
- Career-related articles.
- Recommended opportunities.

Allow users to like, comment, share, save and report posts.

### Message

Develop a real-time messaging system.

Include:

- Conversation list.
- Direct messages.
- Message timestamps.
- Unread message count.
- Read status.
- Search conversations.
- Image and document attachments.
- Block and report options.

Implement privacy controls and connection-based messaging permissions.

### Post

Create a post creation interface that supports:

- Text posts.
- Images.
- Project announcements.
- Career achievements.
- Course completion updates.
- Job announcements.
- Relevant hashtags.

Allow users to edit and delete their own posts.

### Job

For Skill Hub users:

- Discover jobs.
- Find internships.
- View AI-recommended opportunities.
- Save jobs.
- Apply for jobs.
- Track applications.

For Business Hub users:

- Create job postings.
- Manage existing jobs.
- Review applicants.
- View matched candidates.
- Manage recruitment.

### Connections

Include:

- Send connection requests.
- Accept or decline requests.
- Remove connections.
- Suggested professional connections.
- Search professionals.
- View public profiles.
- Follow and unfollow users.

Use AI to suggest relevant professional connections based on shared career interests and skills.

## 9. Integration Between Skill Hub and Business Hub

The two hubs must not operate as disconnected websites.

Create a shared AI-powered system connecting both hubs.

### Two-Way AI Matching

- Match student skills with business requirements.
- Recommend relevant jobs to students.
- Recommend suitable candidates to recruiters.
- Explain the reasons behind each recommendation.
- Update matches when profiles or job requirements change.

### Dynamic Career Roadmap

When a user selects a job opportunity, identify missing skills and recommend a learning roadmap to improve their readiness.

### Learn-to-Earn Pathway

Connect users with relevant practical projects, internships and employment opportunities after skill development.

### Industry Skill Radar

Analyse business skill requirements and recommend relevant learning opportunities to Skill Hub users.

### Complete Workflow

Skill Hub:

Registration → Profile Creation → AI Skill Assessment → Career Recommendation → Skill Gap Analysis → Learning Roadmap → Skill Development → Portfolio Creation → Job Application → Interview → Career Opportunity.

Business Hub:

Registration → Business Profile → Job Posting → Skill Requirements → AI Talent Matching → Candidate Review → Shortlisting → Interview → Recruitment.

Both workflows must connect through the AI matching engine.

## 10. Database Architecture

Create a relational PostgreSQL database using Supabase.

Include tables for:

- users
- user_roles
- student_profiles
- business_profiles
- companies
- skills
- user_skills
- career_assessments
- career_recommendations
- learning_roadmaps
- roadmap_tasks
- courses
- saved_courses
- course_progress
- certifications
- projects
- resumes
- mock_interviews
- interview_feedback
- jobs
- job_skills
- job_applications
- saved_jobs
- candidate_matches
- shortlisted_candidates
- interviews
- connections
- posts
- post_likes
- comments
- saved_posts
- conversations
- conversation_members
- messages
- notifications
- ai_chat_history
- reports
- user_settings

Implement:

- Primary keys.
- Foreign keys.
- Database relationships.
- Unique constraints.
- Proper indexes.
- Created and updated timestamps.
- Row Level Security policies.
- Secure file storage policies.
- Data validation.
- Database migrations.

Use UUIDs for user identifiers.

Generate the complete SQL schema and migration files.

## 11. Backend Development

Develop a fully functional Node.js and Express.js backend.

Create REST APIs for:

- Authentication.
- User profiles.
- Business profiles.
- Career assessment.
- Career recommendations.
- Skill gap analysis.
- Learning roadmaps.
- Courses.
- Resume generation.
- Mock interviews.
- Portfolio management.
- Job posting.
- Job applications.
- Candidate matching.
- Interview scheduling.
- Recruitment management.
- Posts.
- Likes and comments.
- Connections.
- Messaging.
- Notifications.
- AI chatbot.
- Analytics.
- User settings.

Use proper HTTP methods, status codes and error responses.

Implement:

- JWT verification.
- Role-based authorization.
- Request validation.
- Rate limiting.
- Secure CORS configuration.
- Centralized error handling.
- Pagination.
- Search and filtering.
- File upload validation.
- Logging.
- Retry handling for temporary service failures.

Do not expose database service-role keys or AI API keys to the frontend.

## 12. AI Integration

Integrate the Gemini API securely through the backend.

Use AI for:

- Career recommendations.
- Skill gap analysis.
- Personalized learning roadmaps.
- Resume assistance.
- Mock interview generation.
- Interview feedback.
- Career mentoring.
- Career simulation.
- Candidate matching explanations.
- Professional connection suggestions.
- Industry skill insights.

Use structured JSON responses and validate AI output before displaying or storing it.

Use deterministic skill-based scoring for job matching and AI to explain the results.

Do not send unnecessary personal information to the AI provider.

Provide loading indicators, timeout handling and meaningful error messages.

If the AI API is unavailable, provide a clearly labelled rule-based fallback where possible.

## 13. Notification System

Create real-time notifications for:

- New messages.
- Connection requests.
- Accepted connections.
- Post likes.
- Comments.
- Relevant job opportunities.
- Job applications.
- Application status changes.
- Interview invitations.
- Interview reminders.
- Course milestones.
- Learning roadmap updates.

Allow users to mark notifications as read and configure their notification preferences.

## 14. Settings and Accessibility

Include:

- Edit profile.
- Change password.
- Language selection.
- English and Tamil support.
- Theme settings.
- Notification preferences.
- Profile visibility.
- Contact information visibility.
- Messaging permissions.
- Blocked accounts.
- Account deletion.
- Logout.

Use accessible forms, readable text, keyboard navigation and meaningful icon labels.

## 15. Admin Dashboard

Create a separate secure admin dashboard for authorized administrators.

Include:

- User management.
- Business verification.
- Job posting moderation.
- Post moderation.
- Report management.
- Platform analytics.
- Account suspension and restoration.
- Fraudulent job detection and review.

Provide reporting and moderation features to protect users from fake recruiters, scam jobs and inappropriate content.

For users under 18, implement appropriate privacy defaults and restrict access to opportunities that are not age-appropriate.

## 16. System Design Requirements

Implement and demonstrate the following system design concepts:

- Client–Server Architecture.
- REST API.
- Authentication.
- Authorization.
- SQL Database.
- Database Relationships.
- OLTP.
- CRUD Operations.
- Data Validation.
- API Gateway or centralized API routing.
- Caching.
- Pagination.
- Indexing.
- Load Balancing readiness.
- Scalability.
- Fault Tolerance.
- Rate Limiting.
- Real-time Communication.
- Secure File Storage.
- Logging.
- Error Handling.
- Data Security.
- Modular Architecture.

Use these concepts appropriately. Document infrastructure features that are planned but not deployed rather than claiming they are already implemented.

## 17. Functional Requirements

Every visible button, icon, form and navigation tab must perform its intended function.

- Do not create non-functional placeholder buttons.
- Do not use static mock data as a replacement for the real backend.
- Connect frontend components to backend APIs.
- Store user data permanently in Supabase.
- Implement complete CRUD operations.
- Maintain login sessions securely.
- Display appropriate empty states.
- Show loading and error states.
- Provide success and failure notifications.
- Implement confirmation dialogs for destructive actions.
- Ensure proper form validation.
- Prevent duplicate applications and connection requests.
- Ensure users cannot access unauthorized information.

Provide optional seed data for testing and clearly distinguish it from real user data.

## 18. Project Folder Structure

Organize the project into:

- frontend/
- backend/
- supabase/
- database/
- tests/
- docs/

Use separate folders for components, pages, layouts, hooks, services, controllers, routes, middleware, utilities and configuration.

Provide:

- frontend/.env.example
- backend/.env.example
- package.json files
- Database migration files
- Seed data
- README.md
- API documentation
- System architecture documentation
- Deployment instructions

## 19. Testing Requirements

Test the complete website for:

- Registration and login.
- Profile creation and validation.
- Role-based access.
- Switching between hubs.
- Career assessment.
- AI recommendations.
- Learning roadmap generation.
- Job posting and applications.
- AI talent matching.
- Candidate shortlisting.
- Interview scheduling.
- Real-time messaging.
- Connection requests.
- Post creation.
- Notifications.
- Responsive layouts.
- Database security.
- API error handling.

Fix errors before declaring the project complete.

## 20. Final Development Instructions

Generate the complete working source code for the Skill Nest website.

Do not provide only an explanation, sample interface or design concept.

Create all necessary frontend, backend and database files.

If an existing Skill Nest project is present in the workspace, inspect its files first and extend the existing project instead of unnecessarily replacing working features.

Develop the project in manageable stages:

1. Project architecture and database.
2. Authentication and role management.
3. Professional UI and navigation.
4. Skill Hub.
5. Business Hub.
6. Professional networking.
7. AI integration.
8. Real-time messaging and notifications.
9. Security and testing.
10. Deployment.

After each stage, verify that the implemented features work.

Maintain consistent warm minimalist colours, professional typography, uniform corner radius, compact buttons and smooth animations across every page.

Ensure that the final website is responsive, secure, visually professional and suitable for a college Design Thinking project demonstration.

Do not omit any feature specified in this prompt.

Provide clear setup instructions for connecting Supabase and the Gemini API, running the frontend and backend locally, testing both hubs and deploying the website.

The final product must function as a complete AI-powered career development and professional networking platform connecting skill development with real employment opportunities.

**Project Name: Skill Nest**

**Skill Hub + Business Hub + AI Matching + Professional Networking = Complete Career Development Platform.**
