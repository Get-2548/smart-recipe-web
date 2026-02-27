"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import toast, { Toaster } from "react-hot-toast";

export default function EditProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const [formData, setFormData] = useState({
    name: "",
    bio: "",
    email: "",
  });

  useEffect(() => {
    // ดึงข้อมูลเดิมจาก LocalStorage มาแสดงในฟอร์ม
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setFormData({
        name: parsedUser.name || "",
        bio: parsedUser.bio || "",
        email: parsedUser.email || "",
      });
      setLoading(false);
    } else {
      router.push("/");
    }
  }, [router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      // 1. อัปเดตข้อมูลใน LocalStorage เพื่อให้หน้า Profile นำไปแสดงผลทันที
      const savedUser = localStorage.getItem("user");
      if (savedUser) {
        const parsedUser = JSON.parse(savedUser);
        const updatedUser = { 
          ...parsedUser, 
          name: formData.name, 
          bio: formData.bio 
        };
        localStorage.setItem("user", JSON.stringify(updatedUser));
      }

      /* // 2. (ถ้าคุณมี API Backend สำหรับอัปเดต User ให้เปิดคอมเมนต์โค้ดส่วนนี้)
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/${formData.email}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: formData.name, bio: formData.bio }),
      });
      */

      toast.success("อัปเดตโปรไฟล์สำเร็จ! 🎉");
      
      // ดีเลย์ 1 วินาทีให้เห็นข้อความสำเร็จก่อนเด้งกลับไปหน้าโปรไฟล์
      setTimeout(() => {
        router.push("/profile");
      }, 1000);

    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error("เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง");
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <span className="animate-spin text-3xl mr-3">⏳</span> 
        <span className="font-bold text-gray-500">กำลังโหลดข้อมูล...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans flex flex-col items-center justify-center p-6">
      <Toaster position="top-center" />

      {/* ปุ่มกลับหน้าโปรไฟล์ */}
      <div className="w-full max-w-xl mb-6">
        <Link href="/profile" className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-800 font-bold transition-colors">
          <span>⬅️</span> ย้อนกลับ
        </Link>
      </div>

      {/* การ์ดฟอร์มแก้ไขโปรไฟล์ */}
      <div className="bg-white w-full max-w-xl rounded-[2.5rem] shadow-xl border border-gray-100 p-8 md:p-12">
        <div className="text-center mb-10">
          <div className="w-24 h-24 bg-[#00c853] rounded-full mx-auto flex items-center justify-center text-white text-5xl font-bold shadow-lg mb-6">
            {formData.name ? formData.name[0].toUpperCase() : formData.email[0].toUpperCase()}
          </div>
          <h1 className="text-3xl font-black text-gray-800">แก้ไขโปรไฟล์</h1>
          <p className="text-gray-500 mt-2">ปรับแต่งข้อมูลส่วนตัวของคุณให้คนอื่นรู้จักมากขึ้น</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* ช่องกรอกชื่อ */}
          <div>
            <label className="block text-gray-700 font-bold mb-2 ml-2">ชื่อผู้ใช้ (Display Name)</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="เช่น mew_cooks"
              className="w-full p-4 rounded-2xl border-2 border-gray-200 font-medium text-gray-800 focus:border-[#00c853] outline-none transition bg-gray-50 focus:bg-white"
              required
            />
          </div>

          {/* ช่องกรอกคำอธิบายตัวเอง */}
          <div>
            <label className="block text-gray-700 font-bold mb-2 ml-2">คำอธิบายตัวเอง (Bio)</label>
            <textarea
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              placeholder="ชอบทำอาหารง่ายๆ สไตล์เด็กหอ..."
              rows={4}
              className="w-full p-4 rounded-2xl border-2 border-gray-200 font-medium text-gray-800 focus:border-[#00c853] outline-none transition bg-gray-50 focus:bg-white resize-none"
            />
          </div>

          {/* อีเมล (แสดงอย่างเดียว แก้ไขไม่ได้) */}
          <div>
            <label className="block text-gray-400 font-bold mb-2 ml-2">อีเมล (ไม่สามารถแก้ไขได้)</label>
            <input
              type="email"
              value={formData.email}
              disabled
              className="w-full p-4 rounded-2xl border-2 border-gray-100 font-medium text-gray-400 bg-gray-100 cursor-not-allowed"
            />
          </div>

          <div className="pt-4 flex gap-4">
            <Link href="/profile" className="flex-1 text-center py-4 rounded-2xl font-bold text-gray-500 bg-gray-100 hover:bg-gray-200 transition">
              ยกเลิก
            </Link>
            <button
              type="submit"
              disabled={saving}
              className={`flex-1 py-4 rounded-2xl font-bold text-white shadow-md transition-all flex justify-center items-center gap-2 ${
                saving ? "bg-green-400 cursor-not-allowed" : "bg-[#00c853] hover:bg-green-600 hover:-translate-y-1 hover:shadow-lg"
              }`}
            >
              {saving ? (
                <><span className="animate-spin">⏳</span> กำลังบันทึก...</>
              ) : (
                "💾 บันทึกข้อมูล"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}