const router = require('express').Router();
const apps = require('../controllers/applicationController');
const upload = require('../middleware/upload');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/mine', authorize('candidate'), apps.myApplications);
router.post('/job/:jobId', authorize('candidate'), upload.single('resume'), apps.apply);
router.get('/job/:jobId', authorize('recruiter'), apps.jobApplicants);
router.patch('/:id/status', authorize('recruiter'), apps.updateStatus);

module.exports = router;
