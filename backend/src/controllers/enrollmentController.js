const enrollmentService = require('../services/enrollmentService');

const enroll = async (req, res, next) => {
  try {
    const { studentId, courseId } = req.body;
    const enrollment = await enrollmentService.enrollStudent(studentId, courseId);
    res.status(201).json(enrollment);
  } catch (err) { next(err); }
};

const unenroll = async (req, res, next) => {
  try {
    const { studentId, courseId } = req.params;
    await enrollmentService.unenrollStudent(studentId, courseId);
    res.json({ message: 'Inscripción eliminada' });
  } catch (err) { next(err); }
};

module.exports = { enroll, unenroll };
