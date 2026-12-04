export const defaultSettings = {
  shopName: 'CAR CARE Vandavasi',
  tagline: 'Complete Car Wash, Detailing & Multi-Brand Service Center',
  address: 'Chennai Main Road, Vandavasi, Tiruvannamalai Dt, Tamil Nadu - 604408',
  phone: '+91 98765 43210',
  email: 'care@carcarevandavasi.in',
  gstin: '33AABCC1234D1Z5',
  upiId: 'carcarevandavasi@okaxis',
  invoicePrefix: 'CCV',
  defaultGstEnabled: true,
  defaultGstRate: 18,
  footerNote: 'Thank you for choosing CAR CARE Vandavasi! Drive safe.',
};

export const defaultServices = [
  { name: 'Full Foam Wash & Vacuum', category: 'Wash & Detailing', price: 500, gstRate: 18, unit: 'Service', isActive: true },
  { name: 'Express Body Wash', category: 'Wash & Detailing', price: 300, gstRate: 18, unit: 'Service', isActive: true },
  { name: 'Interior Deep Detailing', category: 'Wash & Detailing', price: 1800, gstRate: 18, unit: 'Service', isActive: true },
  { name: 'Rubbing, Polishing & Wax', category: 'Wash & Detailing', price: 2200, gstRate: 18, unit: 'Service', isActive: true },
  { name: 'Ceramic Coating (9H)', category: 'Wash & Detailing', price: 12000, gstRate: 18, unit: 'Package', isActive: true },
  { name: 'Underbody Anti-Rust Coating', category: 'Wash & Detailing', price: 2500, gstRate: 18, unit: 'Service', isActive: true },
  { name: 'Periodic General Service', category: 'Periodic Service', price: 2499, gstRate: 18, unit: 'Service', isActive: true },
  { name: 'Engine Oil & Filter Change (Synthetic)', category: 'Periodic Service', price: 3200, gstRate: 18, unit: 'Service', isActive: true },
  { name: 'AC Gas Refill & Cooling Check', category: 'Mechanical & AC', price: 1400, gstRate: 18, unit: 'Service', isActive: true },
  { name: 'Brake Pad Replacement (Front)', category: 'Mechanical & AC', price: 1950, gstRate: 18, unit: 'Set', isActive: true },
  { name: '3D Wheel Alignment & Balancing', category: 'Wheel & Tyre', price: 900, gstRate: 18, unit: 'Service', isActive: true },
  { name: 'Nitrogen Tyre Inflation (4 Wheels)', category: 'Wheel & Tyre', price: 200, gstRate: 18, unit: 'Set', isActive: true },
  { name: 'Wiper Blade Pair', category: 'Spare Parts', price: 650, gstRate: 18, unit: 'Pair', isActive: true },
  { name: 'Cabin Air Filter', category: 'Spare Parts', price: 480, gstRate: 18, unit: 'Unit', isActive: true },
];

export const defaultCustomers = [
  {
    name: 'Karthikeyan S',
    phone: '9842156789',
    email: 'karthik.vds@gmail.com',
    address: 'Bazaar Street, Vandavasi',
    vehicles: [
      { vehicleNumber: 'TN 25 AB 4589', make: 'Maruti Suzuki', model: 'Swift VXI', fuelType: 'Petrol', color: 'White' },
    ],
    notes: 'Regular monthly wash customer',
  },
  {
    name: 'Meenakshi Sundaram',
    phone: '9443289012',
    email: '',
    address: 'Gandhi Road, Vandavasi',
    vehicles: [
      { vehicleNumber: 'TN 25 CD 9021', make: 'Hyundai', model: 'Creta SX', fuelType: 'Diesel', color: 'Black' },
    ],
    notes: '',
  },
  {
    name: 'Arjun Prakash',
    phone: '9789012345',
    email: 'arjun.p@yahoo.in',
    address: 'Cheyyar Road, Vandavasi',
    vehicles: [
      { vehicleNumber: 'TN 09 BX 7744', make: 'Tata', model: 'Nexon XZ+', fuelType: 'Petrol', color: 'Blue' },
    ],
    notes: '',
  },
];
