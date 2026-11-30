import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

crons.daily(
  "scan due projects",
  { hourUTC: 13, minuteUTC: 15 },
  internal.scanData.tick,
);

export default crons;
