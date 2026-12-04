import mongoose from 'mongoose';

const invoiceItemSchema = new mongoose.Schema(
  {
    serviceId: { type: String, default: '' },
    name: { type: String, required: true, trim: true },
    category: { type: String, default: 'Service' },
    qty: { type: Number, required: true, min: 1, default: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
    gstRate: { type: Number, default: 18, min: 0 },
    lineTotal: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const invoiceSchema = new mongoose.Schema(
  {
    invoiceNumber: { type: String, required: true, unique: true, trim: true },
    invoiceDate: { type: Date, default: Date.now },
    customerId: { type: String, default: '' },
    customerName: { type: String, required: true, trim: true },
    customerPhone: { type: String, required: true, trim: true },
    customerAddress: { type: String, trim: true, default: '' },
    vehicleNumber: { type: String, required: true, trim: true, uppercase: true },
    vehicleModel: { type: String, trim: true, default: '' },
    odometerKm: { type: String, trim: true, default: '' },
    items: { type: [invoiceItemSchema], required: true },
    subtotal: { type: Number, required: true, min: 0 },
    discountType: { type: String, enum: ['flat', 'percent'], default: 'flat' },
    discountValue: { type: Number, default: 0, min: 0 },
    discountAmount: { type: Number, default: 0, min: 0 },
    gstEnabled: { type: Boolean, default: true },
    cgstAmount: { type: Number, default: 0, min: 0 },
    sgstAmount: { type: Number, default: 0, min: 0 },
    totalTax: { type: Number, default: 0, min: 0 },
    grandTotal: { type: Number, required: true, min: 0 },
    paidAmount: { type: Number, default: 0, min: 0 },
    balanceAmount: { type: Number, default: 0, min: 0 },
    paymentMethod: {
      type: String,
      enum: ['Cash', 'UPI / GPay', 'Card', 'Bank Transfer', 'Credit'],
      default: 'UPI / GPay',
    },
    paymentStatus: {
      type: String,
      enum: ['Paid', 'Pending', 'Partial'],
      default: 'Paid',
    },
    notes: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

export const Invoice = mongoose.model('Invoice', invoiceSchema);
