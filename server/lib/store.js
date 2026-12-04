import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { isMongoConnected } from '../config/db.js';
import { Customer } from '../models/Customer.js';
import { ServiceItem } from '../models/ServiceItem.js';
import { Invoice } from '../models/Invoice.js';
import { ShopSettings } from '../models/ShopSettings.js';
import { defaultCustomers, defaultServices, defaultSettings } from '../data/seedData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const STORE_PATH = path.resolve(__dirname, '../data/store.json');

function genId() {
  return crypto.randomBytes(12).toString('hex');
}

function readJsonStore() {
  if (!fs.existsSync(STORE_PATH)) {
    const now = new Date().toISOString();
    const seededCustomers = defaultCustomers.map((c) => ({ ...c, _id: genId(), createdAt: now, updatedAt: now }));
    const seededServices = defaultServices.map((s) => ({ ...s, _id: genId(), createdAt: now, updatedAt: now }));
    const sampleInvoice = {
      _id: genId(),
      invoiceNumber: 'CCV-2026-0001',
      invoiceDate: now,
      customerId: seededCustomers[0]._id,
      customerName: seededCustomers[0].name,
      customerPhone: seededCustomers[0].phone,
      customerAddress: seededCustomers[0].address,
      vehicleNumber: seededCustomers[0].vehicles[0].vehicleNumber,
      vehicleModel: `${seededCustomers[0].vehicles[0].make} ${seededCustomers[0].vehicles[0].model}`,
      odometerKm: '42,150',
      items: [
        {
          serviceId: seededServices[0]._id,
          name: seededServices[0].name,
          category: seededServices[0].category,
          qty: 1,
          unitPrice: 500,
          gstRate: 18,
          lineTotal: 500,
        },
        {
          serviceId: seededServices[10]._id,
          name: seededServices[10].name,
          category: seededServices[10].category,
          qty: 1,
          unitPrice: 900,
          gstRate: 18,
          lineTotal: 900,
        },
      ],
      subtotal: 1400,
      discountType: 'flat',
      discountValue: 0,
      discountAmount: 0,
      gstEnabled: true,
      cgstAmount: 126,
      sgstAmount: 126,
      totalTax: 252,
      grandTotal: 1652,
      paidAmount: 1652,
      balanceAmount: 0,
      paymentMethod: 'UPI / GPay',
      paymentStatus: 'Paid',
      notes: 'All tyres pressure checked.',
      createdAt: now,
      updatedAt: now,
    };

    const initial = {
      settings: { ...defaultSettings, _id: genId() },
      customers: seededCustomers,
      services: seededServices,
      invoices: [sampleInvoice],
    };
    fs.mkdirSync(path.dirname(STORE_PATH), { recursive: true });
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  return JSON.parse(fs.readFileSync(STORE_PATH, 'utf8'));
}

function writeJsonStore(data) {
  fs.mkdirSync(path.dirname(STORE_PATH), { recursive: true });
  fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), 'utf8');
}

export async function ensureSeeded() {
  if (!isMongoConnected()) {
    readJsonStore();
    return;
  }
  const settingsCount = await ShopSettings.countDocuments();
  if (settingsCount === 0) {
    await ShopSettings.create(defaultSettings);
  }
  const servicesCount = await ServiceItem.countDocuments();
  if (servicesCount === 0) {
    await ServiceItem.insertMany(defaultServices);
  }
  const customersCount = await Customer.countDocuments();
  if (customersCount === 0) {
    const insertedCustomers = await Customer.insertMany(defaultCustomers);
    const allServices = await ServiceItem.find().limit(2);
    if (insertedCustomers.length > 0 && allServices.length > 0) {
      await Invoice.create({
        invoiceNumber: 'CCV-2026-0001',
        invoiceDate: new Date(),
        customerId: String(insertedCustomers[0]._id),
        customerName: insertedCustomers[0].name,
        customerPhone: insertedCustomers[0].phone,
        customerAddress: insertedCustomers[0].address,
        vehicleNumber: insertedCustomers[0].vehicles[0].vehicleNumber,
        vehicleModel: `${insertedCustomers[0].vehicles[0].make} ${insertedCustomers[0].vehicles[0].model}`,
        odometerKm: '42,150',
        items: [
          {
            serviceId: String(allServices[0]._id),
            name: allServices[0].name,
            category: allServices[0].category,
            qty: 1,
            unitPrice: allServices[0].price,
            gstRate: allServices[0].gstRate,
            lineTotal: allServices[0].price,
          },
        ],
        subtotal: allServices[0].price,
        discountType: 'flat',
        discountValue: 0,
        discountAmount: 0,
        gstEnabled: true,
        cgstAmount: Math.round(allServices[0].price * 0.09),
        sgstAmount: Math.round(allServices[0].price * 0.09),
        totalTax: Math.round(allServices[0].price * 0.18),
        grandTotal: Math.round(allServices[0].price * 1.18),
        paidAmount: Math.round(allServices[0].price * 1.18),
        balanceAmount: 0,
        paymentMethod: 'UPI / GPay',
        paymentStatus: 'Paid',
        notes: 'Sample initial invoice',
      });
    }
  }
}

export const store = {
  // --- SETTINGS ---
  async getSettings() {
    if (isMongoConnected()) {
      let doc = await ShopSettings.findOne().lean();
      if (!doc) doc = (await ShopSettings.create(defaultSettings)).toObject();
      return doc;
    }
    return readJsonStore().settings;
  },

  async updateSettings(payload) {
    if (isMongoConnected()) {
      const existing = await ShopSettings.findOne();
      if (!existing) return (await ShopSettings.create(payload)).toObject();
      Object.assign(existing, payload);
      await existing.save();
      return existing.toObject();
    }
    const data = readJsonStore();
    data.settings = { ...data.settings, ...payload, updatedAt: new Date().toISOString() };
    writeJsonStore(data);
    return data.settings;
  },

  // --- SERVICES ---
  async listServices(activeOnly = false) {
    if (isMongoConnected()) {
      const filter = activeOnly ? { isActive: true } : {};
      return ServiceItem.find(filter).sort({ category: 1, name: 1 }).lean();
    }
    const items = readJsonStore().services;
    const filtered = activeOnly ? items.filter((s) => s.isActive !== false) : items;
    return filtered.sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name));
  },

  async createService(payload) {
    if (isMongoConnected()) {
      return (await ServiceItem.create(payload)).toObject();
    }
    const data = readJsonStore();
    const now = new Date().toISOString();
    const item = { ...payload, _id: genId(), isActive: payload.isActive ?? true, createdAt: now, updatedAt: now };
    data.services.push(item);
    writeJsonStore(data);
    return item;
  },

  async updateService(id, payload) {
    if (isMongoConnected()) {
      return ServiceItem.findByIdAndUpdate(id, payload, { new: true }).lean();
    }
    const data = readJsonStore();
    const idx = data.services.findIndex((s) => s._id === id);
    if (idx === -1) return null;
    data.services[idx] = { ...data.services[idx], ...payload, updatedAt: new Date().toISOString() };
    writeJsonStore(data);
    return data.services[idx];
  },

  async deleteService(id) {
    if (isMongoConnected()) {
      return ServiceItem.findByIdAndDelete(id).lean();
    }
    const data = readJsonStore();
    const idx = data.services.findIndex((s) => s._id === id);
    if (idx === -1) return null;
    const [removed] = data.services.splice(idx, 1);
    writeJsonStore(data);
    return removed;
  },

  // --- CUSTOMERS ---
  async listCustomers(q = '') {
    const query = q.trim().toLowerCase();
    if (isMongoConnected()) {
      if (!query) return Customer.find().sort({ updatedAt: -1 }).lean();
      const regex = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      return Customer.find({
        $or: [
          { name: regex },
          { phone: regex },
          { 'vehicles.vehicleNumber': regex },
          { 'vehicles.model': regex },
        ],
      })
        .sort({ updatedAt: -1 })
        .lean();
    }
    const customers = readJsonStore().customers;
    const filtered = !query
      ? customers
      : customers.filter(
          (c) =>
            c.name.toLowerCase().includes(query) ||
            c.phone.toLowerCase().includes(query) ||
            (c.vehicles || []).some(
              (v) =>
                v.vehicleNumber.toLowerCase().includes(query) ||
                (v.model || '').toLowerCase().includes(query)
            )
        );
    return filtered.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  },

  async createCustomer(payload) {
    if (isMongoConnected()) {
      return (await Customer.create(payload)).toObject();
    }
    const data = readJsonStore();
    const now = new Date().toISOString();
    const customer = { vehicles: [], ...payload, _id: genId(), createdAt: now, updatedAt: now };
    data.customers.push(customer);
    writeJsonStore(data);
    return customer;
  },

  async updateCustomer(id, payload) {
    if (isMongoConnected()) {
      return Customer.findByIdAndUpdate(id, payload, { new: true }).lean();
    }
    const data = readJsonStore();
    const idx = data.customers.findIndex((c) => c._id === id);
    if (idx === -1) return null;
    data.customers[idx] = { ...data.customers[idx], ...payload, updatedAt: new Date().toISOString() };
    writeJsonStore(data);
    return data.customers[idx];
  },

  async upsertCustomerFromBilling({ customerId, name, phone, address, vehicleNumber, vehicleModel }) {
    const cleanPhone = (phone || '').trim();
    const cleanReg = (vehicleNumber || '').trim().toUpperCase();
    if (!cleanPhone) return null;

    if (isMongoConnected()) {
      let customer = customerId ? await Customer.findById(customerId) : await Customer.findOne({ phone: cleanPhone });
      if (!customer) {
        customer = await Customer.create({
          name,
          phone: cleanPhone,
          address: address || '',
          vehicles: cleanReg ? [{ vehicleNumber: cleanReg, model: vehicleModel || '' }] : [],
        });
      } else {
        if (name) customer.name = name;
        if (address) customer.address = address;
        if (cleanReg) {
          const exists = customer.vehicles.some((v) => v.vehicleNumber.toUpperCase() === cleanReg);
          if (!exists) {
            customer.vehicles.push({ vehicleNumber: cleanReg, model: vehicleModel || '' });
          }
        }
        await customer.save();
      }
      return customer.toObject();
    }

    const data = readJsonStore();
    const now = new Date().toISOString();
    let customer = data.customers.find((c) => (customerId && c._id === customerId) || c.phone === cleanPhone);
    if (!customer) {
      customer = {
        _id: genId(),
        name,
        phone: cleanPhone,
        email: '',
        address: address || '',
        vehicles: cleanReg ? [{ vehicleNumber: cleanReg, make: '', model: vehicleModel || '', fuelType: 'Petrol', color: '' }] : [],
        notes: '',
        createdAt: now,
        updatedAt: now,
      };
      data.customers.push(customer);
    } else {
      if (name) customer.name = name;
      if (address) customer.address = address;
      if (cleanReg && !(customer.vehicles || []).some((v) => v.vehicleNumber.toUpperCase() === cleanReg)) {
        customer.vehicles = customer.vehicles || [];
        customer.vehicles.push({ vehicleNumber: cleanReg, make: '', model: vehicleModel || '', fuelType: 'Petrol', color: '' });
      }
      customer.updatedAt = now;
    }
    writeJsonStore(data);
    return customer;
  },

  async deleteCustomer(id) {
    if (isMongoConnected()) {
      return Customer.findByIdAndDelete(id).lean();
    }
    const data = readJsonStore();
    const idx = data.customers.findIndex((c) => c._id === id);
    if (idx === -1) return null;
    const [removed] = data.customers.splice(idx, 1);
    writeJsonStore(data);
    return removed;
  },

  // --- INVOICES ---
  async listInvoices({ q = '', status = '' } = {}) {
    const query = q.trim().toLowerCase();
    if (isMongoConnected()) {
      const filter = {};
      if (status && status !== 'All') filter.paymentStatus = status;
      if (query) {
        const regex = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        filter.$or = [
          { invoiceNumber: regex },
          { customerName: regex },
          { customerPhone: regex },
          { vehicleNumber: regex },
        ];
      }
      return Invoice.find(filter).sort({ invoiceDate: -1, createdAt: -1 }).lean();
    }
    let invoices = readJsonStore().invoices;
    if (status && status !== 'All') {
      invoices = invoices.filter((i) => i.paymentStatus === status);
    }
    if (query) {
      invoices = invoices.filter(
        (i) =>
          i.invoiceNumber.toLowerCase().includes(query) ||
          i.customerName.toLowerCase().includes(query) ||
          i.customerPhone.toLowerCase().includes(query) ||
          i.vehicleNumber.toLowerCase().includes(query)
      );
    }
    return invoices.sort((a, b) => new Date(b.invoiceDate) - new Date(a.invoiceDate));
  },

  async getInvoice(id) {
    if (isMongoConnected()) {
      return Invoice.findById(id).lean();
    }
    return readJsonStore().invoices.find((i) => i._id === id) || null;
  },

  async getNextInvoiceNumber(prefix = 'CCV') {
    const year = new Date().getFullYear();
    const pattern = `${prefix}-${year}-`;
    if (isMongoConnected()) {
      const latest = await Invoice.findOne({ invoiceNumber: new RegExp(`^${pattern}`) })
        .sort({ createdAt: -1 })
        .lean();
      if (!latest) return `${pattern}0001`;
      const lastSeq = parseInt(latest.invoiceNumber.split('-').pop(), 10) || 0;
      return `${pattern}${String(lastSeq + 1).padStart(4, '0')}`;
    }
    const invoices = readJsonStore().invoices.filter((i) => i.invoiceNumber.startsWith(pattern));
    const maxSeq = invoices.reduce((max, inv) => {
      const num = parseInt(inv.invoiceNumber.split('-').pop(), 10) || 0;
      return Math.max(max, num);
    }, 0);
    return `${pattern}${String(maxSeq + 1).padStart(4, '0')}`;
  },

  async createInvoice(payload) {
    if (isMongoConnected()) {
      return (await Invoice.create(payload)).toObject();
    }
    const data = readJsonStore();
    const now = new Date().toISOString();
    const invoice = { ...payload, _id: genId(), invoiceDate: payload.invoiceDate || now, createdAt: now, updatedAt: now };
    data.invoices.unshift(invoice);
    writeJsonStore(data);
    return invoice;
  },

  async updateInvoice(id, payload) {
    if (isMongoConnected()) {
      return Invoice.findByIdAndUpdate(id, payload, { new: true }).lean();
    }
    const data = readJsonStore();
    const idx = data.invoices.findIndex((i) => i._id === id);
    if (idx === -1) return null;
    data.invoices[idx] = { ...data.invoices[idx], ...payload, updatedAt: new Date().toISOString() };
    writeJsonStore(data);
    return data.invoices[idx];
  },

  async deleteInvoice(id) {
    if (isMongoConnected()) {
      return Invoice.findByIdAndDelete(id).lean();
    }
    const data = readJsonStore();
    const idx = data.invoices.findIndex((i) => i._id === id);
    if (idx === -1) return null;
    const [removed] = data.invoices.splice(idx, 1);
    writeJsonStore(data);
    return removed;
  },
};
