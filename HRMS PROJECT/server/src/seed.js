import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { User, Employee, Department } from './models.js';

await mongoose.connect(process.env.MONGO_URI);
const adminEmail = 'admin@hrms.com';
let admin = await User.findOne({ email: adminEmail });
if (!admin) {
  admin = await User.create({ name: 'Aarav Sharma', email: adminEmail, password: await bcrypt.hash('Admin@123', 12), role: 'Admin' });
  console.log('Created demo admin.');
} else console.log('Demo admin already exists; left unchanged.');

const departments = [];
for (const data of [
  { name: 'Engineering', description: 'Product and technology' },
  { name: 'Human Resources', description: 'People operations' },
  { name: 'Design', description: 'Brand and product design' },
  { name: 'Marketing', description: 'Growth and communications' }
]) {
  let d = await Department.findOne({ name: data.name });
  if (!d) d = await Department.create(data);
  departments.push(d);
}
const samples = [
  ['EMP001', 'Aarav Sharma', 'aarav@hrms.com', 'Engineering', 'Software Engineer', 65000],
  ['EMP002', 'Meera Kapoor', 'meera@hrms.com', 'Human Resources', 'HR Executive', 52000],
  ['EMP003', 'Rohan Verma', 'rohan@hrms.com', 'Design', 'UI Designer', 58000],
  ['EMP004', 'Isha Gupta', 'isha@hrms.com', 'Marketing', 'Marketing Associate', 48000]
];
for (const [employeeId, name, email, dep, designation, salary] of samples) {
  const employee = await Employee.findOneAndUpdate({ employeeId }, {
    employeeId, name, email, department: departments.find(d => d.name === dep)._id, designation, salary, status: 'Active'
  }, { upsert: true, new: true, setDefaultsOnInsert: true });
  if (employeeId === 'EMP001') {
    await User.updateOne({ _id: admin._id }, { employeeId });
  }
}
console.log('Seed complete. Login: admin@hrms.com / Admin@123');
await mongoose.disconnect();
