'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Navbar from '@/components/Navbar';

export default function UpdateJobPage() {
  const router = useRouter();
  const params = useParams();
  const jobId = params.id;

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  const [updateData, setUpdateData] = useState({
    quantity_produced: 0,
    notes: '',
    issues: ''
  });

  useEffect(() => {
    if (jobId) {
      fetchJobDetails();
    }
  }, [jobId]);

  const fetchJobDetails = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/production/jobs/${jobId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setJob(data);
        setUpdateData({
          quantity_produced: data.quantity_produced || 0,
          notes: '',
          issues: ''
        });
      }
    } catch (error) {
      console.error('Fetch job error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setUpdating(true);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/production/jobs/${jobId}/update`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(updateData)
      });

      if (!response.ok) throw new Error('Failed to update job');

      alert('✅ อัพเดทงานสำเร็จ!');
      fetchJobDetails(); // Refresh data

    } catch (error) {
      console.error('Update job error:', error);
      alert('❌ เกิดข้อผิดพลาด: ' + error.message);
    } finally {
      setUpdating(false);
    }
  };

  const handleComplete = async () => {
    if (!confirm('ยืนยันการเสร็จสิ้นงานนี้?')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/production/jobs/${jobId}/complete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          final_quantity: updateData.quantity_produced,
          notes: updateData.notes
        })
      });

      if (!response.ok) throw new Error('Failed to complete job');

      alert('✅ ปิดงานสำเร็จ!');
      router.push('/production');

    } catch (error) {
      console.error('Complete job error:', error);
      alert('❌ เกิดข้อผิดพลาด: ' + error.message);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-green-50 to-emerald-50">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="relative w-20 h-20 mx-auto mb-6">
              <div className="absolute inset-0 border-4 border-green-200 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-green-600 rounded-full animate-spin border-t-transparent"></div>
            </div>
            <p className="text-lg font-medium text-gray-700">กำลังโหลดข้อมูล...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-green-50 to-emerald-50">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-8 text-center">
          <p className="text-xl text-red-600">ไม่พบงานนี้</p>
        </div>
      </div>
    );
  }

  const progress = Math.round((updateData.quantity_produced / job.quantity_planned) * 100);
  const isCompleted = job.status === 'completed';

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-green-50 to-emerald-50">
      <Navbar />
      
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.back()}
            className="text-green-600 hover:text-green-700 font-medium mb-4 flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            ย้อนกลับ
          </button>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
            {isCompleted ? 'รายละเอียดงาน' : 'อัพเดทงาน'}
          </h1>
          <p className="text-gray-600 mt-2">{job.job_number}</p>
        </div>

        {/* Job Info Card */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="text-sm text-gray-600">สินค้า</label>
              <p className="text-lg font-semibold text-gray-900">{job.product_name}</p>
              <p className="text-sm text-gray-500">{job.product_code}</p>
            </div>
            <div>
              <label className="text-sm text-gray-600">จำนวนที่ต้องผลิต</label>
              <p className="text-lg font-semibold text-gray-900">{job.quantity_planned} ชิ้น</p>
            </div>
            <div>
              <label className="text-sm text-gray-600">วันที่เริ่มงาน</label>
              <p className="text-lg font-semibold text-gray-900">
                {job.actual_start_date ? new Date(job.actual_start_date).toLocaleDateString('th-TH') : '-'}
              </p>
            </div>
            <div>
              <label className="text-sm text-gray-600">วันที่กำหนดเสร็จ</label>
              <p className="text-lg font-semibold text-gray-900">
                {job.end_date ? new Date(job.end_date).toLocaleDateString('th-TH') : '-'}
              </p>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-6">
            <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
              <span className="font-medium">ความคืบหน้า</span>
              <span className="font-bold text-green-600">{progress}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden shadow-inner">
              <div 
                className="h-4 rounded-full transition-all duration-500 bg-gradient-to-r from-green-500 to-emerald-600"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
            <div className="flex items-center justify-between text-sm text-gray-600 mt-2">
              <span>ผลิตแล้ว: {updateData.quantity_produced} ชิ้น</span>
              <span>เหลือ: {job.quantity_planned - updateData.quantity_produced} ชิ้น</span>
            </div>
          </div>
        </div>

        {/* Update Form */}
        {!isCompleted && (
          <form onSubmit={handleUpdate} className="bg-white rounded-2xl shadow-xl p-8 mb-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">อัพเดทความคืบหน้า</h2>
            
            <div className="space-y-6">
              {/* Quantity Produced */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  จำนวนที่ผลิตได้ (ชิ้น) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  value={updateData.quantity_produced}
                  onChange={(e) => setUpdateData({...updateData, quantity_produced: parseInt(e.target.value) || 0})}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-500 transition-colors text-gray-800"
                  min="0"
                  max={job.quantity_planned}
                  required
                />
                <p className="text-sm text-gray-500 mt-1">
                  ต้องผลิต: {job.quantity_planned} ชิ้น
                </p>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  หมายเหตุการอัพเดท
                </label>
                <textarea
                  value={updateData.notes}
                  onChange={(e) => setUpdateData({...updateData, notes: e.target.value})}
                  rows="3"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-500 transition-colors resize-none text-gray-800"
                  placeholder="บันทึกความคืบหน้า..."
                ></textarea>
              </div>

              {/* Issues */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  ปัญหา/อุปสรรค (ถ้ามี)
                </label>
                <textarea
                  value={updateData.issues}
                  onChange={(e) => setUpdateData({...updateData, issues: e.target.value})}
                  rows="3"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-500 transition-colors resize-none text-gray-800"
                  placeholder="บันทึกปัญหาหรืออุปสรรคที่พบ..."
                ></textarea>
              </div>

              {/* Buttons */}
              <div className="flex gap-4 pt-4">
                <button
                  type="submit"
                  disabled={updating}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-lg hover:shadow-xl font-medium disabled:opacity-50"
                >
                  {updating ? 'กำลังบันทึก...' : '💾 บันทึกอัพเดท'}
                </button>
                
                {updateData.quantity_produced >= job.quantity_planned && (
                  <button
                    type="button"
                    onClick={handleComplete}
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all duration-200 shadow-lg hover:shadow-xl font-medium"
                  >
                    ✓ ปิดงาน (เสร็จสิ้น)
                  </button>
                )}
              </div>
            </div>
          </form>
        )}

        {/* Completed Message */}
        {isCompleted && (
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-300 rounded-2xl p-8 text-center">
            <div className="text-6xl mb-4">✅</div>
            <h2 className="text-2xl font-bold text-green-800 mb-2">งานเสร็จสิ้นแล้ว</h2>
            <p className="text-green-700">
              ผลิตได้: {job.quantity_produced} / {job.quantity_planned} ชิ้น
            </p>
          </div>
        )}
      </div>
    </div>
  );
}