import mongoose from 'mongoose';

const serviceItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: [
        'Wash & Detailing',
        'Periodic Service',
        'Mechanical & AC',
        'Wheel & Tyre',
        'Spare Parts',
        'Other',
      ],
      default: 'Wash & Detailing',
    },
    price: { type: Number, required: true, min: 0 },
    gstRate: { type: Number, default: 18, min: 0, max: 28 },
    unit: { type: String, default: 'Service', trim: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const ServiceItem = mongoose.model('ServiceItem', serviceItemSchema);
