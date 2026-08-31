const express = require('express');
const router = express.Router();
const Job = require('../models/Job');
const authMiddleware = require('../middleware/auth');
const optionalAuth = require('../middleware/optionalAuth');

const seedJobs = [
  {
    title: 'Software Engineering Intern',
    company: 'Google',
    location: 'Mountain View, CA',
    type: 'Internship',
    workplaceType: 'Hybrid',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/5/53/Google_%22G%22_Logo.svg',
    description:
      'Join Google as a Software Engineering Intern for Summer 2026! Work alongside world-class engineers on scalable distributed systems, cloud computing, AI tools, and web infrastructure. You will be matched with a mentor and work on real user-impacting features.',
    requirements: [
      'Currently pursuing a BS/MS in Computer Science or related STEM field',
      'Proficiency in C++, Java, Python, or JavaScript/TypeScript',
      'Understanding of algorithms, data structures, and object-oriented programming',
    ],
  },
  {
    title: 'Product Management Intern',
    company: 'Microsoft',
    location: 'Redmond, WA',
    type: 'Internship',
    workplaceType: 'Remote',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/4/44/Microsoft_logo.svg',
    description:
      'As a Product Manager Intern at Microsoft, you will define product vision, collaborate with engineering teams, design user workflows, and drive feature adoption for Azure and AI enterprise products.',
    requirements: [
      'Pursuing Bachelor’s or Master’s in Computer Science, Business, or Product Management',
      'Strong problem-solving skills and passion for technology products',
      'Excellent communication and leadership abilities',
    ],
  },
  {
    title: 'UI/UX Design Intern',
    company: 'Figma',
    location: 'San Francisco, CA',
    type: 'Internship',
    workplaceType: 'Remote',
    logo: '',
    description:
      'Figma is seeking creative UI/UX Design Interns! You will create wireframes, interactive prototypes, and design systems for next-generation collaborative design tools.',
    requirements: [
      'Portfolio showcasing UI/UX design projects and user research',
      'Familiarity with Figma, Sketch, or Adobe XD',
      'Understanding of responsive design principles',
    ],
  },
  {
    title: 'Data Science Intern',
    company: 'Amazon',
    location: 'Seattle, WA',
    type: 'Internship',
    workplaceType: 'On-site',
    logo: '',
    description:
      'Build machine learning models, analyze big data pipelines, and improve recommendation engines for AWS and Amazon Retail operations.',
    requirements: [
      'Experience with Python, SQL, pandas, and scikit-learn',
      'Understanding of probability, statistics, and machine learning concepts',
      'Enrolled in Computer Science, Data Science, Statistics, or Math degree program',
    ],
  },
];

// Seed initial jobs if DB is empty
const seedInitialJobs = async () => {
  try {
    const count = await Job.countDocuments();
    if (count === 0) {
      await Job.insertMany(seedJobs);
      console.log('Seeded initial job postings');
    }
  } catch (err) {
    console.error('Error seeding jobs:', err);
  }
};

// Fetch job listings with optional search query & type filter
router.get('/', optionalAuth, async (req, res) => {
  try {
    await seedInitialJobs();

    const { search, type, workplaceType } = req.query;
    let filter = {};

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ title: regex }, { company: regex }, { location: regex }];
    }

    if (type) {
      filter.type = type;
    }

    if (workplaceType) {
      filter.workplaceType = workplaceType;
    }

    const jobs = await Job.find(filter).sort({ createdAt: -1 });

    res.json({ jobs });
  } catch (err) {
    console.error('Fetch jobs error:', err);
    res.status(500).json({ message: 'Server error fetching jobs' });
  }
});

// Fetch my submitted applications
router.get('/my-applications', authMiddleware, async (req, res) => {
  try {
    const jobs = await Job.find({
      'applications.applicant': req.user.id,
    }).select('title company logo location type workplaceType applications.$');

    res.json({ applications: jobs });
  } catch (err) {
    console.error('Fetch my applications error:', err);
    res.status(500).json({ message: 'Server error fetching applications' });
  }
});

// Fetch single job detail
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Job posting not found' });
    }
    res.json({ job });
  } catch (err) {
    console.error('Fetch job detail error:', err);
    res.status(500).json({ message: 'Server error fetching job detail' });
  }
});

// Create a new job posting
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { title, company, location, type, workplaceType, description, requirements, logo } = req.body;

    if (!title || !company || !location || !description) {
      return res.status(400).json({ message: 'Title, company, location, and description are required' });
    }

    const reqArray = Array.isArray(requirements)
      ? requirements
      : (requirements || '').split('\n').map((r) => r.trim()).filter(Boolean);

    const newJob = new Job({
      title: title.trim(),
      company: company.trim(),
      location: location.trim(),
      type: type || 'Internship',
      workplaceType: workplaceType || 'Remote',
      description: description.trim(),
      requirements: reqArray,
      logo: logo || '',
      postedBy: req.user.id,
    });

    await newJob.save();
    res.status(201).json({ job: newJob, message: 'Job posted successfully' });
  } catch (err) {
    console.error('Create job error:', err);
    res.status(500).json({ message: 'Server error creating job posting' });
  }
});

// Apply to a job listing
router.post('/:id/apply', authMiddleware, async (req, res) => {
  try {
    const { resume, coverNote } = req.body;
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: 'Job posting not found' });
    }

    const userId = req.user.id;
    const alreadyApplied = job.applications.some((app) => app.applicant.toString() === userId);

    if (alreadyApplied) {
      return res.status(400).json({ message: 'You have already applied for this job' });
    }

    job.applications.push({
      applicant: userId,
      resume: resume || '',
      coverNote: coverNote || '',
    });

    await job.save();

    res.json({ job, message: 'Application submitted successfully' });
  } catch (err) {
    console.error('Apply job error:', err);
    res.status(500).json({ message: 'Server error submitting application' });
  }
});

module.exports = router;
