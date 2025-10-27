'use client';

import { useState, useEffect } from 'react';

export default function QRCodeDisplay({ materialId }) {
  const [qrCode, setQrCode] = useState('');
  const [loading, setLoading] = useState(false);

  const generateQRCode = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/materials/${materialId}/qrcode`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        setQrCode(data.qr_code);
      }
    } catch (error) {
      console.error('Generate QR Code error:', error);
    } finally {
      setLoading(false);
    }
  };

  const downloadQRCode = () => {
    const link = document.createElement('a');
    link.href = qrCode;
    link.download = `material-${materialId}-qr.png`;
    link.click();
  };

  return (
    <div className="text-center">
      {!qrCode ? (
        <button
          onClick={generateQRCode}
          disabled={loading}
          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition disabled:bg-gray-400"
        >
          {loading ? 'กำลังสร้าง...' : 'สร้าง QR Code'}
        </button>
      ) : (
        <div>
          <img src={qrCode} alt="QR Code" className="mx-auto mb-4" />
          <button
            onClick={downloadQRCode}
            className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition"
          >
            ดาวน์โหลด QR Code
          </button>
        </div>
      )}
    </div>
  );
}