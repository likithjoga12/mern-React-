const Job = require('../models/Job');
const Application = require('../models/Application');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

exports.listJobs = async (req, res, next) => {
  try {
    const { q, location, type, page = 1, limit = 9 } = req.query;
    const filter = { isOpen: true };
    if (q) {
      const rx = new RegExp(escapeRegex(q), 'i');
      filter.$or = [{ title: rx }, { company: rx }, { skills: rx }];
    }
    if (location) filter.location = new RegExp(escapeRegex(location), 'i');
    if (type) filter.type = type;

    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const perPage = Math.min(parseInt(limit, 10) || 9, 50);

    const [jobs, total] = await Promise.all([
      Job.find(filter)
        .populate('recruiter', 'name companyName')
        .sort('-createdAt')
        .skip((pageNum - 1) * perPage)
        .limit(perPage),
      Job.countDocuments(filter),
    ]);

    res.json({ jobs, total, pages: Math.ceil(total / perPage), page: pageNum });
  } catch (err) {
    next(err);
  }
};

exports.getJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id).populate('recruiter', 'name companyName');
    if (!job) {
      res.status(404);
      throw new Error('Job not found');
    }
    res.json(job);
  } catch (err) {
    next(err);
  }
};

exports.createJob = async (req, res, next) => {
  try {
    const { title, location, type, salary, description, skills } = req.body;
    const job = await Job.create({
      title,
      location,
      type,
      salary,
      description,
      company: req.user.companyName,
      skills: Array.isArray(skills)
        ? skills
        : String(skills || '').split(',').map((s) => s.trim()).filter(Boolean),
      recruiter: req.user._id,
    });
    res.status(201).json(job);
  } catch (err) {
    next(err);
  }
};

const ownJob = async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) {
    res.status(404);
    throw new Error('Job not found');
  }
  if (job.recruiter.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('You can only change your own jobs');
  }
  return job;
};

exports.updateJob = async (req, res, next) => {
  try {
    const job = await ownJob(req, res);
    ['title', 'location', 'type', 'salary', 'description', 'isOpen'].forEach((k) => {
      if (req.body[k] !== undefined) job[k] = req.body[k];
    });
    if (req.body.skills !== undefined) {
      job.skills = Array.isArray(req.body.skills)
        ? req.body.skills
        : String(req.body.skills).split(',').map((s) => s.trim()).filter(Boolean);
    }
    await job.save();
    res.json(job);
  } catch (err) {
    next(err);
  }
};

exports.deleteJob = async (req, res, next) => {
  try {
    const job = await ownJob(req, res);
    await Application.deleteMany({ job: job._id });
    await job.deleteOne();
    res.json({ message: 'Job deleted' });
  } catch (err) {
    next(err);
  }
};

exports.myJobs = async (req, res, next) => {
  try {
    const jobs = await Job.find({ recruiter: req.user._id }).sort('-createdAt').lean();
    const counts = await Application.aggregate([
      { $match: { job: { $in: jobs.map((j) => j._id) } } },
      { $group: { _id: '$job', count: { $sum: 1 } } },
    ]);
    const map = Object.fromEntries(counts.map((c) => [c._id.toString(), c.count]));
    res.json(jobs.map((j) => ({ ...j, applicantCount: map[j._id.toString()] || 0 })));
  } catch (err) {
    next(err);
  }
};
