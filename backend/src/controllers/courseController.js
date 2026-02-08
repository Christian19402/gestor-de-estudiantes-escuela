const courseService = require('../services/courseService');

const getAll = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const result = await courseService.getAllCourses(page, limit);
    res.json(result);
  } catch (err) { next(err); }
};

const getById = async (req, res, next) => {
  try {
    const course = await courseService.getCourseById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Curso no encontrado' });
    res.json(course);
  } catch (err) { next(err); }
};

const create = async (req, res, next) => {
  try {
    const course = await courseService.createCourse(req.body);
    res.status(201).json(course);
  } catch (err) { next(err); }
};

const update = async (req, res, next) => {
  try {
    const course = await courseService.updateCourse(req.params.id, req.body);
    res.json(course);
  } catch (err) { next(err); }
};

const remove = async (req, res, next) => {
  try {
    await courseService.deleteCourse(req.params.id);
    res.json({ message: 'Curso eliminado' });
  } catch (err) { next(err); }
};

module.exports = { getAll, getById, create, update, remove };
