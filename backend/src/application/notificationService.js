class NotificationService {
  constructor({ notificationRepo }) { this.repo = notificationRepo; }
  notify(userId, message, link = null) { return this.repo.create({ userId, message: message.slice(0, 300), link }); }
  list(userId) { return this.repo.listByUser(userId); }
  async unread(userId) { return { count: await this.repo.countUnread(userId) }; }
  markRead(userId, id) { return this.repo.markRead(userId, id); }
  markAllRead(userId) { return this.repo.markAllRead(userId); }
}
module.exports = NotificationService;
