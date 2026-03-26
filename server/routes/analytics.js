import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import db from '../database/index.js';
import { differenceInDays, parseISO } from 'date-fns';

const router = express.Router();

// Get dashboard analytics
router.get('/dashboard', authenticateToken, (req, res) => {
  const contracts = db.getContractsByOrg(req.user.organizationId);
  const vendors = db.getVendorsByOrg(req.user.organizationId);

  const now = new Date();
  const expiringIn30Days = contracts.filter(c => {
    const endDate = parseISO(c.endDate);
    const daysUntilExpiry = differenceInDays(endDate, now);
    return daysUntilExpiry >= 0 && daysUntilExpiry <= 30;
  });

  const expiringIn60Days = contracts.filter(c => {
    const endDate = parseISO(c.endDate);
    const daysUntilExpiry = differenceInDays(endDate, now);
    return daysUntilExpiry > 30 && daysUntilExpiry <= 60;
  });

  const totalValue = contracts.reduce((sum, c) => sum + c.value, 0);
  const activeContracts = contracts.filter(c => c.status === 'active');

  const analytics = {
    totalContracts: contracts.length,
    activeContracts: activeContracts.length,
    totalVendors: vendors.length,
    totalContractValue: totalValue,
    expiringIn30Days: expiringIn30Days.length,
    expiringIn60Days: expiringIn60Days.length,
    averageContractValue: contracts.length > 0 ? totalValue / contracts.length : 0,
    contractsByStatus: {
      active: activeContracts.length,
      expired: contracts.filter(c => c.status === 'expired').length,
      pending: contracts.filter(c => c.status === 'pending').length,
    },
  };

  res.json(analytics);
});

// Get spending trends
router.get('/spending-trends', authenticateToken, (req, res) => {
  const contracts = db.getContractsByOrg(req.user.organizationId);
  
  const monthlySpending = contracts.reduce((acc, contract) => {
    const month = new Date(contract.startDate).toISOString().slice(0, 7);
    acc[month] = (acc[month] || 0) + contract.value;
    return acc;
  }, {});

  const trends = Object.entries(monthlySpending).map(([month, amount]) => ({
    month,
    amount,
  })).sort((a, b) => a.month.localeCompare(b.month));

  res.json(trends);
});

// Get vendor analytics
router.get('/vendor-breakdown', authenticateToken, (req, res) => {
  const contracts = db.getContractsByOrg(req.user.organizationId);
  const vendors = db.getVendorsByOrg(req.user.organizationId);

  const vendorBreakdown = vendors.map(vendor => {
    const vendorContracts = contracts.filter(c => c.vendorId === vendor.id);
    const totalValue = vendorContracts.reduce((sum, c) => sum + c.value, 0);

    return {
      vendorId: vendor.id,
      vendorName: vendor.name,
      contractCount: vendorContracts.length,
      totalValue,
      rating: vendor.rating,
    };
  }).sort((a, b) => b.totalValue - a.totalValue);

  res.json(vendorBreakdown);
});

// Get compliance status
router.get('/compliance', authenticateToken, (req, res) => {
  const contracts = db.getContractsByOrg(req.user.organizationId);
  
  const totalRequirements = contracts.reduce(
    (sum, c) => sum + (c.complianceRequirements?.length || 0), 
    0
  );

  const complianceData = {
    totalContracts: contracts.length,
    totalComplianceRequirements: totalRequirements,
    contractsWithCompliance: contracts.filter(
      c => c.complianceRequirements && c.complianceRequirements.length > 0
    ).length,
    averageRequirementsPerContract: contracts.length > 0 
      ? totalRequirements / contracts.length 
      : 0,
  };

  res.json(complianceData);
});

export default router;
