const router = require('express').Router();
const jobs = require('../controllers/jobController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', jobs.listJobs);
router.get('/mine', protect, authorize('recruiter'), jobs.myJobs);
router.post('/', protect, authorize('recruiter'), jobs.createJob);
router.get('/:id', jobs.getJob);
router.put('/:id', protect, authorize('recruiter'), jobs.updateJob);
router.delete('/:id', protect, authorize('recruiter'), jobs.deleteJob);

module.exports = router;
