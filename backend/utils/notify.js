const Notification = require("../models/Notification");

const notify = (userId, message, link = "") => {
  return Notification.create({ user: userId, message, link });
};

module.exports = notify;
