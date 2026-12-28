const express = require('express');
const Project = require('../models/Project');

const router = express.Router();

function isValidUrl(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

// GET /api/projects - list all projects (with optional ?search=)
router.get('/', async (req, res) => {
  try {
    const { search } = req.query;
    const filter = search
      ? {
          $or: [
            { title: { $regex: search, $options: 'i' } },
            { description: { $regex: search, $options: 'i' } },
            { techStack: { $regex: search, $options: 'i' } },
          ],
        }
      : {};

    const projects = await Project.find(filter).sort({ createdAt: -1 });
    res.json(projects);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch projects', error: err.message });
  }
});

// POST /api/projects - add a new project link
router.post('/', async (req, res) => {
  try {
    const { title, description, githubUrl, deployUrl, techStack, status } = req.body;

    if (!title || !githubUrl || !deployUrl) {
      return res
        .status(400)
        .json({ message: 'Title, GitHub URL, and Deploy URL are required.' });
    }

    if (!isValidUrl(githubUrl) || !isValidUrl(deployUrl)) {
      return res
        .status(400)
        .json({ message: 'Please enter valid URLs starting with http:// or https://' });
    }

    const project = await Project.create({
      title,
      description,
      githubUrl,
      deployUrl,
      techStack,
      status,
    });

    res.status(201).json(project);
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to create project' });
  }
});

// PUT /api/projects/:id - update an existing project
router.put('/:id', async (req, res) => {
  try {
    const { title, description, githubUrl, deployUrl, techStack, status } = req.body;

    if (githubUrl && !isValidUrl(githubUrl)) {
      return res.status(400).json({ message: 'Invalid GitHub URL.' });
    }
    if (deployUrl && !isValidUrl(deployUrl)) {
      return res.status(400).json({ message: 'Invalid Deploy URL.' });
    }

    const updated = await Project.findByIdAndUpdate(
      req.params.id,
      { title, description, githubUrl, deployUrl, techStack, status },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to update project' });
  }
});

// DELETE /api/projects/:id - delete a project
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Project.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Project not found.' });
    }
    res.json({ message: 'Project deleted successfully.' });
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to delete project' });
  }
});

module.exports = router;
