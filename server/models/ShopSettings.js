import mongoose from 'mongoose';

const shopSettingsSchema = new mongoose.Schema(
  {
    shopName: { type: String, default: 'CAR CARE Vandavasi' },
    tagline: { type: String, default: 'Complete Car Wash, Detailing & Multi-Brand Service Center' },
    address: {
      type: String,
      default: 'Chennai Main Road, Vandavasi, Tiruvannamalai Dt, Tamil Nadu - 604408',
    },
    phone: { type: String, default: '+91 98765 43210' },
    email: { type: String, default: 'care@carcarevandavasi.in' },
    gstin: { type: String, default: '' },
    upiId: { type: String, default: 'carcarevandavasi@okaxis' },
    invoicePrefix: { type: String, default: 'CCV' },
    defaultGstEnabled: { type: Boolean, default: true },
    defaultGstRate: { type: Number, default: 18 },
    footerNote: { type: String, default: 'Thank you for choosing CAR CARE Vandavasi! Drive safe.' },
  },
  { timestamps: true }
);

export const ShopSettings = mongoose.model('ShopSettings', shopSettingsSchema);
