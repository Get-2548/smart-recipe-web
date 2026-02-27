"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const [creds, setCreds] = useState({ email: "", password: "" });
  const router = useRouter();
  
  // เพิ่ม State สำหรับควบคุม Modal แจ้งเตือนข้อผิดพลาด
  const [showErrorModal, setShowErrorModal] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const users = JSON.parse(localStorage.getItem("all_users") || "[]");
    const found = users.find((u: any) => u.email === creds.email && u.password === creds.password);

    if (found) {
      localStorage.setItem("user", JSON.stringify({ name: found.name, email: found.email }));
      router.push("/"); 
      router.refresh();
    } else {
      // 🛑 เปลี่ยนจาก alert() เป็นการเปิด Modal แทน
      setShowErrorModal(true);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50 p-6 relative">
      <Link href="/" className="absolute top-8 left-8 text-gray-400 font-black hover:text-gray-900 transition-all flex items-center gap-2">
        <span>⬅️</span> กลับหน้าหลัก
      </Link>
      
      <div className="max-w-md w-full bg-white px-10 py-12 rounded-[3rem] shadow-[0_20px_50px_rgba(0,0,0,0.05)] border-2 border-gray-100 flex flex-col gap-8">
        
        <div className="flex flex-col items-center gap-2">
          <h1 className="text-5xl font-black text-gray-900 flex items-center gap-3">
            🔐 LOGIN
          </h1>
        </div>
        
        <form onSubmit={handleLogin} className="flex flex-col gap-6 w-full">
          {/* ช่องกรอกอีเมล */}
          <div className="flex flex-col gap-2">
            <label className="text-lg font-black text-gray-700 ml-2">อีเมล</label>
            <input 
              required 
              type="email" 
              placeholder="example@email.com"
              className="w-full px-5 py-4 bg-gray-50 border-4 border-gray-100 rounded-2xl font-bold text-gray-900 outline-none focus:border-green-500 focus:bg-white transition-all" 
              onChange={(e) => setCreds({...creds, email: e.target.value})} 
            />
          </div>
          
          {/* ช่องกรอกรหัสผ่าน */}
          <div className="flex flex-col gap-2">
            <label className="text-lg font-black text-gray-700 ml-2">รหัสผ่าน</label>
            <input 
              required 
              type="password" 
              placeholder="••••••••"
              className="w-full px-5 py-4 bg-gray-50 border-4 border-gray-100 rounded-2xl font-bold text-gray-900 outline-none focus:border-green-500 focus:bg-white transition-all" 
              onChange={(e) => setCreds({...creds, password: e.target.value})} 
            />
          </div>
          
          <button className="w-full bg-green-600 text-white py-4 mt-4 rounded-2xl font-black text-xl shadow-[0_10px_20px_rgba(22,163,74,0.2)] hover:bg-green-700 hover:-translate-y-1 transition-all active:scale-95">
            เข้าสู่ระบบ
          </button>
        </form>
        
        <p className="text-center font-bold text-gray-400 border-t-2 border-gray-100 pt-6">
          ยังไม่มีบัญชี? <Link href="/register" className="text-green-600 font-black hover:underline">สมัครสมาชิกที่นี่</Link>
        </p>
      </div>

      {/* 🛑 Modal: แจ้งเตือนเมื่อล็อกอินผิดพลาด */}
      {showErrorModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white p-10 rounded-[2.5rem] max-w-sm w-full text-center shadow-2xl border-4 border-red-100">
            <div className="text-7xl mb-4">❌</div>
            <h3 className="text-3xl font-black text-gray-900 mb-2">เข้าสู่ระบบล้มเหลว</h3>
            <p className="text-gray-500 font-bold mb-8">อีเมลหรือรหัสผ่านไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง</p>
            <button 
              onClick={() => setShowErrorModal(false)} 
              className="w-full py-4 bg-red-500 text-white rounded-2xl font-black text-xl shadow-lg hover:bg-red-600 transition-all"
            >
              ตกลง
            </button>
          </div>
        </div>
      )}
    </main>
  );
}