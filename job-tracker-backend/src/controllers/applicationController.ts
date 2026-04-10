import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import Application from '../models/Application';

// @desc    Get all applications for logged-in user
// @route   GET /api/applications
export const getApplications = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const applications = await Application.find({ userId: req.user!.id }).sort({ createdAt: -1 });
    res.status(200).json(applications);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Create a new job application
// @route   POST /api/applications
export const createApplication = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { company, role, status, jdLink, salaryRange, notes, aiExtractedData, aiResumeSuggestions } = req.body;

    const application = await Application.create({
      userId: req.user!.id,
      company,
      role,
      status: status || 'Applied',
      jdLink,
      salaryRange,
      notes,
      aiExtractedData,
      aiResumeSuggestions
    });

    res.status(201).json(application);
  } catch (error) {
    res.status(500).json({ message: 'Failed to create application' });
  }
};

// @desc    Update an application (Used for drag-and-drop status changes)
// @route   PUT /api/applications/:id
export const updateApplication = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const application = await Application.findById(req.params.id);

    if (!application) {
      res.status(404).json({ message: 'Application not found' });
      return;
    }

    // Ensure the application belongs to the logged-in user
    if (application.userId.toString() !== req.user?.id) {
      res.status(401).json({ message: 'Not authorized' });
      return;
    }

    const updatedApplication = await Application.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true } // Returns the updated document
    );

    res.status(200).json(updatedApplication);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update application' });
  }
};

// @desc    Delete an application
// @route   DELETE /api/applications/:id
export const deleteApplication = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const application = await Application.findById(req.params.id);

    if (!application) {
      res.status(404).json({ message: 'Application not found' });
      return;
    }

    if (application.userId.toString() !== req.user?.id) {
      res.status(401).json({ message: 'Not authorized' });
      return;
    }

    await application.deleteOne();
    res.status(200).json({ id: req.params.id, message: 'Application deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete application' });
  }
};