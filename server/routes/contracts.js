import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import db from '../database/index.js';
import { z } from 'zod';

const router = express.Router();

// Validation schema
const contractSchema = z.object({
  vendorId: z.string().uuid(),
  title: z.string().min(1),
  value: z.number().positive(),
  currency: z.string().default('USD'),
  startDate: z.string(),
  endDate: z.string(),
  renewalDate: z.string().optional(),
  autoRenew: z.boolean().default(false),
  paymentTerms: z.string(),
  deliverables: z.array(z.string()),
  complianceRequirements: z.array(z.string()).default([]),
  notificationDays: z.number().default(30),
});

// Get all contracts for organization
router.get('/', authenticateToken, (req, res) => {
  const contracts = db.getContractsByOrg(req.user.organizationId);
  res.json(contracts);
});

// Create contract
router.post('/', authenticateToken, (req, res) => {
  try {
    const validatedData = contractSchema.parse(req.body);
    
    const contract = db.createContract({
      ...validatedData,
      organizationId: req.user.organizationId,
      createdBy: req.user.id,
    });

    // Create renewal notification if applicable
    if (contract.renewalDate) {
      db.createNotification({
        userId: req.user.id,
        type: 'renewal_upcoming',
        contractId: contract.id,
        message: `Contract "${contract.title}" renewal due on ${contract.renewalDate}`,
        dueDate: contract.renewalDate,
      });
    }

    res.status(201).json(contract);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Update contract
router.put('/:id', authenticateToken, (req, res) => {
  try {
    const contract = db.updateContract(req.params.id, {
      ...req.body,
      updatedBy: req.user.id,
    });

    if (!contract) {
      return res.status(404).json({ error: 'Contract not found' });
    }

    res.json(contract);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Delete contract
router.delete('/:id', authenticateToken, (req, res) => {
  const contract = db.deleteContract(req.params.id, req.user.id);
  
  if (!contract) {
    return res.status(404).json({ error: 'Contract not found' });
  }

  res.json({ message: 'Contract deleted successfully' });
});

// Get contract by ID
router.get('/:id', authenticateToken, (req, res) => {
  const contract = db.contracts.find(
    c => c.id === req.params.id && c.organizationId === req.user.organizationId
  );

  if (!contract) {
    return res.status(404).json({ error: 'Contract not found' });
  }

  res.json(contract);
});

// Get contracts expiring soon
router.get('/expiring/soon', authenticateToken, (req, res) => {
  const days = parseInt(req.query.days) || 60;
  const threshold = new Date();
  threshold.setDate(threshold.getDate() + days);

  const contracts = db.getContractsByOrg(req.user.organizationId).filter(c => {
    const endDate = new Date(c.endDate);
    return endDate <= threshold && endDate >= new Date();
  });

  res.json(contracts);
});

export default router;
