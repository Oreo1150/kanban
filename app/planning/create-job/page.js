'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';

export default function CreateJobPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    product_id: '',
    quantity_planned: '',
    start_date: '',
    end_date: '',
    assigned_to: '',
    notes: '',
    priority: 'medium'
  });

  const [calculatedMaterials, setCalculatedMaterials] = useState([]);
  const [jobId, setJobId] = useState(null);

  useEffect(() => {
    fetchProducts();
    fetchUsers();
  }, []);

  const fetchProducts = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/products', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setProducts(data);
      }
    } catch (error) {
      console.error('Fetch products error:', error);
    }
  };

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/users?role=production', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setUsers(data);
      }
    } catch (error) {
      console.error('Fetch users error:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      
      const response = await fetch('/api/production/jobs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      if (!response.ok) throw new Error('Failed to create job');

      const data = await response.json();
      setJobId(data.job_id);

      // คำนวณวัสดุจาก BOM
      const materialsResponse = await fetch(
        `/api/production/jobs/${data.job_id}/calculate-materials`,
        {
          headers: { 'Authorization': `Bearer ${token}` }
        }
      );

      if (materialsResponse.ok) {
        const materialsData = await materialsResponse.json();
        setCalculatedMaterials(materialsData.materials || []);
        setStep(2);
      }

    } catch (error) {
      console.error('Create job error:', error);
      alert('เกิดข้อผิดพลาดในการสร้างงาน');
    } finally {
      setLoading(false);
    }
  };

  const confirmJob = () => {
    router.push(`/planning`);
  };

  const getPriorityColor = (priority) => {
    const colors = {
      low: 'from-gray-400 to-gray-500',
      medium: 'from-blue-500 to-blue-600',
      high: 'from-orange-500 to-orange-600',
      urgent: 'from-red-500 to-red-600'
    };
    return colors[priority] || colors.medium;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50">
      <Navbar />
      
      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-center gap-4">
            {/* Step 1 */}
            <div className="flex items-center">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold transition-all duration-300 ${
                step >= 1 
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg scale-110' 
                  : 'bg-gray-200 text-gray-500'
              }`}>
                {step > 1 ? '✓' : '1'}
              </div>
              <span className={`ml-3 font-medium ${step >= 1 ? 'text-blue-600' : 'text-gray-400'}`}>
                ข้อมูลการผลิต
              </span>
            </div>
            
            <div className={`w-24 h-1 rounded-full transition-all duration-500 ${
              step >= 2 ? 'bg-gradient-to-r from-blue-600 to-indigo-600' : 'bg-gray-300'
            }`}></div>
            
            {/* Step 2 */}
            <div className="flex items-center">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold transition-all duration-300 ${
                step >= 2 
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg scale-110' 
                  : 'bg-gray-200 text-gray-500'
              }`}>
                2
              </div>
              <span className={`ml-3 font-medium ${step >= 2 ? 'text-blue-600' : 'text-gray-400'}`}>
                คำนวณวัสดุ (BOM)
              </span>
            </div>

            <div className={`w-24 h-1 rounded-full transition-all duration-500 ${
              step >= 3 ? 'bg-gradient-to-r from-blue-600 to-indigo-600' : 'bg-gray-300'
            }`}></div>

            {/* Step 3 */}
            <div className="flex items-center">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold transition-all duration-300 ${
                step >= 3 
                  ? 'bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg scale-110' 
                  : 'bg-gray-200 text-gray-500'
              }`}>
                3
              </div>
              <span className={`ml-3 font-medium ${step >= 3 ? 'text-green-600' : 'text-gray-400'}`}>
                ยืนยัน
              </span>
            </div>
          </div>
        </div>

        {/* Step 1: Form */}
        {step === 1 && (
          <div className="bg-white rounded-2xl shadow-xl p-8 transform transition-all duration-500 animate-fadeIn">
            <div className="mb-6">
              <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                สร้างงานการผลิตใหม่
              </h2>
              <p className="text-gray-600 mt-2">กรอกข้อมูลรายละเอียดการผลิต</p>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Product Select */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    สินค้า <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.product_id}
                    onChange={(e) => setFormData({...formData, product_id: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 transition-colors bg-white text-gray-800"
                    required
                  >
                    <option value="">เลือกสินค้า</option>
                    {products.map(product => (
                      <option key={product.product_id} value={product.product_id}>
                        {product.product_name} ({product.product_code})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Quantity */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    จำนวนที่ต้องผลิต <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={formData.quantity_planned}
                    onChange={(e) => setFormData({...formData, quantity_planned: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 transition-colors text-gray-800"
                    min="1"
                    placeholder="0"
                    required
                  />
                </div>

                {/* Start Date */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    วันที่เริ่มผลิต
                  </label>
                  <input
                    type="date"
                    value={formData.start_date}
                    onChange={(e) => setFormData({...formData, start_date: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 transition-colors text-gray-800"
                  />
                </div>

                {/* End Date */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    วันที่ต้องเสร็จ
                  </label>
                  <input
                    type="date"
                    value={formData.end_date}
                    onChange={(e) => setFormData({...formData, end_date: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 transition-colors text-gray-800"
                  />
                </div>

                {/* Assigned To */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    ผู้รับผิดชอบ
                  </label>
                  <select
                    value={formData.assigned_to}
                    onChange={(e) => setFormData({...formData, assigned_to: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 transition-colors bg-white text-gray-800"
                  >
                    <option value="">เลือกผู้รับผิดชอบ</option>
                    {users.map(user => (
                      <option key={user.user_id} value={user.user_id}>
                        {user.full_name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Priority */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    ความสำคัญ
                  </label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({...formData, priority: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 transition-colors bg-white text-gray-800"
                  >
                    <option value="low">ต่ำ</option>
                    <option value="medium">ปานกลาง</option>
                    <option value="high">สูง</option>
                    <option value="urgent">เร่งด่วน</option>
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
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 transition-colors resize-none text-gray-800"
                  placeholder="หมายเหตุเพิ่มเติม..."
                ></textarea>
              </div>

              {/* Buttons */}
              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => router.back()}
                  className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-all duration-200 font-medium"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-lg hover:shadow-xl font-medium disabled:opacity-50"
                >
                  {loading ? 'กำลังสร้าง...' : 'ถัดไป →'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Step 2: Material Calculation */}
        {step === 2 && (
          <div className="bg-white rounded-2xl shadow-xl p-8 transform transition-all duration-500 animate-fadeIn">
            <div className="mb-6">
              <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                รายการวัสดุที่ต้องใช้
              </h2>
              <p className="text-gray-600 mt-2">คำนวณจาก BOM อัตโนมัติ</p>
            </div>
            
            {/* Summary */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-xl p-6 mb-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-gray-600">จำนวนที่ต้องผลิต</p>
                  <p className="text-3xl font-bold text-blue-600">{formData.quantity_planned} ชิ้น</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">จำนวนรายการวัสดุ</p>
                  <p className="text-3xl font-bold text-indigo-600">{calculatedMaterials.length} รายการ</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">สถานะวัสดุ</p>
                  {calculatedMaterials.every(m => m.is_sufficient) ? (
                    <p className="text-2xl font-bold text-green-600 flex items-center gap-2">
                      ✓ เพียงพอทั้งหมด
                    </p>
                  ) : (
                    <p className="text-2xl font-bold text-red-600 flex items-center gap-2">
                      ⚠️ ไม่เพียงพอบางรายการ
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Materials Table */}
            <div className="overflow-hidden rounded-xl border-2 border-gray-200">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">รหัสวัสดุ</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">ชื่อวัสดุ</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase">ต้องใช้</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase">คงเหลือ</th>
                    <th className="px-4 py-3 text-center text-xs font-semibold text-gray-700 uppercase">สถานะ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {calculatedMaterials.map((material, index) => (
                    <tr key={index} className={material.is_sufficient ? 'bg-white' : 'bg-red-50'}>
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
                            <span>✓</span> เพียงพอ
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-3 py-1 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-full text-xs font-semibold shadow-md">
                            <span>✗</span> ไม่เพียงพอ
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Warning */}
            {!calculatedMaterials.every(m => m.is_sufficient) && (
              <div className="mt-6 bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded-lg">
                <div className="flex items-start gap-3">
                  <span className="text-2xl">⚠️</span>
                  <div>
                    <p className="font-semibold text-yellow-800">มีวัสดุบางรายการไม่เพียงพอ</p>
                    <p className="text-sm text-yellow-700 mt-1">กรุณาตรวจสอบและสั่งซื้อวัสดุเพิ่มเติม หรือดำเนินการต่อหากต้องการ</p>
                  </div>
                </div>
              </div>
            )}

            {/* Buttons */}
            <div className="flex gap-4 pt-6">
              <button
                onClick={() => setStep(1)}
                className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-all duration-200 font-medium"
              >
                ← ย้อนกลับ
              </button>
              <button
                onClick={confirmJob}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl hover:from-green-600 hover:to-green-700 transition-all duration-200 shadow-lg hover:shadow-xl font-medium"
              >
                ✓ ยืนยันสร้างงาน
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}