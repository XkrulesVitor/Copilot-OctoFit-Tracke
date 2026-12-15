import mongoose from 'mongoose';
import { Activity, Team, User, Workout } from '../models/index.js';

function httpError(status: number, message: string) {
  return Object.assign(new Error(message), { status });
}

function isRecord(input: unknown): input is Record<string, unknown> {
  return typeof input === 'object' && input !== null;
}

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  if (!isRecord(input)) throw httpError(400, 'Activity data is required');

  const { userId, teamId, type, minutes } = input;
  if (
    typeof userId !== 'string' || typeof teamId !== 'string'
    || !mongoose.isValidObjectId(userId) || !mongoose.isValidObjectId(teamId)
  ) throw httpError(400, 'Valid userId and teamId are required');
  if (typeof type !== 'string' || type.trim().length === 0) throw httpError(400, 'Activity type is required');
  if (typeof minutes !== 'number' || !Number.isFinite(minutes) || minutes < 1) throw httpError(400, 'Minutes must be a positive number');

  const [user, team] = await Promise.all([
    User.findById(userId).lean(),
    Team.findById(teamId).lean(),
  ]);
  if (!user || !team) throw httpError(404, 'User or team not found');

  const activity = await Activity.create({
    user: user._id,
    team: team._id,
    type: type.trim(),
    minutes,
    points: minutes,
    occurredAt: new Date(),
  });
  return activity.toObject();
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  if (!isRecord(input)) throw httpError(400, 'Team data is required');
  if (typeof input.name !== 'string' || input.name.trim().length === 0) throw httpError(400, 'Team name is required');
  if (typeof input.mascot !== 'string' || input.mascot.trim().length === 0) throw httpError(400, 'Team mascot is required');

  const rawMembers = input.members ?? [];
  if (!Array.isArray(rawMembers)) throw httpError(400, 'Members must be an array');
  if (rawMembers.some((member) => typeof member !== 'string' || !mongoose.isValidObjectId(member))) {
    throw httpError(400, 'Every member must have a valid ID');
  }
  const memberIds = (rawMembers as string[]).map((memberId) =>
    new mongoose.Types.ObjectId(memberId).toHexString(),
  );
  if (new Set(memberIds).size !== memberIds.length) throw httpError(400, 'Team members must be unique');

  const users = await User.find({ _id: { $in: memberIds } }).select('_id team').lean();
  if (users.length !== memberIds.length) throw httpError(404, 'One or more team members were not found');

  const existingMembership = memberIds.length
    ? await Team.exists({ members: { $in: memberIds } })
    : null;
  if (users.some((user) => user.team) || existingMembership) {
    throw httpError(409, 'One or more team members already belong to a team');
  }

  const team = await Team.create({ name: input.name.trim(), mascot: input.mascot.trim(), members: memberIds });
  try {
    const assignment = await User.updateMany(
      { _id: { $in: memberIds }, team: null },
      { $set: { team: team._id } },
    );
    if (assignment.matchedCount !== memberIds.length) {
      throw httpError(409, 'One or more team members already belong to a team');
    }
  } catch (error) {
    await Promise.all([
      User.updateMany({ _id: { $in: memberIds }, team: team._id }, { $unset: { team: 1 } }),
      Team.deleteOne({ _id: team._id }),
    ]);
    throw error;
  }
  return team.toObject();
}

export async function getLeaderboard() {
  const totals = await Activity.aggregate([
    { $group: { _id: '$team', totalPoints: { $sum: '$points' } } },
  ]);
  const teams = await Team.find({ _id: { $in: totals.map((item) => item._id) } }).lean();
  const names = new Map(teams.map((team) => [team._id.toString(), team.name]));

  return totals
    .map((item) => ({
      teamName: names.get(item._id.toString()) ?? 'Unknown team',
      totalPoints: item.totalPoints,
    }))
    .sort((left, right) => right.totalPoints - left.totalPoints || left.teamName.localeCompare(right.teamName))
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
}

export async function suggestWorkouts(userEmail: string) {
  const email = userEmail.trim().toLowerCase();
  const user = await User.findOne({ email }).lean();
  if (!user) throw httpError(404, 'User not found');

  const recentActivity = await Activity.findOne({ user: user._id }).sort({ occurredAt: -1 }).lean();
  const activityFocus: Record<string, string> = {
    run: 'endurance',
    cycle: 'endurance',
    strength: 'strength',
  };
  const preferredFocus = recentActivity
    ? activityFocus[String(recentActivity.type).toLowerCase()] ?? String(user.fitnessGoal).toLowerCase()
    : String(user.fitnessGoal).toLowerCase();

  const workouts = await Workout.find().lean();
  const ordered = [
    ...workouts.filter((workout) => workout.focus.toLowerCase() === preferredFocus),
    ...workouts.filter((workout) => workout.focus.toLowerCase() !== preferredFocus),
  ];

  return ordered.map((workout) => ({
    ...workout,
    reason: workout.focus.toLowerCase() === preferredFocus
      ? recentActivity
        ? `Matches your recent ${recentActivity.type} activity and ${preferredFocus} focus.`
        : `Matches your ${preferredFocus} fitness goal.`
      : recentActivity
        ? `Offers a different ${workout.focus} focus from your recent ${recentActivity.type} activity and ${preferredFocus} focus.`
        : `Offers a different ${workout.focus} focus from your ${preferredFocus} fitness goal.`,
  }));
}

export { User };
