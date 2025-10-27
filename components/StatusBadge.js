export default function StatusBadge({ status }) {
  const statusConfig = {
    pending: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'รอดำเนินการ' },
    in_progress: { bg: 'bg-blue-100', text: 'text-blue-800', label: 'กำลังดำเนินการ' },
    completed: { bg: 'bg-green-100', text: 'text-green-800', label: 'เสร็จสิ้น' },
    cancelled: { bg: 'bg-red-100', text: 'text-red-800', label: 'ยกเลิก' },
    approved: { bg: 'bg-green-100', text: 'text-green-800', label: 'อนุมัติ' },
    rejected: { bg: 'bg-red-100', text: 'text-red-800', label: 'ไม่อนุมัติ' },
    active: { bg: 'bg-green-100', text: 'text-green-800', label: 'ใช้งาน' },
    inactive: { bg: 'bg-gray-100', text: 'text-gray-800', label: 'ไม่ใช้งาน' }
  };

  const config = statusConfig[status] || statusConfig.pending;
  
  return (
    <span className={`px-3 py-1 rounded-full text-sm font-medium ${config.bg} ${config.text}`}>
      {config.label}
    </span>
  );
}