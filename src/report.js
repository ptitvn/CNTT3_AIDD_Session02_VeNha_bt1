/**
 * Phần B. Đếm việc quá hạn của từng người phụ trách tại thời điểm now.
 * @param {Array} tasks danh sách việc
 * @param {Date} now thời điểm xem báo cáo
 * @returns {Object} số việc quá hạn theo tên người, ví dụ { Nam: 2, 'Chưa giao': 1 }
 */
function countOverdueByAssignee(tasks, now) {
  const isDate = now instanceof Date || Object.prototype.toString.call(now) === '[object Date]';
  if (!isDate || Number.isNaN(now.getTime())) {
    throw new Error('Thời điểm không hợp lệ');
  }

  const y = String(now.getFullYear()).padStart(4, '0');
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const today = `${y}-${m}-${d}`;

  const result = {};
  for (const task of tasks) {
    if (task.done === true) continue;

    const due = typeof task.due === 'string' ? task.due.trim() : '';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(due) || !(due < today)) continue;

    const rawName = typeof task.assignee === 'string' ? task.assignee.trim() : '';
    const name = rawName === '' ? 'Chưa giao' : rawName;
    result[name] = (Object.hasOwn(result, name) ? result[name] : 0) + 1;
  }
  return result;
}
module.exports = { countOverdueByAssignee };
