import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import db from '../database/index.js';
import { z } from 'zod';

const router = express.Router();

const vendorSchema = z.object({
  name: z.string().min(1),
  contactEmail: z.string().email(),
  contactPhone: z.string().optional(),
  address: z.string(),
  category: z.string(),
  taxId: z.string().optional(),
  website: z.string().url().optional(),
});

// Get all vendors
router.get('/', authenticateToken, (req, res) => {
  const vendors = db.getVendorsByOrg(req.user.organizationId);
  res.json(vendors);
});

// Create vendor
router.post('/', authenticateToken, (req, res) => {
  try {
    const validatedData = vendorSchema.parse(req.body);
    
    const vendor = db.createVendor({
      ...validatedData,
      organizationId: req.user.organizationId,
    });

    res.status(201).json(vendor);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Update vendor rating
router.patch('/:id/rating', authenticateToken, (req, res) => {
  const { rating } = req.body;
  
  if (rating < 0 || rating > 5) {
    return res.status(400).json({ error: 'Rating must be between 0 and 5' });
  }

  const vendor = db.updateVendorRating(req.params.id, rating);
  
  if (!vendor) {
    return res.status(404).json({ error: 'Vendor not found' });
  }

  res.json(vendor);
});

// Get vendor performance
router.get('/:id/performance', authenticateToken, (req, res) => {
  const vendor = db.vendors.find(
    v => v.id === req.params.id && v.organizationId === req.user.organizationId
  );

  if (!vendor) {
    return res.status(404).json({ error: 'Vendor not found' });
  }

  const contracts = db.contracts.filter(c => c.vendorId === vendor.id);
  
  const performance = {
    vendorId: vendor.id,
    vendorName: vendor.name,
    totalContracts: contracts.length,
    activeContracts: contracts.filter(c => c.status === 'active').length,
    totalValue: contracts.reduce((sum, c) => sum + c.value, 0),
    averageContractValue: contracts.length > 0 
      ? contracts.reduce((sum, c) => sum + c.value, 0) / contracts.length 
      : 0,
    rating: vendor.rating,
  };

  res.json(performance);
});

export default router;
