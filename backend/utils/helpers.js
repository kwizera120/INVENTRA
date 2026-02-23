import ActivityLog from "../models/ActivityLog.js";
import Notification from "../models/Notification.js";
import User from "../models/User.js";

export async function createActivity({ companyId, message, createdBy, meta, io }) {
  const log = await ActivityLog.create({ companyId, message, createdBy, meta });

  const users = await User.find({ companyId, isDeleted: false }).select("_id");
  if (users.length > 0) {
    await Notification.insertMany(
      users.map((u) => ({
        companyId,
        userId: u._id,
        title: "Activity Update",
        message,
        type: "system"
      }))
    );
  }

  if (io) {
    io.to(companyId.toString()).emit("activity:new", log);
    io.to(companyId.toString()).emit("notification:new");
  }
  return log;
}

export function getPagination(req) {
  const page = Math.max(parseInt(req.query.page || "1", 10), 1);
  const limit = Math.min(parseInt(req.query.limit || "10", 10), 100);
  const skip = (page - 1) * limit;
  const search = (req.query.search || "").trim();
  return { page, limit, skip, search };
}