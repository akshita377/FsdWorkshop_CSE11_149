import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User, Employee, Department, Attendance, Leave, Payroll } from './models.js';
import { protect, allow, asyncHandler } from './middleware.js';

const router = Router();
const tokenFor = (user) => jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });
const safeUser = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role, employeeId: u.employeeId });

router.post('/auth/register', asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password || password.length < 6)
    return res.status(400).json({ message: 'Name, email and a password of at least 6 characters are required.' });
  if (await User.findOne({ email })) return res.status(409).json({ message: 'Email is already registered.' });
  const user = await User.create({ name, email, password: await bcrypt.hash(password, 12), role: 'Employee' });
  res.status(201).json({ token: tokenFor(user), user: safeUser(user) });
}));

router.post('/auth/login', asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: String(req.body.email || '').toLowerCase() });
  if (!user || !(await bcrypt.compare(req.body.password || '', user.password)))
    return res.status(401).json({ message: 'Incorrect email or password.' });
  res.json({ token: tokenFor(user), user: safeUser(user) });
}));
router.get('/auth/me', protect, (req, res) => res.json({ user: safeUser(req.user) }));

router.use(protect);

router.get('/dashboard', asyncHandler(async (req, res) => {
  const [employees, departments, pendingLeaves, presentToday] = await Promise.all([
    Employee.countDocuments(), Department.countDocuments(), Leave.countDocuments({ status: 'Pending' }),
    Attendance.countDocuments({ date: new Date().toISOString().slice(0, 10) })
  ]);
  res.json({ employees, departments, pendingLeaves, presentToday });
}));

router.get('/employees', asyncHandler(async (req, res) => {
  const q = String(req.query.q || '');
  const filter = q ? { $or: [{ name: new RegExp(q, 'i') }, { email: new RegExp(q, 'i') }, { employeeId: new RegExp(q, 'i') }] } : {};
  const rows = await Employee.find(filter).populate('department', 'name').sort({ createdAt: -1 });
  res.json(rows);
}));
router.post('/employees', allow('Admin', 'HR'), asyncHandler(async (req, res) => {
  const employee = await Employee.create(req.body);
  res.status(201).json(employee);
}));
router.put('/employees/:id', allow('Admin', 'HR'), asyncHandler(async (req, res) => {
  const employee = await Employee.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).populate('department', 'name');
  if (!employee) return res.status(404).json({ message: 'Employee not found.' });
  res.json(employee);
}));
router.delete('/employees/:id', allow('Admin'), asyncHandler(async (req, res) => {
  const employee = await Employee.findByIdAndDelete(req.params.id);
  if (!employee) return res.status(404).json({ message: 'Employee not found.' });
  res.json({ message: 'Employee deleted.' });
}));

router.get('/departments', asyncHandler(async (_req, res) => res.json(await Department.find().sort({ name: 1 }))));
router.post('/departments', allow('Admin', 'HR'), asyncHandler(async (req, res) => {
  res.status(201).json(await Department.create(req.body));
}));

async function currentEmployee(req) {
  let employee = req.user.employeeId ? await Employee.findOne({ employeeId: req.user.employeeId }) : null;
  if (!employee) employee = await Employee.findOne({ email: req.user.email });
  return employee;
}
router.post('/attendance/checkin', asyncHandler(async (req, res) => {
  const employee = await currentEmployee(req);
  if (!employee) return res.status(400).json({ message: 'Your account is not linked to an employee record. Ask HR to add your employee email.' });
  const date = new Date().toISOString().slice(0, 10);
  const row = await Attendance.findOneAndUpdate(
    { employee: employee._id, date },
    { $setOnInsert: { employee: employee._id, date, checkIn: new Date(), status: 'Present' } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  if (row.checkOut) return res.status(400).json({ message: 'You have already checked out today.' });
  if (row.checkIn && row.createdAt && row.createdAt < new Date(Date.now() - 60000)) return res.json(row);
  res.json(row);
}));
router.post('/attendance/checkout', asyncHandler(async (req, res) => {
  const employee = await currentEmployee(req);
  if (!employee) return res.status(400).json({ message: 'Your account is not linked to an employee record.' });
  const date = new Date().toISOString().slice(0, 10);
  const row = await Attendance.findOne({ employee: employee._id, date });
  if (!row || !row.checkIn) return res.status(400).json({ message: 'Check in before checking out.' });
  if (row.checkOut) return res.status(400).json({ message: 'You have already checked out.' });
  row.checkOut = new Date();
  row.hours = Math.max(0, Number(((row.checkOut - row.checkIn) / 3600000).toFixed(2)));
  await row.save();
  res.json(row);
}));
router.get('/attendance', asyncHandler(async (req, res) => {
  const employee = await currentEmployee(req);
  const filter = ['Admin', 'HR'].includes(req.user.role) ? {} : { employee: employee?._id };
  res.json(await Attendance.find(filter).populate('employee', 'name employeeId').sort({ date: -1 }).limit(150));
}));

router.post('/leaves', asyncHandler(async (req, res) => {
  const employee = await currentEmployee(req);
  if (!employee) return res.status(400).json({ message: 'Your account is not linked to an employee record.' });
  const { type, fromDate, toDate, reason } = req.body;
  const start = new Date(fromDate), end = new Date(toDate);
  if (!fromDate || !toDate || Number.isNaN(+start) || Number.isNaN(+end) || end < start)
    return res.status(400).json({ message: 'Please provide a valid leave date range.' });
  const days = Math.floor((end - start) / 86400000) + 1;
  res.status(201).json(await Leave.create({ employee: employee._id, type, fromDate: start, toDate: end, days, reason }));
}));
router.get('/leaves', asyncHandler(async (req, res) => {
  const employee = await currentEmployee(req);
  const filter = ['Admin', 'HR'].includes(req.user.role) ? {} : { employee: employee?._id };
  res.json(await Leave.find(filter).populate('employee', 'name employeeId').sort({ createdAt: -1 }));
}));
router.patch('/leaves/:id/status', allow('Admin', 'HR'), asyncHandler(async (req, res) => {
  if (!['Approved', 'Rejected'].includes(req.body.status)) return res.status(400).json({ message: 'Status must be Approved or Rejected.' });
  const leave = await Leave.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true }).populate('employee', 'name employeeId');
  if (!leave) return res.status(404).json({ message: 'Leave request not found.' });
  res.json(leave);
}));

router.get('/payroll', allow('Admin', 'HR'), asyncHandler(async (_req, res) => {
  res.json(await Payroll.find().populate('employee', 'name employeeId').sort({ createdAt: -1 }));
}));
router.post('/payroll', allow('Admin', 'HR'), asyncHandler(async (req, res) => {
  const { employee, month, basic, allowances = 0, deductions = 0 } = req.body;
  const netSalary = Number(basic) + Number(allowances) - Number(deductions);
  if (!employee || !month || Number(basic) < 0 || netSalary < 0) return res.status(400).json({ message: 'Enter valid payroll details.' });
  res.status(201).json(await Payroll.create({ employee, month, basic, allowances, deductions, netSalary }));
}));

export default router;
