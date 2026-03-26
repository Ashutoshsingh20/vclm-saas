import { v4 as uuidv4 } from 'uuid';

// In-memory database (production would use PostgreSQL/MongoDB)
class Database {
  constructor() {
    this.users = [];
    this.contracts = [];
    this.vendors = [];
    this.organizations = [];
    this.notifications = [];
    this.auditLogs = [];
  }

  // User operations
  createUser(userData) {
    const user = {
      id: uuidv4(),
      ...userData,
      createdAt: new Date().toISOString(),
    };
    this.users.push(user);
    return user;
  }

  getUserByEmail(email) {
    return this.users.find(u => u.email === email);
  }

  getUserById(id) {
    return this.users.find(u => u.id === id);
  }

  // Contract operations
  createContract(contractData) {
    const contract = {
      id: uuidv4(),
      ...contractData,
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.contracts.push(contract);
    this.logAudit('contract_created', contract.id, contractData.createdBy);
    return contract;
  }

  getContractsByOrg(orgId) {
    return this.contracts.filter(c => c.organizationId === orgId);
  }

  updateContract(id, updates) {
    const index = this.contracts.findIndex(c => c.id === id);
    if (index !== -1) {
      this.contracts[index] = {
        ...this.contracts[index],
        ...updates,
        updatedAt: new Date().toISOString(),
      };
      this.logAudit('contract_updated', id, updates.updatedBy);
      return this.contracts[index];
    }
    return null;
  }

  deleteContract(id, userId) {
    const index = this.contracts.findIndex(c => c.id === id);
    if (index !== -1) {
      const contract = this.contracts.splice(index, 1)[0];
      this.logAudit('contract_deleted', id, userId);
      return contract;
    }
    return null;
  }

  // Vendor operations
  createVendor(vendorData) {
    const vendor = {
      id: uuidv4(),
      ...vendorData,
      rating: 0,
      totalContracts: 0,
      createdAt: new Date().toISOString(),
    };
    this.vendors.push(vendor);
    return vendor;
  }

  getVendorsByOrg(orgId) {
    return this.vendors.filter(v => v.organizationId === orgId);
  }

  updateVendorRating(vendorId, rating) {
    const vendor = this.vendors.find(v => v.id === vendorId);
    if (vendor) {
      vendor.rating = rating;
      return vendor;
    }
    return null;
  }

  // Notification operations
  createNotification(notificationData) {
    const notification = {
      id: uuidv4(),
      ...notificationData,
      read: false,
      createdAt: new Date().toISOString(),
    };
    this.notifications.push(notification);
    return notification;
  }

  getNotificationsByUser(userId) {
    return this.notifications.filter(n => n.userId === userId);
  }

  markNotificationRead(id) {
    const notification = this.notifications.find(n => n.id === id);
    if (notification) {
      notification.read = true;
      return notification;
    }
    return null;
  }

  // Audit logging
  logAudit(action, resourceId, userId) {
    this.auditLogs.push({
      id: uuidv4(),
      action,
      resourceId,
      userId,
      timestamp: new Date().toISOString(),
    });
  }

  getAuditLogs(orgId, limit = 100) {
    return this.auditLogs.slice(-limit);
  }
}

export default new Database();
