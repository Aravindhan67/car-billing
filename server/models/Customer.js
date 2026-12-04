import mongoose from 'mongoose';

const vehicleSchema = new mongoose.Schema(
  {
    vehicleNumber: { type: String, required: true, trim: true, uppercase: true },
    make: { type: String, trim: true, default: '' },
    model: { type: String, trim: true, default: '' },
    fuelType: { type: String, trim: true, default: 'Petrol' },
    color: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const customerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true, index: true },
    email: { type: String, trim: true, default: '' },
    address: { type: String, trim: true, default: '' },
    vehicles: { type: [vehicleSchema], default: [] },
    notes: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

export const Customer = mongoose.model('Customer', customerSchema);
