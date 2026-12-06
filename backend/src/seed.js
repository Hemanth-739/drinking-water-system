import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import User from './models/User.js';
import WaterSource from './models/WaterSource.js';
import Complaint from './models/Complaint.js';
import SupplyNotice from './models/SupplyNotice.js';
import Notification from './models/Notification.js';
import { evaluateWaterQuality } from './utils/waterQuality.js';

dotenv.config();

/**
 * Seeds MongoDB with initial admin, citizens, water sources, complaints, and notices
 * if the database has no users yet.
 */
export async function seedIfEmpty() {
  const userCount = await User.countDocuments();
  if (userCount > 0) {
    return false;
  }

  console.log('Seeding initial Drinking Water Quality System data into MongoDB...');

  const admin = await User.create({
    name: 'N. Ashok Kumar (Water Admin)',
    email: 'admin@dwqis.in',
    password: 'Admin@123',
    phone: '9876500001',
    village: 'Peddavaram',
    ward: 'Admin Office',
    role: 'admin',
  });

  const citizen1 = await User.create({
    name: 'Ravi Kumar',
    email: 'ravi@village.in',
    password: 'User@123',
    phone: '9876543210',
    village: 'Peddavaram',
    ward: 'Ward 2 - Main Street',
    role: 'user',
  });

  const citizen2 = await User.create({
    name: 'Lakshmi Devi',
    email: 'lakshmi@village.in',
    password: 'User@123',
    phone: '9876543211',
    village: 'Peddavaram',
    ward: 'Ward 4 - School Road',
    role: 'user',
  });

  const sourcesData = [
    {
      sourceId: 'SRC-PED-01',
      name: 'Peddavaram Gram Panchayat Overhead Tank',
      type: 'Overhead Tank',
      village: 'Peddavaram',
      ward: 'Ward 1 - Panchayat Office',
      supplyStatus: 'Active',
      supplySchedule: '06:00 AM - 09:00 AM & 05:30 PM - 07:30 PM',
      dailyCapacityLiters: 45000,
      lastTestedAt: new Date(Date.now() - 2 * 24 * 3600 * 1000),
      lastCleanedAt: new Date(Date.now() - 12 * 24 * 3600 * 1000),
      ph: 7.2,
      tds: 320,
      turbidity: 0.8,
      notes: 'Routine chlorination completed; readings within BIS IS 10500 acceptable limits.',
      advisoryNote: 'Normal morning and evening supply.',
    },
    {
      sourceId: 'SRC-PED-02',
      name: 'Main Street Community Borewell',
      type: 'Borewell',
      village: 'Peddavaram',
      ward: 'Ward 2 - Main Street',
      supplyStatus: 'Low Pressure',
      supplySchedule: '06:30 AM - 08:30 AM',
      dailyCapacityLiters: 12000,
      lastTestedAt: new Date(Date.now() - 4 * 24 * 3600 * 1000),
      lastCleanedAt: new Date(Date.now() - 25 * 24 * 3600 * 1000),
      ph: 7.6,
      tds: 640,
      turbidity: 2.1,
      notes: 'TDS slightly elevated above 500 ppm acceptable threshold; scheduled for follow-up lab check.',
      advisoryNote: 'Motor pressure inspection underway; use boiled/filtered water for infants.',
    },
    {
      sourceId: 'SRC-PED-03',
      name: 'ZP High School Public Tap Stand',
      type: 'Public Tap',
      village: 'Peddavaram',
      ward: 'Ward 3 - School Colony',
      supplyStatus: 'Active',
      supplySchedule: '07:00 AM - 10:00 AM & 04:00 PM - 06:30 PM',
      dailyCapacityLiters: 8000,
      lastTestedAt: new Date(Date.now() - 1 * 24 * 3600 * 1000),
      lastCleanedAt: new Date(Date.now() - 8 * 24 * 3600 * 1000),
      ph: 7.1,
      tds: 290,
      turbidity: 0.7,
      notes: 'Clear supply verified by school kit check.',
      advisoryNote: '',
    },
    {
      sourceId: 'SRC-PED-04',
      name: 'East Colony Hand Pump #4',
      type: 'Hand Pump',
      village: 'Peddavaram',
      ward: 'Ward 4 - East Colony',
      supplyStatus: 'Contaminated',
      supplySchedule: 'Suspended pending disinfection',
      dailyCapacityLiters: 5000,
      lastTestedAt: new Date(Date.now() - 1 * 24 * 3600 * 1000),
      lastCleanedAt: new Date(Date.now() - 40 * 24 * 3600 * 1000),
      ph: 8.9,
      tds: 1180,
      turbidity: 6.4,
      notes: 'High turbidity and alkaline pH detected after drainage overflow.',
      advisoryNote: 'DO NOT USE FOR DRINKING until maintenance & lab re-test clearance.',
    },
    {
      sourceId: 'SRC-PED-05',
      name: 'NTR Community RO Water Plant',
      type: 'RO Plant',
      village: 'Peddavaram',
      ward: 'Ward 5 - Bus Stand',
      supplyStatus: 'Active',
      supplySchedule: '06:00 AM - 08:00 PM (Continuous)',
      dailyCapacityLiters: 20000,
      lastTestedAt: new Date(Date.now() - 1 * 24 * 3600 * 1000),
      lastCleanedAt: new Date(Date.now() - 5 * 24 * 3600 * 1000),
      ph: 6.9,
      tds: 115,
      turbidity: 0.3,
      notes: 'RO membrane flushed; optimal drinking quality.',
      advisoryNote: '20L drinking water cans available during plant hours.',
    },
    {
      sourceId: 'SRC-NAM-01',
      name: 'Nambur Temple Road Borewell',
      type: 'Borewell',
      village: 'Nambur',
      ward: 'Ward 1 - Temple Road',
      supplyStatus: 'Maintenance',
      supplySchedule: 'Resumes tomorrow at 06:00 AM',
      dailyCapacityLiters: 14000,
      lastTestedAt: null,
      lastCleanedAt: new Date(Date.now() - 30 * 24 * 3600 * 1000),
      ph: null,
      tds: null,
      turbidity: null,
      notes: 'Pump valve replacement in progress; water sample awaiting test readings.',
      advisoryNote: 'Temporary supply via water tanker at 08:00 AM and 06:00 PM.',
    },
  ];

  const createdSources = {};
  for (const s of sourcesData) {
    const evalRes = evaluateWaterQuality({ ph: s.ph, tds: s.tds, turbidity: s.turbidity });
    const doc = await WaterSource.create({
      sourceId: s.sourceId,
      name: s.name,
      type: s.type,
      village: s.village,
      ward: s.ward,
      supplyStatus: s.supplyStatus,
      supplySchedule: s.supplySchedule,
      dailyCapacityLiters: s.dailyCapacityLiters,
      lastTestedAt: s.lastTestedAt,
      lastCleanedAt: s.lastCleanedAt,
      latestReadings: {
        ph: s.ph,
        tds: s.tds,
        turbidity: s.turbidity,
        indicativeStatus: evalRes.indicativeStatus,
        notes: s.notes,
      },
      advisoryNote: s.advisoryNote,
    });
    createdSources[s.sourceId] = doc;
  }

  const complaintsSeed = [
    {
      sampleId: 'WS-2026-001',
      user: citizen1._id,
      reporterName: citizen1.name,
      reporterEmail: citizen1.email,
      reporterPhone: citizen1.phone,
      village: 'Peddavaram',
      ward: 'Ward 4 - East Colony',
      sourceId: 'SRC-PED-04',
      waterSource: createdSources['SRC-PED-04']._id,
      sourceType: 'Hand Pump',
      category: 'Contamination / Stagnation near source',
      priority: 'Critical',
      description: 'Cloudy yellow water with foul smell observed since yesterday evening after nearby drain overflow.',
      collectionDate: new Date(Date.now() - 2 * 24 * 3600 * 1000),
      measurements: {
        ph: 8.9,
        tds: 1180,
        turbidity: 6.4,
        odour: 'Foul / Earthy',
        appearance: 'Cloudy / Yellowish',
        measurementMethod: 'Approved Lab Test',
        isLabVerified: true,
      },
      status: 'Maintenance Assigned',
      assignedTeam: 'Team Alpha - Sanitation & Borewell Repair',
      adminRemarks: 'Source temporarily closed. Drainage clearance and shock chlorination underway.',
      timeline: [
        { status: 'Pending', note: 'Submitted by citizen Ravi Kumar.', updatedBy: citizen1.name },
        { status: 'Lab Testing', note: 'Field sample collected for turbidity & TDS check.', updatedBy: admin.name },
        {
          status: 'Maintenance Assigned',
          note: 'Assigned Team Alpha; source marked Contaminated until re-test.',
          updatedBy: admin.name,
        },
      ],
    },
    {
      sampleId: 'WS-2026-002',
      user: citizen2._id,
      reporterName: citizen2.name,
      reporterEmail: citizen2.email,
      reporterPhone: citizen2.phone,
      village: 'Peddavaram',
      ward: 'Ward 2 - Main Street',
      sourceId: 'SRC-PED-02',
      waterSource: createdSources['SRC-PED-02']._id,
      sourceType: 'Borewell',
      category: 'Supply timing / low pressure',
      priority: 'High',
      description: 'Morning tap pressure is very low and water tastes slightly salty.',
      collectionDate: new Date(Date.now() - 1 * 24 * 3600 * 1000),
      measurements: {
        ph: 7.6,
        tds: 640,
        turbidity: 2.1,
        odour: 'None',
        appearance: 'Slightly Hazy',
        measurementMethod: 'Field Test Kit',
        isLabVerified: false,
      },
      status: 'In Review',
      assignedTeam: 'Pipeline & Valve Unit',
      adminRemarks: 'Inspecting main distribution valve pressure and scheduling TDS lab confirmation.',
      timeline: [
        { status: 'Pending', note: 'Submitted by citizen Lakshmi Devi.', updatedBy: citizen2.name },
        { status: 'In Review', note: 'Queued for pipeline pressure inspection.', updatedBy: admin.name },
      ],
    },
    {
      sampleId: 'WS-2026-003',
      user: citizen1._id,
      reporterName: citizen1.name,
      reporterEmail: citizen1.email,
      reporterPhone: citizen1.phone,
      village: 'Peddavaram',
      ward: 'Ward 1 - Panchayat Office',
      sourceId: 'SRC-PED-01',
      waterSource: createdSources['SRC-PED-01']._id,
      sourceType: 'Overhead Tank',
      category: 'Damaged water source',
      priority: 'Medium',
      description: 'Leaking outlet tap joint near the overhead tank distribution stand causing water wastage.',
      collectionDate: new Date(Date.now() - 5 * 24 * 3600 * 1000),
      measurements: {
        ph: 7.2,
        tds: 320,
        turbidity: 0.8,
        odour: 'None',
        appearance: 'Clear',
        measurementMethod: 'Digital Meter',
        isLabVerified: true,
      },
      status: 'Resolved',
      assignedTeam: 'Team Beta - Plumbing',
      adminRemarks: 'Replaced damaged brass valve and verified leak-free operation.',
      resolvedAt: new Date(Date.now() - 3 * 24 * 3600 * 1000),
      timeline: [
        { status: 'Pending', note: 'Submitted by citizen Ravi Kumar.', updatedBy: citizen1.name },
        { status: 'Maintenance Assigned', note: 'Assigned to Team Beta - Plumbing.', updatedBy: admin.name },
        { status: 'Resolved', note: 'Valve replaced and leak fixed.', updatedBy: admin.name },
      ],
    },
    {
      sampleId: 'WS-2026-004',
      user: citizen2._id,
      reporterName: citizen2.name,
      reporterEmail: citizen2.email,
      reporterPhone: citizen2.phone,
      village: 'Nambur',
      ward: 'Ward 1 - Temple Road',
      sourceId: 'SRC-NAM-01',
      waterSource: createdSources['SRC-NAM-01']._id,
      sourceType: 'Borewell',
      category: 'Water source not working',
      priority: 'High',
      description: 'Motor starter tripped and no water supply since 6:00 AM today. Test kit readings not yet taken.',
      collectionDate: new Date(),
      measurements: {
        ph: null,
        tds: null,
        turbidity: null,
        odour: 'Not reported',
        appearance: 'No water flow',
        measurementMethod: 'Visual Observation Only',
        isLabVerified: false,
      },
      status: 'Pending',
      assignedTeam: 'Unassigned',
      adminRemarks: '',
      timeline: [
        { status: 'Pending', note: 'Submitted by citizen Lakshmi Devi.', updatedBy: citizen2.name },
      ],
    },
  ];

  for (const item of complaintsSeed) {
    const evalRes = evaluateWaterQuality(item.measurements);
    await Complaint.create({
      ...item,
      indicativeStatus: evalRes.indicativeStatus,
    });
  }

  await SupplyNotice.insertMany([
    {
      title: 'East Colony Hand Pump #4 Temporarily Suspended',
      message:
        'Due to elevated turbidity (6.4 NTU) and drainage overflow near SRC-PED-04, residents are advised to use SRC-PED-05 (NTR RO Plant) or SRC-PED-01 until disinfection & lab clearance.',
      type: 'Alert',
      affectedArea: 'Ward 4 - East Colony, Peddavaram',
      sourceId: 'SRC-PED-04',
      isActive: true,
      createdBy: admin.name,
    },
    {
      title: 'Regular Morning & Evening Drinking Water Supply Schedule',
      message:
        'Overhead tank (SRC-PED-01) and School Public Tap (SRC-PED-03) supply runs daily 06:00 AM - 09:00 AM and 05:30 PM - 07:30 PM.',
      type: 'Schedule',
      affectedArea: 'Peddavaram Wards 1, 2, 3',
      sourceId: 'SRC-PED-01',
      isActive: true,
      createdBy: admin.name,
    },
    {
      title: 'Nambur Temple Road Borewell Tanker Arrangement',
      message:
        'While pump valve maintenance is underway on SRC-NAM-01, mobile drinking water tanker visits at 08:00 AM and 06:00 PM.',
      type: 'Maintenance',
      affectedArea: 'Ward 1 - Nambur',
      sourceId: 'SRC-NAM-01',
      isActive: true,
      createdBy: admin.name,
    },
  ]);

  await Notification.insertMany([
    {
      user: citizen1._id,
      recipientEmail: citizen1.email,
      recipientName: citizen1.name,
      sampleId: 'WS-2026-001',
      subject: 'Status Update for WS-2026-001: Maintenance Assigned',
      message:
        'Your water quality report WS-2026-001 for SRC-PED-04 is assigned to Team Alpha - Sanitation & Borewell Repair.',
      channel: 'Portal',
      status: 'Logged',
    },
    {
      user: citizen2._id,
      recipientEmail: citizen2.email,
      recipientName: citizen2.name,
      sampleId: 'WS-2026-004',
      subject: 'Sample & Complaint Confirmation: WS-2026-004',
      message:
        'Your report WS-2026-004 for source SRC-NAM-01 has been logged for review by the Water Supply Administration.',
      channel: 'Portal',
      status: 'Logged',
    },
  ]);

  console.log('Database seeding complete.');
  return true;
}

if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  connectDB()
    .then(async () => {
      await seedIfEmpty();
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}
