import type { CourseItem } from '../types';

const RAW_COURSES: Array<[string, string, string]> = [
  // Programming & CS
  ['CS50x: Introduction to Computer Science', 'Harvard / edX', 'Programming'],
  ['CS50P: Introduction to Programming with Python', 'Harvard / edX', 'Programming'],
  ['Python for Everybody Specialization', 'University of Michigan / Coursera', 'Programming'],
  ['100 Days of Code: Python Pro Bootcamp', 'Udemy', 'Programming'],
  ['Scientific Computing with Python', 'freeCodeCamp', 'Programming'],
  ['Automate the Boring Stuff with Python', 'Al Sweigart', 'Programming'],
  ['Java Programming and Software Engineering Fundamentals', 'Duke / Coursera', 'Programming'],
  ['Object-Oriented Programming in Java', 'UC San Diego / Coursera', 'Programming'],
  ['JavaScript Algorithms and Data Structures', 'freeCodeCamp', 'Programming'],
  ['The Odin Project: Full Stack JavaScript', 'The Odin Project', 'Programming'],
  ['TypeScript Deep Dive & Type-Safe Apps', 'Execute Program / Community', 'Programming'],
  ['Algorithms Part I & II', 'Princeton / Coursera', 'Programming'],
  ['MIT 6.0001 Intro to CS and Programming in Python', 'MIT OpenCourseWare', 'Programming'],
  ['Rust Programming Language Fundamentals', 'The Rust Foundation', 'Programming'],
  ['Learn Go with Tests', 'Quicken / Open Source', 'Programming'],
  ['Kotlin for Android Developers', 'Google Developers', 'Programming'],
  ['Swift & iOS App Development', 'Apple / Swift Playgrounds', 'Programming'],
  ['C++ Essentials & Memory Management', 'Codecademy', 'Programming'],

  // Databases & SQL
  ['SQLBolt: Interactive SQL Lessons', 'SQLBolt', 'Databases'],
  ['Databases and SQL for Data Science with Python', 'IBM / Coursera', 'Databases'],
  ['CS50 SQL: Introduction to Databases with SQL', 'Harvard / edX', 'Databases'],
  ['PostgreSQL for Everybody', 'University of Michigan / Coursera', 'Databases'],
  ['Mode SQL Tutorial (Basic to Advanced)', 'Mode Analytics', 'Databases'],
  ['Relational Database Certification', 'freeCodeCamp', 'Databases'],
  ['PostgreSQL Administration & Indexing', 'EDB / Community', 'Databases'],
  ['MongoDB Developer Learning Path', 'MongoDB University', 'Databases'],
  ['Redis University: Data Structures & Caching', 'Redis University', 'Databases'],
  ['Database Design & Normalization Workshop', 'Stanford Lagunita', 'Databases'],
  ['Oracle SQL Certified Associate Prep', 'Oracle', 'Databases'],
  ['Microsoft Azure Data Fundamentals (DP-900)', 'Microsoft Learn', 'Databases'],

  // AI & Machine Learning
  ['Machine Learning Specialization', 'DeepLearning.AI & Stanford', 'Machine Learning'],
  ['Deep Learning Specialization', 'DeepLearning.AI', 'Machine Learning'],
  ['Fast.ai Practical Deep Learning for Coders', 'fast.ai', 'Machine Learning'],
  ['Kaggle Intro to Machine Learning', 'Kaggle Learn', 'Machine Learning'],
  ['Kaggle Intermediate Machine Learning', 'Kaggle Learn', 'Machine Learning'],
  ['CS50AI: Intro to Artificial Intelligence with Python', 'Harvard / edX', 'Artificial Intelligence'],
  ['Generative AI for Everyone', 'DeepLearning.AI', 'Artificial Intelligence'],
  ['Prompt Engineering for Developers', 'DeepLearning.AI', 'Artificial Intelligence'],
  ['Building Systems with RAG & Vector Databases', 'DeepLearning.AI', 'Artificial Intelligence'],
  ['Hugging Face NLP Course', 'Hugging Face', 'Artificial Intelligence'],
  ['Hugging Face Deep Reinforcement Learning', 'Hugging Face', 'Artificial Intelligence'],
  ['PyTorch for Deep Learning Bootcamp', 'PyTorch / Zero To Mastery', 'Machine Learning'],
  ['TensorFlow Developer Professional Certificate', 'DeepLearning.AI', 'Machine Learning'],
  ['Applied Machine Learning with scikit-learn', 'University of Michigan / Coursera', 'Machine Learning'],
  ['Google Machine Learning Crash Course', 'Google Developers', 'Machine Learning'],
  ['AI Engineering & Responsible Guardrails', 'Microsoft Learn', 'Artificial Intelligence'],

  // Data Analytics
  ['Google Data Analytics Professional Certificate', 'Google / Coursera', 'Data Analytics'],
  ['IBM Data Analyst Professional Certificate', 'IBM / Coursera', 'Data Analytics'],
  ['Data Analysis with Python', 'freeCodeCamp', 'Data Analytics'],
  ['Kaggle Pandas & Data Cleaning', 'Kaggle Learn', 'Data Analytics'],
  ['Kaggle Data Visualization', 'Kaggle Learn', 'Data Analytics'],
  ['Statistics with Python Specialization', 'University of Michigan / Coursera', 'Data Analytics'],
  ['Tableau Business Intelligence Analyst', 'Tableau / Coursera', 'Data Analytics'],
  ['Microsoft Power BI Data Analyst (PL-300)', 'Microsoft Learn', 'Data Analytics'],
  ['Excel Skills for Business', 'Macquarie / Coursera', 'Data Analytics'],
  ['A/B Testing by Google', 'Udacity', 'Data Analytics'],
  ['Foundations of Probability & Statistics', 'Khan Academy', 'Data Analytics'],

  // Cloud & DevOps
  ['AWS Certified Cloud Practitioner (CLF-C02)', 'AWS Training', 'Cloud Computing'],
  ['AWS Certified Solutions Architect - Associate', 'AWS Training', 'Cloud Computing'],
  ['Google Cloud Digital Leader', 'Google Cloud Skills Boost', 'Cloud Computing'],
  ['Google Associate Cloud Engineer', 'Google Cloud Skills Boost', 'Cloud Computing'],
  ['Microsoft Azure Fundamentals (AZ-900)', 'Microsoft Learn', 'Cloud Computing'],
  ['Docker & Kubernetes: The Complete Guide', 'Cloud Native / Udemy', 'Cloud Computing'],
  ['Introduction to Kubernetes (LFS158)', 'Linux Foundation / edX', 'Cloud Computing'],
  ['Linux Essentials & Shell Scripting', 'Linux Foundation', 'Cloud Computing'],
  ['GitHub Actions & CI/CD Workflows', 'GitHub Skills', 'Cloud Computing'],
  ['Cloudflare Workers & Edge Computing', 'Cloudflare Docs', 'Cloud Computing'],
  ['ISC2 Certified in Cybersecurity (CC)', 'ISC2', 'Cloud Computing'],
  ['Google Cybersecurity Professional Certificate', 'Google / Coursera', 'Cloud Computing'],

  // Web Development
  ['Responsive Web Design Certification', 'freeCodeCamp', 'Web Development'],
  ['Front End Development Libraries', 'freeCodeCamp', 'Web Development'],
  ['Meta Front-End Developer Professional Certificate', 'Meta / Coursera', 'Web Development'],
  ['Meta Back-End Developer Professional Certificate', 'Meta / Coursera', 'Web Development'],
  ['Full Stack Open', 'University of Helsinki', 'Web Development'],
  ['React Official Interactive Tutorial', 'React.dev', 'Web Development'],
  ['Next.js App Router Foundations', 'Vercel Learn', 'Web Development'],
  ['Three.js Journey: WebGL & 3D Scenes', 'Three.js Journey', 'Web Development'],
  ['Web Accessibility (WAI-ARIA) Fundamentals', 'W3C / edX', 'Web Development'],
  ['Building Progressive Web Apps', 'web.dev / Google', 'Web Development'],
  ['REST APIs with Node.js & Express', 'Node.js / Community', 'Web Development'],
  ['Web Security & OWASP Top 10', 'PortSwigger Web Security Academy', 'Web Development'],

  // Design
  ['Google UX Design Professional Certificate', 'Google / Coursera', 'Design'],
  ['UI / UX Design Specialization', 'CalArts / Coursera', 'Design'],
  ['Figma Essential Training & Design Systems', 'Figma Learn', 'Design'],
  ['Design Thinking for Innovation', 'University of Virginia / Coursera', 'Design'],
  ['Human-Computer Interaction (HCI)', 'UC San Diego / Coursera', 'Design'],
  ['Practical Accessibility for Web Designers', 'Deque University', 'Design'],
  ['Motion & Micro-interaction Design', 'Interaction Design Foundation', 'Design'],
  ['Blender 3D Foundations for Web', 'Blender Studio', 'Design'],

  // Business & Product
  ['Google Project Management Professional Certificate', 'Google / Coursera', 'Business'],
  ['Digital Product Management: Modern Fundamentals', 'University of Virginia / Coursera', 'Business'],
  ['Agile with Atlassian Jira', 'Atlassian / Coursera', 'Business'],
  ['Certified ScrumMaster (CSM) Prep', 'Scrum Alliance', 'Business'],
  ['Entrepreneurship: Launching an Innovative Business', 'University of Maryland / Coursera', 'Business'],
  ['Financial Accounting Fundamentals', 'Wharton / Coursera', 'Business'],
  ['Google Digital Marketing & E-commerce', 'Google / Coursera', 'Business'],
  ['Business Analytics Specialization', 'Wharton / Coursera', 'Business'],
  ['Product-Led Growth Fundamentals', 'ProductLed', 'Business'],

  // Communication
  ['Technical Writing One & Two', 'Google Developers', 'Communication'],
  ['Successful Presentation & Public Speaking', 'University of Colorado / Coursera', 'Communication'],
  ['Business Writing & Clear Communication', 'University of Colorado / Coursera', 'Communication'],
  ['Teamwork Skills: Communicating Effectively in Groups', 'University of Colorado / Coursera', 'Communication'],
  ['Storytelling with Data', 'Cole Nussbaumer Knaflic', 'Communication'],
  ['Code Review Best Practices', 'Google Engineering Practices', 'Communication'],
  ['Remote Work & Async Team Collaboration', 'GitLab Handbook', 'Communication'],
  ['Technical Interview Communication & Problem Solving', 'Pramp / Community', 'Communication'],
  ['Active Listening & Conflict Resolution', 'UC Irvine / Coursera', 'Communication'],
];

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export const COURSES_CATALOG: CourseItem[] = RAW_COURSES.map(([title, provider, category], idx) => ({
  id: `course-${idx + 1}`,
  slug: `${slugify(title).slice(0, 50)}-${idx + 1}`,
  title,
  provider,
  category,
}));
