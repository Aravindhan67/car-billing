import mongoose from 'mongoose';

const shopSettingsSchema = new mongoose.Schema(
  {
    shopName: { type: String, default: 'CAR CARE Studio' },
    tagline: { type: String, default: 'Complete Car Wash, Detailing & Multi-Brand Service Center' },
    address: {
      type: String,
      default: 'Main Road, City Center, Tamil Nadu - 600001',
    },
    phone: { type: String, default: '+91 98765 43210' },
    email: { type: String, default: 'care@carcarestudio.in' },
    gstin: { type: String, default: '' },
    upiId: { type: String, default: 'carcarestudio@okaxis' },
    invoicePrefix: { type: String, default: 'CCS' },
    defaultGstEnabled: { type: Boolean, default: true },
    defaultGstRate: { type: Number, default: 18 },
    footerNote: { type: String, default: 'Thank you for choosing CAR CARE Studio! Drive safe.' },
  },
  { timestamps: true }
);

export const ShopSettings = mongoose.model('ShopSettings', shopSettingsSchema);
