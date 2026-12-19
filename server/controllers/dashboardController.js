import Application from '../models/Application.js';
import Interview from '../models/Interview.js';
import Reminder from '../models/Reminder.js';

// User-specific dashboard data.
// Application, interview, and reminder summaries for the workspace.
export async function getStats(req, res) {
  const userId = req.user.id;
  const [applications, interviews, reminders] = await Promise.all([
    Application.find({ userId }),
    Interview.find({ userId })
      .sort({ interviewDate: 1 })
      .populate('applicationId', 'company jobTitle'),
    Reminder.find({ userId }).sort({ reminderDate: 1 }),
  ]);
  const counts = {
    Saved: 0,
    Applied: 0,
    Assessment: 0,
    Interview: 0,
    Selected: 0,
    Rejected: 0,
    Withdrawn: 0,
  };
  applications.forEach((item) => {
    counts[item.status] = (counts[item.status] || 0) + 1;
  });

  const monthly = {};
  applications.forEach((item) => {
    const date = item.appliedDate || item.createdAt;
    const key = new Date(date).toISOString().slice(0, 7);
    monthly[key] = (monthly[key] || 0) + 1;
  });

  res.json({
    counts,
    total: applications.length,
    monthly: Object.entries(monthly)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, count]) => ({ month, count })),
    interviews: interviews.filter((item) => item.interviewDate >= new Date()).slice(0, 5),
    recentApplications: applications.sort((a, b) => b.createdAt - a.createdAt).slice(0, 5),
    reminders: reminders.filter((item) => item.status === 'Pending').slice(0, 5),
  });
}
