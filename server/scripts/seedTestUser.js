// Demo account and sample data for local testing.
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Application from '../models/Application.js';
import Company from '../models/Company.js';
import Interview from '../models/Interview.js';
import Recruiter from '../models/Recruiter.js';
import Reminder from '../models/Reminder.js';
import User from '../models/User.js';

const email = 'testuser@gmail.com';
const password = 'testuser';
// Relative date helpers for sample interview and reminder records.
const daysAgo = (days) => new Date(Date.now() - days * 24 * 60 * 60 * 1000);
const daysAhead = (days) => new Date(Date.now() + days * 24 * 60 * 60 * 1000);

// Seed record upsert by its unique marker.
async function upsertSeedRecord(Model, userId, field, marker, values) {
  return Model.findOneAndUpdate(
    { userId, [field]: marker },
    { $set: { ...values, userId, [field]: marker } },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
  );
}

// Demo account and related workspace record setup.
async function seedTestUser() {
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.findOneAndUpdate(
    { email },
    {
      $set: {
        name: 'Test User',
        email,
        password: passwordHash,
        jobTitle: 'Product Designer',
        bio: 'Demo account for exploring DevTrack features.',
        phone: '+1-202-555-0100',
        location: 'Remote, United States',
      },
    },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
  );

  // Sample companies used by the demo account.
  const companies = [
    {
      name: 'Northstar Labs',
      website: 'https://northstar.example',
      industry: 'Software',
      location: 'Remote',
      notes: 'Demo seed company 1: Product-led SaaS team.',
    },
    {
      name: 'Cedar Analytics',
      website: 'https://cedar.example',
      industry: 'Data Analytics',
      location: 'Austin, TX',
      notes: 'Demo seed company 2: Analytics platform scale-up.',
    },
    {
      name: 'Brightpath Health',
      website: 'https://brightpath.example',
      industry: 'Healthcare Technology',
      location: 'Boston, MA',
      notes: 'Demo seed company 3: Digital health product team.',
    },
    {
      name: 'Orbit Finance',
      website: 'https://orbitfinance.example',
      industry: 'Financial Technology',
      location: 'New York, NY',
      notes: 'Demo seed company 4: Payments and banking tools.',
    },
    {
      name: 'Greenfield Systems',
      website: 'https://greenfield.example',
      industry: 'Climate Technology',
      location: 'Remote',
      notes: 'Demo seed company 5: Climate data and infrastructure.',
    },
    {
      name: 'Pixel Harbor',
      website: 'https://pixelharbor.example',
      industry: 'Design Software',
      location: 'Seattle, WA',
      notes: 'Demo seed company 6: Creative collaboration products.',
    },
    {
      name: 'Summit Robotics',
      website: 'https://summitrobotics.example',
      industry: 'Robotics',
      location: 'Denver, CO',
      notes: 'Demo seed company 7: Industrial automation.',
    },
  ];
  await Promise.all(
    companies.map((company) =>
      upsertSeedRecord(Company, user._id, 'notes', company.notes, company),
    ),
  );
  const companyWebsites = new Map(companies.map((company) => [company.name, company.website]));

  // Sample recruiter contacts linked to the companies.
  const recruiters = [
    {
      name: 'Alex Rivera',
      email: 'alex.rivera@northstar.example',
      phone: '+1-202-555-0101',
      linkedinUrl: 'https://www.linkedin.com/in/alex-rivera-demo',
      company: 'Northstar Labs',
      notes: 'Demo seed recruiter 1: Product engineering hiring contact.',
    },
    {
      name: 'Jordan Lee',
      email: 'jordan.lee@cedar.example',
      phone: '+1-202-555-0102',
      linkedinUrl: 'https://www.linkedin.com/in/jordan-lee-demo',
      company: 'Cedar Analytics',
      notes: 'Demo seed recruiter 2: Data platform hiring contact.',
    },
    {
      name: 'Morgan Patel',
      email: 'morgan.patel@brightpath.example',
      phone: '+1-202-555-0103',
      linkedinUrl: 'https://www.linkedin.com/in/morgan-patel-demo',
      company: 'Brightpath Health',
      notes: 'Demo seed recruiter 3: Health product hiring contact.',
    },
    {
      name: 'Taylor Chen',
      email: 'taylor.chen@orbitfinance.example',
      phone: '+1-202-555-0104',
      linkedinUrl: 'https://www.linkedin.com/in/taylor-chen-demo',
      company: 'Orbit Finance',
      notes: 'Demo seed recruiter 4: Payments engineering hiring contact.',
    },
    {
      name: 'Casey Brooks',
      email: 'casey.brooks@greenfield.example',
      phone: '+1-202-555-0105',
      linkedinUrl: 'https://www.linkedin.com/in/casey-brooks-demo',
      company: 'Greenfield Systems',
      notes: 'Demo seed recruiter 5: Climate data hiring contact.',
    },
    {
      name: 'Riley Kim',
      email: 'riley.kim@pixelharbor.example',
      phone: '+1-202-555-0106',
      linkedinUrl: 'https://www.linkedin.com/in/riley-kim-demo',
      company: 'Pixel Harbor',
      notes: 'Demo seed recruiter 6: Product design hiring contact.',
    },
    {
      name: 'Avery Morgan',
      email: 'avery.morgan@summitrobotics.example',
      phone: '+1-202-555-0107',
      linkedinUrl: 'https://www.linkedin.com/in/avery-morgan-demo',
      company: 'Summit Robotics',
      notes: 'Demo seed recruiter 7: Robotics hiring contact.',
    },
  ];
  await Promise.all(
    recruiters.map((recruiter) =>
      upsertSeedRecord(Recruiter, user._id, 'notes', recruiter.notes, recruiter),
    ),
  );

  // Sample job applications across different hiring stages.
  const applicationRows = [
    {
      company: 'Northstar Labs',
      jobTitle: 'Product Engineer',
      status: 'Saved',
      location: 'Remote',
      workMode: 'Remote',
      employmentType: 'Full-time',
      salary: '$120,000-$145,000',
      experienceLevel: 'Mid-level',
      source: 'Company careers page',
      days: 3,
      favorite: true,
      followUp: 5,
      description: 'Build accessible workflows for a growing product platform.',
      jobUrl: 'https://northstar.example/careers/product-engineer',
      recruiter: recruiters[0],
      history: ['Saved'],
    },
    {
      company: 'Cedar Analytics',
      jobTitle: 'Frontend Developer',
      status: 'Applied',
      location: 'Austin, TX',
      workMode: 'Hybrid',
      employmentType: 'Full-time',
      salary: '$105,000-$130,000',
      experienceLevel: 'Mid-level',
      source: 'LinkedIn',
      days: 12,
      favorite: false,
      followUp: 2,
      description: 'Develop analytics dashboards and data visualization tools.',
      jobUrl: 'https://cedar.example/jobs/frontend-developer',
      recruiter: recruiters[1],
      history: ['Saved', 'Applied'],
    },
    {
      company: 'Brightpath Health',
      jobTitle: 'UX Designer',
      status: 'Assessment',
      location: 'Boston, MA',
      workMode: 'Hybrid',
      employmentType: 'Full-time',
      salary: '$95,000-$118,000',
      experienceLevel: 'Mid-level',
      source: 'Referral',
      days: 22,
      favorite: true,
      followUp: 3,
      description: 'Design intuitive patient and clinician experiences.',
      jobUrl: 'https://brightpath.example/careers/ux-designer',
      recruiter: recruiters[2],
      history: ['Saved', 'Applied', 'Assessment'],
    },
    {
      company: 'Orbit Finance',
      jobTitle: 'Software Engineer',
      status: 'Interview',
      location: 'New York, NY',
      workMode: 'On-site',
      employmentType: 'Full-time',
      salary: '$130,000-$160,000',
      experienceLevel: 'Senior',
      source: 'Company careers page',
      days: 31,
      favorite: false,
      followUp: 1,
      description: 'Create reliable services for modern payment products.',
      jobUrl: 'https://orbitfinance.example/jobs/software-engineer',
      recruiter: recruiters[3],
      history: ['Saved', 'Applied', 'Interview'],
    },
    {
      company: 'Greenfield Systems',
      jobTitle: 'Data Analyst',
      status: 'Selected',
      location: 'Remote',
      workMode: 'Remote',
      employmentType: 'Full-time',
      salary: '$90,000-$112,000',
      experienceLevel: 'Mid-level',
      source: 'Referral',
      days: 45,
      favorite: false,
      followUp: 0,
      description: 'Turn climate and operations data into product insights.',
      jobUrl: 'https://greenfield.example/careers/data-analyst',
      recruiter: recruiters[4],
      history: ['Saved', 'Applied', 'Interview', 'Selected'],
    },
    {
      company: 'Pixel Harbor',
      jobTitle: 'Product Designer',
      status: 'Rejected',
      location: 'Seattle, WA',
      workMode: 'Hybrid',
      employmentType: 'Full-time',
      salary: '$100,000-$125,000',
      experienceLevel: 'Mid-level',
      source: 'Company careers page',
      days: 61,
      favorite: false,
      followUp: 0,
      description: 'Shape collaborative design tools for creative teams.',
      jobUrl: 'https://pixelharbor.example/jobs/product-designer',
      recruiter: recruiters[5],
      history: ['Saved', 'Applied', 'Interview', 'Rejected'],
    },
    {
      company: 'Summit Robotics',
      jobTitle: 'Automation Engineer',
      status: 'Withdrawn',
      location: 'Denver, CO',
      workMode: 'On-site',
      employmentType: 'Contract',
      salary: '$115,000-$140,000',
      experienceLevel: 'Senior',
      source: 'Recruiter outreach',
      days: 78,
      favorite: false,
      followUp: 0,
      description: 'Integrate software systems for industrial robotics teams.',
      jobUrl: 'https://summitrobotics.example/careers/automation-engineer',
      recruiter: recruiters[6],
      history: ['Saved', 'Applied', 'Withdrawn'],
    },
  ];

  const applications = new Map();
  await Promise.all(
    applicationRows.map(async (row, index) => {
      const marker = `Demo seed application ${index + 1}: ${row.jobTitle}. ${row.description}`;
      const appliedDate = daysAgo(row.days);
      const application = await upsertSeedRecord(Application, user._id, 'notes', marker, {
        company: row.company,
        companyWebsite: companyWebsites.get(row.company),
        jobTitle: row.jobTitle,
        description: row.description,
        location: row.location,
        workMode: row.workMode,
        employmentType: row.employmentType,
        salary: row.salary,
        experienceLevel: row.experienceLevel,
        jobUrl: row.jobUrl,
        source: row.source,
        appliedDate,
        recruiter: {
          name: row.recruiter.name,
          email: row.recruiter.email,
          phone: row.recruiter.phone,
        },
        notes: marker,
        status: row.status,
        statusHistory: row.history.map((status, historyIndex) => ({
          status,
          changedAt: daysAgo(row.days - historyIndex * 2),
        })),
        isFavorite: row.favorite,
        isArchived: false,
        followUpDate: daysAhead(row.followUp),
      });
      applications.set(row.company, application);
    }),
  );

  // Sample upcoming and completed interviews.
  const interviews = [
    {
      company: 'Orbit Finance',
      round: 'Technical interview',
      interviewType: 'System design',
      interviewMode: 'Online',
      interviewDate: daysAhead(2),
      meetingLink: 'https://meet.example/orbit-technical',
      location: 'Online',
      interviewer: 'Taylor Chen',
      preparationNotes: 'Review payment service architecture and trade-offs.',
      feedback: '',
      result: 'Scheduled',
    },
    {
      company: 'Brightpath Health',
      round: 'Portfolio review',
      interviewType: 'Design portfolio',
      interviewMode: 'Online',
      interviewDate: daysAhead(4),
      meetingLink: 'https://meet.example/brightpath-portfolio',
      location: 'Online',
      interviewer: 'Morgan Patel',
      preparationNotes: 'Prepare two case studies and accessibility decisions.',
      feedback: '',
      result: 'Scheduled',
    },
    {
      company: 'Cedar Analytics',
      round: 'Hiring manager',
      interviewType: 'Behavioral',
      interviewMode: 'Offline',
      interviewDate: daysAhead(7),
      meetingLink: '',
      location: 'Austin, TX office',
      interviewer: 'Jordan Lee',
      preparationNotes: 'Discuss collaboration and dashboard project examples.',
      feedback: '',
      result: 'Scheduled',
    },
    {
      company: 'Northstar Labs',
      round: 'Recruiter screen',
      interviewType: 'Introductory call',
      interviewMode: 'Online',
      interviewDate: daysAhead(9),
      meetingLink: 'https://meet.example/northstar-screen',
      location: 'Online',
      interviewer: 'Alex Rivera',
      preparationNotes: 'Review role scope and prepare questions about the product.',
      feedback: '',
      result: 'Scheduled',
    },
    {
      company: 'Greenfield Systems',
      round: 'Final interview',
      interviewType: 'Team interview',
      interviewMode: 'Online',
      interviewDate: daysAgo(5),
      meetingLink: 'https://meet.example/greenfield-final',
      location: 'Online',
      interviewer: 'Casey Brooks',
      preparationNotes: 'Demo seed completed interview record.',
      feedback: 'Strong discussion about data quality and impact.',
      result: 'Completed',
    },
  ];
  await Promise.all(
    interviews.map((interview, index) => {
      const marker = `Demo seed interview ${index + 1}: ${interview.round}. ${interview.preparationNotes}`;
      return upsertSeedRecord(Interview, user._id, 'preparationNotes', marker, {
        ...interview,
        applicationId: applications.get(interview.company)._id,
        preparationNotes: marker,
      });
    }),
  );

  // Sample pending and completed follow-up reminders.
  const reminders = [
    {
      company: 'Cedar Analytics',
      title: 'Follow up after application',
      description: 'Send a brief note about the frontend role.',
      reminderDate: daysAhead(1),
      status: 'Pending',
    },
    {
      company: 'Brightpath Health',
      title: 'Prepare design assessment',
      description: 'Review the product brief and outline a solution.',
      reminderDate: daysAhead(2),
      status: 'Pending',
    },
    {
      company: 'Orbit Finance',
      title: 'Review system design notes',
      description: 'Practice explaining service boundaries and trade-offs.',
      reminderDate: daysAhead(1),
      status: 'Pending',
    },
    {
      company: 'Northstar Labs',
      title: 'Research product roadmap',
      description: 'Read recent product updates before the recruiter call.',
      reminderDate: daysAhead(6),
      status: 'Pending',
    },
    {
      company: 'Greenfield Systems',
      title: 'Send interview thank-you note',
      description: 'Demo seed completed reminder.',
      reminderDate: daysAgo(4),
      status: 'Completed',
    },
    {
      company: 'Pixel Harbor',
      title: 'Archive portfolio notes',
      description: 'Save useful feedback for future applications.',
      reminderDate: daysAgo(2),
      status: 'Completed',
    },
  ];
  await Promise.all(
    reminders.map((reminder, index) => {
      const marker = `Demo seed reminder ${index + 1}: ${reminder.title}. ${reminder.description}`;
      return upsertSeedRecord(Reminder, user._id, 'description', marker, {
        ...reminder,
        applicationId: applications.get(reminder.company)._id,
        description: marker,
      });
    }),
  );

  console.log('Test user and demo data are ready.');
  console.log(
    `Created or updated 1 user, ${applicationRows.length} applications, ${interviews.length} interviews, ${reminders.length} reminders, ${recruiters.length} recruiters, and ${companies.length} companies.`,
  );
}

// Database connection, seed execution, and cleanup flow.
async function main() {
  try {
    await connectDB();
    await seedTestUser();
  } finally {
    await mongoose.disconnect();
  }
}

main().catch((error) => {
  console.error('Test data seeding failed:', error.message);
  process.exitCode = 1;
});
