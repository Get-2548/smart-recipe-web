"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import toast, { Toaster } from "react-hot-toast";

export default function EditRecipePage() {
  const router = useRouter();
  const params = useParams();
  const recipeId = params.id; // ดึง ID จาก URL /edit/123

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    image_url: "",
    calories: 0,
    prep_time: 0,
    cook_time: 0,
    dietary_type: "Normal",
  });

  // 1. ดึงข้อมูลเดิมมาแสดงในฟอร์ม
  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (!savedUser) {
      router.push("/login");
      return;
    }

    if (recipeId) {
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/recipes/${recipeId}`)
        .then((res) => {
          if (!res.ok) throw new Error("ไม่พบสูตรอาหาร");
          return res.json();
        })
        .then((data) => {
          setFormData({
            title: data.title || "",
            description: data.description || "",
            image_url: data.image_url || "",
            calories: data.calories || 0,
            prep_time: data.prep_time || 0,
            cook_time: data.cook_time || 0,
            dietary_type: data.dietary_type || "Normal",
          });
          setLoading(false);
        })
        .catch((error) => {
          console.error("Error:", error);
          toast.error("ดึงข้อมูลไม่สำเร็จ");
          setLoading(false);
        });
    }
  }, [recipeId, router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const parsedValue = type === "number" ? Number(value) : value;
    setFormData((prev) => ({ ...prev, [name]: parsedValue }));
  };

  // 2. ฟังก์ชันบันทึกการแก้ไข
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/recipes/${recipeId}`, {
        method: "PUT", // ใช้ PUT ในการอัปเดตข้อมูลเดิม
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) throw new Error("อัปเดตไม่สำเร็จ");

      toast.success("บันทึกการแก้ไขเรียบร้อย! ✨");
      setTimeout(() => router.push("/profile"), 1500);
    } catch (error) {
      toast.error("เกิดข้อผิดพลาดในการบันทึก");
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 font-bold text-gray-500">
      <span className="animate-spin mr-2">⏳</span> กำลังโหลดข้อมูล...
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4 font-sans">
      <Toaster position="top-center" />
      <div className="max-w-3xl mx-auto">
        
        {/* ปุ่มกลับ */}
        <div className="mb-6">
          <Link href="/profile" className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-800 font-bold bg-white px-5 py-2.5 rounded-full shadow-sm border border-gray-100 transition-all">
            <span>⬅️</span> กลับไปหน้าโปรไฟล์
          </Link>
        </div>

        <div className="bg-white rounded-[2.5rem] shadow-xl border border-gray-100 overflow-hidden">
          {/* Header */}
          <div className="bg-orange-50 p-8 md:p-10 border-b border-orange-100 flex items-center gap-4">
            <span className="text-5xl">✏️</span>
            <div>
              <h1 className="text-3xl font-black text-gray-800 tracking-tight">แก้ไขเมนูอาหาร</h1>
              <p className="text-orange-600 font-medium mt-1">อัปเดตข้อมูลสูตรอาหารของคุณให้ถูกต้อง</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-8 md:p-10 space-y-6">
            {/* ชื่อเมนู */}
            <div>
              <label className="block text-gray-700 font-bold mb-2 ml-2">ชื่อเมนูอาหาร</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                className="w-full p-4 rounded-2xl border-2 border-gray-100 font-bold text-gray-800 focus:border-orange-400 outline-none transition bg-gray-50 focus:bg-white"
                required
              />
            </div>

            {/* คำอธิบาย */}
            <div>
              <label className="block text-gray-700 font-bold mb-2 ml-2">คำอธิบาย</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={3}
                className="w-full p-4 rounded-2xl border-2 border-gray-100 font-medium text-gray-800 focus:border-orange-400 outline-none transition bg-gray-50 focus:bg-white resize-none"
                required
              />
            </div>

            {/* URL รูปภาพ */}
            <div>
              <label className="block text-gray-700 font-bold mb-2 ml-2">URL รูปภาพ</label>
              <input
                type="url"
                name="image_url"
                value={formData.image_url}
                onChange={handleChange}
                className="w-full p-4 rounded-2xl border-2 border-gray-100 font-medium text-gray-800 focus:border-orange-400 outline-none transition bg-gray-50 focus:bg-white text-sm"
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* หมวดหมู่ */}
              <div>
                <label className="block text-gray-700 font-bold mb-2 ml-2">หมวดหมู่</label>
                <select
                  name="dietary_type"
                  value={formData.dietary_type}
                  onChange={handleChange}
                  className="w-full p-4 rounded-2xl border-2 border-gray-100 font-bold text-gray-800 focus:border-orange-400 outline-none transition bg-gray-50 focus:bg-white cursor-pointer"
                >
                  <option value="Normal">ทั่วไป</option>
                  <option value="Clean">คลีน</option>
                  <option value="Keto">คีโต</option>
                  <option value="Vegan">วีแกน</option>
                </select>
              </div>

              {/* แคลอรี่ */}
              <div>
                <label className="block text-gray-700 font-bold mb-2 ml-2">แคลอรี่ (kcal)</label>
                <input
                  type="number"
                  name="calories"
                  value={formData.calories}
                  onChange={handleChange}
                  className="w-full p-4 rounded-2xl border-2 border-gray-100 font-bold text-gray-800 focus:border-orange-400 outline-none transition bg-gray-50 focus:bg-white"
                  required
                />
              </div>
            </div>

            {/* ปุ่มกด */}
            <div className="pt-8 flex flex-col sm:flex-row gap-4 border-t border-gray-50">
              <Link href="/profile" className="flex-1 text-center py-4 rounded-2xl font-bold text-gray-500 bg-gray-100 hover:bg-gray-200 transition-colors">
                ยกเลิก
              </Link>
              <button
                type="submit"
                disabled={saving}
                className={`flex-1 py-4 rounded-2xl font-bold text-white shadow-md transition-all ${
                  saving ? "bg-orange-300 cursor-not-allowed" : "bg-orange-500 hover:bg-orange-600 hover:-translate-y-1"
                }`}
              >
                {saving ? "⏳ กำลังบันทึก..." : "💾 บันทึกการแก้ไข"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}