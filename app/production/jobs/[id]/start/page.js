'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Navbar from '@/components/Navbar';

export default function StartJobPage() {
  const router = useRouter();
  const params = useParams();
  const jobId = params.id;

  const [job, setJob] = useState(null);
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [step, setStep] = useState(1); // 1: ข้อมูล, 2: ขอเบิกวัสดุ, 3: ยืนยัน

  const [formData, setFormData] = useState({
    actual_start_date: new Date().toISOString().split('T')[0],
    notes: '',
    team_size: 1,
    shift: 'day'
  });

  useEffect(() => {
    if (jobId) {
      fetchJobDetails();
      fetchMaterials();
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
      }
    } catch (error) {
      console.error('Fetch job error:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMaterials = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/production/jobs/${jobId}/materials`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setMaterials(data);
      }
    } catch (error) {
      console.error('Fetch materials error:', error);
    }
  };

  const handleSubmitRequest = async () => {
    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      
      // 1. สร้างคำขอเบิกวัสดุ
      const requestResponse = await fetch('/api/material-requests', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          job_id: jobId,
          materials: materials.map(m => ({
            material_id: m.material_id,
            quantity_requested: m.required_quantity
          })),
          notes: formData.notes
        })
      });

      if (!requestResponse.ok) throw new Error('Failed to create material request');

      // 2. เริ่มงาน
      const startResponse = await fetch(`/api/production/jobs/${jobId}/start`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      if (!startResponse.ok) throw new Error('Failed to start job');

      alert('✅ เริ่มงานและส่งคำขอเบิกวัสดุเรียบร้อย!');
      router.push('/production');

    } catch (error) {
      console.error('Start job error:', error);
      alert('❌ เกิดข้อผิดพลาด: ' + error.message);
    } finally {
      setSubmitting(false);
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-green-50 to-emerald-50">
      <Navbar />
      
      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-center gap-4">
            <div className="flex items-center">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold transition-all duration-300 ${
                step >= 1 ? 'bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-lg scale-110' : 'bg-gray-200 text-gray-500'
              }`}>
                {step > 1 ? '✓' : '1'}
              </div>
              <span className={`ml-3 font-medium ${step >= 1 ? 'text-green-600' : 'text-gray-400'}`}>
                ข้อมูลการเริ่มงาน
              </span>
            </div>
            
            <div className={`w-24 h-1 rounded-full transition-all duration-500 ${
              step >= 2 ? 'bg-gradient-to-r from-green-600 to-emerald-600' : 'bg-gray-300'
            }`}></div>
            
            <div className="flex items-center">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold transition-all duration-300 ${
                step >= 2 ? 'bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-lg scale-110' : 'bg-gray-200 text-gray-500'
              }`}>
                {step > 2 ? '✓' : '2'}
              </div>
              <span className={`ml-3 font-medium ${step >= 2 ? 'text-green-600' : 'text-gray-400'}`}>
                ขอเบิกวัสดุ
              </span>
            </div>

            <div className={`w-24 h-1 rounded-full transition-all duration-500 ${
              step >= 3 ? 'bg-gradient-to-r from-green-600 to-emerald-600' : 'bg-gray-300'
            }`}></div>

            <div className="flex items-center">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold transition-all duration-300 ${
                step >= 3 ? 'bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-lg scale-110' : 'bg-gray-200 text-gray-500'
              }`}>
                3
              </div>
              <span className={`ml-3 font-medium ${step >= 3 ? 'text-green-600' : 'text-gray-400'}`}>
                ยืนยัน
              </span>
            </div>
          </div>
        </div>

        {/* Step 1: Job Info */}
        {step === 1 && (
          <div className="bg-white rounded-2xl shadow-xl p-8 animate-fadeIn">
            <div className="mb-6">
              <h2 className="text-3xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                เริ่มงาน: {job.job_number}
              </h2>
              <p className="text-gray-600 mt-2">กรอกรายละเอียดก่อนเริ่มงาน</p>
            </div>

            {/* Job Summary */}
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl p-6 mb-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-gray-600">สินค้า</p>
                  <p className="text-lg font-bold text-green-600">{job.product_name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">จำนวนที่ต้องผลิต</p>
                  <p className="text-lg font-bold text-green-600">{job.quantity_planned} ชิ้น</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">วันที่กำหนดเสร็จ</p>
                  <p className="text-lg font-bold text-green-600">
                    {job.end_date ? new Date(job.end_date).toLocaleDateString('th-TH') : '-'}
                  </p>
                </div>
              </div>
            </div>

            <form className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Start Date */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    วันที่เริ่มงานจริง <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={formData.actual_start_date}
                    onChange={(e) => setFormData({...formData, actual_start_date: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-500 transition-colors text-gray-800"
                    required
                  />
                </div>

                {/* Team Size */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    จำนวนทีมงาน (คน)
                  </label>
                  <input
                    type="number"
                    value={formData.team_size}
                    onChange={(e) => setFormData({...formData, team_size: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-500 transition-colors text-gray-800"
                    min="1"
                  />
                </div>

                {/* Shift */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    กะการทำงาน
                  </label>
                  <select
                    value={formData.shift}
                    onChange={(e) => setFormData({...formData, shift: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-500 transition-colors bg-white text-gray-800"
                  >
                    <option value="day">กะเช้า (Day)</option>
                    <option value="night">กะดึก (Night)</option>
                    <option value="full">เต็มวัน (Full)</option>
                  </select>
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  หมายเหตุ
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                  rows="4"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-500 transition-colors resize-none text-gray-800"
                  placeholder="หมายเหตุเพิ่มเติม..."
                ></textarea>
              </div>

              {/* Buttons */}
              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => router.back()}
                  className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-all duration-200 font font-medium"
                >
                  ยกเลิก
                </button>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all duration-200 shadow-lg hover:shadow-xl font-medium"
                >
                  ถัดไป: ขอเบิกวัสดุ →
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Step 2: Material Request */}
        {step === 2 && (
          <div className="bg-white rounded-2xl shadow-xl p-8 animate-fadeIn">
            <div className="mb-6">
              <h2 className="text-3xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                รายการวัสดุที่ต้องเบิก
              </h2>
              <p className="text-gray-600 mt-2">ตรวจสอบวัสดุก่อนส่งคำขอ</p>
            </div>

            {/* Materials Table */}
            <div className="overflow-hidden rounded-xl border-2 border-gray-200 mb-6">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">รหัสวัสดุ</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">ชื่อวัสดุ</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase">จำนวนที่ต้องใช้</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase">คงเหลือในคลัง</th>
                    <th className="px-4 py-3 text-center text-xs font-semibold text-gray-700 uppercase">สถานะ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {materials.map((material, index) => (
                    <tr key={index} className={material.is_sufficient ? 'bg-white' : 'bg-yellow-50'}>
                      <td className="px-4 py-4 text-sm font-medium text-gray-900">{material.part_code}</td>
                      <td className="px-4 py-4 text-sm text-gray-700">{material.material_name}</td>
                      <td className="px-4 py-4 text-sm text-right font-semibold text-gray-900">
                        {material.required_quantity} {material.unit}
                      </td>
                      <td className="px-4 py-4 text-sm text-right text-gray-600">
                        {material.current_stock} {material.unit}
                      </td>
                      <td className="px-4 py-4 text-center">
                        {material.is_sufficient ? (
                          <span className="inline-flex items-center gap-1 px-3 py-1 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-full text-xs font-semibold shadow-md">
                            ✓ เพียงพอ
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-3 py-1 bg-gradient-to-r from-yellow-500 to-orange-500 text-white rounded-full text-xs font-semibold shadow-md">
                            ⚠️ ใกล้หมด
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Warning */}
            {materials.some(m => !m.is_sufficient) && (
              <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded-lg mb-6">
                <div className="flex items-start gap-3">
                  <span className="text-2xl">⚠️</span>
                  <div>
                    <p className="font-semibold text-yellow-800">มีวัสดุบางรายการใกล้หมด</p>
                    <p className="text-sm text-yellow-700 mt-1">คำขอจะถูกส่งไปยังแผนกคลังเพื่อพิจารณา</p>
                  </div>
                </div>
              </div>
            )}

            {/* Buttons */}
            <div className="flex gap-4">
              <button
                onClick={() => setStep(1)}
                className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-all duration-200 font-medium"
              >
                ← ย้อนกลับ
              </button>
              <button
                onClick={() => setStep(3)}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all duration-200 shadow-lg hover:shadow-xl font-medium"
              >
                ถัดไป: ยืนยัน →
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Confirmation */}
        {step === 3 && (
          <div className="bg-white rounded-2xl shadow-xl p-8 animate-fadeIn">
            <div className="mb-6">
              <h2 className="text-3xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                ยืนยันการเริ่มงาน
              </h2>
              <p className="text-gray-600 mt-2">ตรวจสอบข้อมูลก่อนยืนยัน</p>
            </div>

            {/* Summary */}
            <div className="space-y-4 mb-6">
              {/* Job Info */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-xl p-6">
                <h3 className="font-semibold text-blue-900 mb-3 flex items-center gap-2">
                  <span>📋</span> ข้อมูลงาน
                </h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">เลขที่งาน:</span>
                    <span className="ml-2 font-semibold text-gray-900">{job.job_number}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">สินค้า:</span>
                    <span className="ml-2 font-semibold text-gray-900">{job.product_name}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">จำนวน:</span>
                    <span className="ml-2 font-semibold text-gray-900">{job.quantity_planned} ชิ้น</span>
                  </div>
                  <div>
                    <span className="text-gray-600">วันที่เริ่ม:</span>
                    <span className="ml-2 font-semibold text-gray-900">
                      {new Date(formData.actual_start_date).toLocaleDateString('th-TH')}
                    </span>
                  </div>
                </div>
              </div>

              {/* Production Info */}
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl p-6">
                <h3 className="font-semibold text-green-900 mb-3 flex items-center gap-2">
                  <span>⚙️</span> ข้อมูลการผลิต
                </h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">จำนวนทีมงาน:</span>
                    <span className="ml-2 font-semibold text-gray-900">{formData.team_size} คน</span>
                  </div>
                  <div>
                    <span className="text-gray-600">กะการทำงาน:</span>
                    <span className="ml-2 font-semibold text-gray-900">
                      {formData.shift === 'day' ? 'กะเช้า' : formData.shift === 'night' ? 'กะดึก' : 'เต็มวัน'}
                    </span>
                  </div>
                  {formData.notes && (
                    <div className="col-span-2">
                      <span className="text-gray-600">หมายเหตุ:</span>
                      <p className="mt-1 text-gray-900">{formData.notes}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Materials Info */}
              <div className="bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-purple-200 rounded-xl p-6">
                <h3 className="font-semibold text-purple-900 mb-3 flex items-center gap-2">
                  <span>📦</span> วัสดุที่ขอเบิก
                </h3>
                <div className="text-sm">
                  <p className="text-gray-600 mb-2">จำนวนรายการ: <span className="font-semibold text-gray-900">{materials.length} รายการ</span></p>
                  <ul className="space-y-1">
                    {materials.slice(0, 3).map((m, i) => (
                      <li key={i} className="text-gray-700">
                        • {m.material_name}: {m.required_quantity} {m.unit}
                      </li>
                    ))}
                    {materials.length > 3 && (
                      <li className="text-gray-500 italic">และอีก {materials.length - 3} รายการ...</li>
                    )}
                  </ul>
                </div>
              </div>
            </div>

            {/* Important Note */}
            <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-lg mb-6">
              <div className="flex items-start gap-3">
                <span className="text-2xl">ℹ️</span>
                <div>
                  <p className="font-semibold text-blue-800">การดำเนินการ</p>
                  <ul className="text-sm text-blue-700 mt-2 space-y-1 list-disc list-inside">
                    <li>งานจะเปลี่ยนสถานะเป็น "กำลังผลิต"</li>
                    <li>คำขอเบิกวัสดุจะถูกส่งไปยังแผนกคลังโดยอัตโนมัติ</li>
                    <li>คุณสามารถอัพเดทความคืบหน้าได้ตลอดเวลา</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex gap-4">
              <button
                onClick={() => setStep(2)}
                disabled={submitting}
                className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-all duration-200 font-medium disabled:opacity-50"
              >
                ← ย้อนกลับ
              </button>
              <button
                onClick={handleSubmitRequest}
                disabled={submitting}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all duration-200 shadow-lg hover:shadow-xl font-medium disabled:opacity-50"
              >
                {submitting ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    กำลังดำเนินการ...
                  </span>
                ) : (
                  '✓ ยืนยันเริ่มงาน'
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}