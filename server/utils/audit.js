import AuditLog from '../models/AuditLog.js';

/**
 * Persists an administrative action into the immutable AuditLog collection.
 */
export async function recordAudit({ adminId, action, targetType, targetId, summary, metadata = {} }) {
  try {
    if (!adminId || !targetId) return;
    await AuditLog.create({
      adminId,
      action,
      targetType,
      targetId,
      summary: String(summary || action).slice(0, 300),
      metadata,
    });
  } catch (err) {
    console.error('[AuditLog] Failed to record entry:', err.message);
  }
}
