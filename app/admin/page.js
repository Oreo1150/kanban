'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';

export default function AdminDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalMaterials: 0,
    totalProducts: 0,
    totalJobs: 0
  });
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (!token || !userData) {
      router.push('/login');
      return;
    }

    const parsedUser = JSON.parse(userData);
    if (parsedUser.role !== 'admin') {
      router.push('/login');
      return;
    }

    fetchStats();
    fetchAuditLogs();
  }, [router]);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/admin/stats', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Fetch stats error:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAuditLogs = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/admin/audit-logs?limit=10', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        setAuditLogs(data);
      }
    } catch (error) {
      console.error('Fetch audit logs error:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">กำลังโหลด...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">ระบบผู้ดูแล</h1>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-gray-600 text-sm">ผู้ใช้ทั้งหมด</div>
                <div className="text-3xl font-bold text-gray-800 mt-2">{stats.totalUsers}</div>
              </div>
              <div className="text-4xl">👥</div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-gray-600 text-sm">วัสดุทั้งหมด</div>
                <div className="text-3xl font-bold text-gray-800 mt-2">{stats.totalMaterials}</div>
              </div>
              <div className="text-4xl">📦</div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-gray-600 text-sm">สินค้าทั้งหมด</div>
                <div className="text-3xl font-bold text-gray-800 mt-2">{stats.totalProducts}</div>
              </div>
              <div className="text-4xl">🏭</div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-gray-600 text-sm">งานผลิต</div>
                <div className="text-3xl font-bold text-gray-800 mt-2">{stats.totalJobs}</div>
              </div>
              <div className="text-4xl">📊</div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <button
            onClick={() => router.push('/admin/users')}
            className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition text-left"
          >
            <div className="text-2xl mb-2">👤</div>
            <div className="font-semibold text-lg text-gray-800">จัดการผู้ใช้</div>
            <div className="text-gray-600 text-sm mt-1">เพิ่ม แก้ไข หรือลบผู้ใช้งาน</div>
          </button>

          <button
            onClick={() => router.push('/admin/bom')}
            className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition text-left"
          >
            <div className="text-2xl mb-2">🔧</div>
            <div className="font-semibold text-lg text-gray-800">จัดการ BOM</div>
            <div className="text-gray-600 text-sm mt-1">จัดการสูตรการผลิตสินค้า</div>
          </button>

          <button
            onClick={() => router.push('/admin/materials')}
            className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition text-left"
          >
            <div className="text-2xl mb-2">📋</div>
            <div className="font-semibold text-lg text-gray-800">จัดการวัสดุ</div>
            <div className="text-gray-600 text-sm mt-1">ตั้งค่า Min/Max Stock</div>
          </button>
        </div>

        {/* Recent Audit Logs */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
            <h2 className="text-xl font-semibold text-gray-800">ประวัติการใช้งานล่าสุด</h2>
            <button
              onClick={() => router.push('/admin/audit-logs')}
              className="text-blue-600 hover:text-blue-800 text-sm"
            >
              ดูทั้งหมด →
            </button>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">เวลา</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ผู้ใช้</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">การกระทำ</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ตาราง</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">IP</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {auditLogs.map(log => (
                  <tr key={log.log_id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {new Date(log.created_at).toLocaleString('th-TH')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      User #{log.user_id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-sm">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {log.table_name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {log.ip_address}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}