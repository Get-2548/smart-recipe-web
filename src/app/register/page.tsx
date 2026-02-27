"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
  const [formData, setFormData] = useState({ name: "", email: "", password: "" });
  const router = useRouter();

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    
    // 1. ดึงรายชื่อผู้ใช้ทั้งหมดที่มีอยู่ก่อน
    const existingUsers = JSON.parse(localStorage.getItem("all_users") || "[]");

    // 2. เช็คว่าอีเมลนี้ซ้ำไหม
    const isDuplicate = existingUsers.find((u: any) => u.email === formData.email);
    if (isDuplicate) {
      alert("อีเมลนี้ถูกใช้ไปแล้วครับ!");
      return;
    }

    // 3. เพิ่มผู้ใช้ใหม่เข้าไปใน Array
    const newUsersList = [...existingUsers, formData];
    localStorage.setItem("all_users", JSON.stringify(newUsersList));

    // 4. ล็อกอินให้อัตโนมัติด้วยข้อมูลที่สมัคร
    localStorage.setItem("user", JSON.stringify({ name: formData.name, email: formData.email }));
    
    alert("สมัครสมาชิกและเข้าสู่ระบบสำเร็จ!");
    router.push("/");
    router.refresh();
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-100 p-6 font-sans">
      <div className="max-w-md w-full bg-white p-10 rounded-[2.5rem] shadow-2xl border-2 border-gray-100 flex flex-col gap-6 relative">
        <Link href="/" className="absolute top-6 left-8 text-gray-400 font-black hover:text-gray-900 transition-colors flex items-center gap-1">
          ⬅️ <span className="text-sm">กลับหน้าหลัก</span>
        </Link>

        <h1 className="text-4xl font-black text-center text-gray-900 mt-6 tracking-tighter">📝 REGISTER</h1>
        
        <form onSubmit={handleRegister} className="flex flex-col gap-5">
          <div className="flex flex-col gap-1">
            <label className="text-lg font-black text-gray-900">ชื่อผู้ใช้</label>
            <input required type="text" placeholder="ชื่อที่จะให้โชว์ในระบบ" className="w-full p-4 border-4 border-gray-200 rounded-2xl font-bold text-gray-900 outline-none focus:border-green-500 bg-white" onChange={(e) => setFormData({...formData, name: e.target.value})} />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-lg font-black text-gray-900">อีเมล</label>
            <input required type="email" placeholder="email@example.com" className="w-full p-4 border-4 border-gray-200 rounded-2xl font-bold text-gray-900 outline-none focus:border-green-500 bg-white" onChange={(e) => setFormData({...formData, email: e.target.value})} />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-lg font-black text-gray-900">รหัสผ่าน</label>
            <input required type="password" placeholder="******" className="w-full p-4 border-4 border-gray-200 rounded-2xl font-bold text-gray-900 outline-none focus:border-green-500 bg-white" onChange={(e) => setFormData({...formData, password: e.target.value})} />
          </div>

          <button className="w-full bg-green-600 text-white py-4 mt-2 rounded-2xl font-black text-xl shadow-lg hover:bg-green-700 active:scale-95 transition-all">
            ยืนยันการสมัคร
          </button>
        </form>

        <p className="text-center font-black text-gray-500 text-lg border-t-2 pt-6">
          เป็นสมาชิกอยู่แล้ว? <Link href="/login" className="text-green-600 hover:underline">เข้าสู่ระบบ</Link>
        </p>
      </div>
    </main>
  );
}