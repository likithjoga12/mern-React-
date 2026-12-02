const fs = require('fs');
const path = require('path');
const Application = require('../models/Application');
const Job = require('../models/Job');

const removeFile = (file) => file && fs.unlink(file.path, () => {});

exports.apply = async (req, res, next) => {
  try {
    if (!req.file) {
      res.status(400);
      throw new Error('Upload your resume as PDF or Word');
    }
    const job = await Job.findById(req.params.jobId);
    if (!job || !job.isOpen) {
      removeFile(req.file);
      res.status(404);
      throw new Error('This job is no longer open');
    }
    const application = await Application.create({
      job: job._id,
      candidate: req.user._id,
      resume: `/uploads/${req.file.filename}`,
      coverLetter: req.body.coverLetter,
    });
    res.status(201).json(application);
  } catch (err) {
    removeFile(req.file);
    if (err.code === 11000) {
      res.status(409);
      err.message = 'You already applied to this job';
    }
    next(err);
  }
};

exports.myApplications = async (req, res, next) => {
  try {
    const apps = await Application.find({ candidate: req.user._id })
      .populate({ path: 'job', select: 'title company location type isOpen' })
      .sort('-createdAt');
    res.json(apps);
  } catch (err) {
    next(err);
  }
};

exports.jobApplicants = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) {
      res.status(404);
      throw new Error('Job not found');
    }
    if (job.recruiter.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Only the recruiter who posted this job can see applicants');
    }
    const apps = await Application.find({ job: job._id })
      .populate('candidate', 'name email headline')
      .sort('-createdAt');
    res.json({ job, applications: apps });
  } catch (err) {
    next(err);
  }
};

exports.updateStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const app = await Application.findById(req.params.id).populate('job', 'recruiter');
    if (!app) {
      res.status(404);
      throw new Error('Application not found');
    }
    if (app.job.recruiter.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('You can only update applications for your own jobs');
    }
    if (!Application.schema.path('status').enumValues.includes(status)) {
      res.status(400);
      throw new Error('Invalid status');
    }
    app.status = status;
    await app.save();
    res.json({ _id: app._id, status: app.status });
  } catch (err) {
    next(err);
  }
};
