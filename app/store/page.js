'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';

export default function StoreDashboard() {
  const router = useRouter();
  const [materials, setMaterials] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (!token || !userData) {
      router.push('/login');
      return;
    }

    const parsedUser = JSON.parse(userData);
    if (parsedUser.role !== 'store') {
      router.push('/login');
      return;
    }

    fetchMaterials();
    fetchRequests();
  }, [router]);

  const fetchMaterials = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/materials', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        setMaterials(data);
      }
    } catch (error) {
      console.error('Fetch materials error:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRequests = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/requests/material', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        setRequests(data);
      }
    } catch (error) {
      console.error('Fetch requests error:', error);
    }
  };

  const approveRequest = async (requestId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/requests/material/${requestId}/approve`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        alert('อนุมัติเรียบร้อย');
        fetchRequests();
        fetchMaterials();
      }
    } catch (error) {
      console.error('Approve request error:', error);
    }
  };

  const getStockStatus = (material) => {
    const { current_stock, min_stock, max_stock } = material;
    
    if (current_stock <= min_stock) {
      return { label: 'ใกล้หมด', color: 'bg-red-100 text-red-800' };
    } else if (current_stock >= max_stock) {
      return { label: 'เกิน', color: 'bg-yellow-100 text-yellow-800' };
    } else {
      return { label: 'ปกติ', color: 'bg-green-100 text-green-800' };
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">กำลังโหลด...</div>
      </div>
    );
  }

  const lowStockMaterials = materials.filter(m => m.current_stock <= m.min_stock);
  const pendingRequests = requests.filter(r => r.status === 'pending');

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">แผนกคลังสินค้า</h1>

        {/* Alert Section */}
        {(lowStockMaterials.length > 0 || pendingRequests.length > 0) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            {lowStockMaterials.length > 0 && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-center">
                  <span className="text-2xl mr-3">⚠️</span>
                  <div>
                    <div className="font-semibold text-red-800">วัสดุใกล้หมด</div>
                    <div className="text-red-600">{lowStockMaterials.length} รายการ</div>
                  </div>
                </div>
              </div>
            )}
            
            {pendingRequests.length > 0 && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-center">
                  <span className="text-2xl mr-3">📋</span>
                  <div>
                    <div className="font-semibold text-yellow-800">รออนุมัติ</div>
                    <div className="text-yellow-600">{pendingRequests.length} คำขอ</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Pending Requests */}
        {pendingRequests.length > 0 && (
          <div className="bg-white rounded-lg shadow mb-8">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-800">คำขอเบิกวัสดุรออนุมัติ</h2>
            </div>
            
            <div className="p-6">
              <div className="space-y-4">
                {pendingRequests.map(request => (
                  <div key={request.request_id} className="border rounded-lg p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <div className="font-bold">{request.request_number}</div>
                        <div className="text-sm text-gray-600">Job: {request.job_number}</div>
                        <div className="text-sm text-gray-600">ผู้ขอ: {request.requester_name}</div>
                      </div>
                      <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm">
                        รออนุมัติ
                      </span>
                    </div>
                    
                    <div className="flex gap-2">
                      <button
                        onClick={() => router.push(`/store/requests/${request.request_id}`)}
                        className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
                      >
                        ดูรายละเอียด
                      </button>
                      <button
                        onClick={() => approveRequest(request.request_id)}
                        className="flex-1 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition"
                      >
                        อนุมัติ
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Materials Inventory */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
            <h2 className="text-xl font-semibold text-gray-800">สต็อกวัสดุ</h2>
            <button
              onClick={() => router.push('/store/materials')}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
            >
              จัดการวัสดุ
            </button>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">รหัส</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ชื่อวัสดุ</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">คงเหลือ</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Min</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Max</th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">สถานะ</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ตำแหน่ง</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {materials.map(material => {
                  const status = getStockStatus(material);
                  return (
                    <tr key={material.material_id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {material.part_code}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {material.material_name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-semibold text-gray-900">
                        {material.current_stock} {material.unit}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-600">
                        {material.min_stock}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-600">
                        {material.max_stock}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <span className={`px-3 py-1 rounded-full text-sm ${status.color}`}>
                          {status.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {material.location || '-'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}