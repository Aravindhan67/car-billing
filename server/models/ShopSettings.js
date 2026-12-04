import mongoose from 'mongoose';

const shopSettingsSchema = new mongoose.Schema(
  {
    shopName: { type: String, default: 'CAR DECORS' },
    tagline: { type: String, default: 'Complete Car Decors, Detailing & Multi-Brand Accessories' },
    address: {
      type: String,
      default: 'Main Road, City Center, Tamil Nadu - 600001',
    },
    phone: { type: String, default: '+91 98765 43210' },
    email: { type: String, default: 'care@cardecors.in' },
    gstin: { type: String, default: '' },
    upiId: { type: String, default: 'cardecors@okaxis' },
    invoicePrefix: { type: String, default: 'CD' },
    defaultGstEnabled: { type: Boolean, default: true },
    defaultGstRate: { type: Number, default: 18 },
    footerNote: { type: String, default: 'Thank you for choosing CAR DECORS! Drive safe.' },
  },
  { timestamps: true }
);

export const ShopSettings = mongoose.model('ShopSettings', shopSettingsSchema);
