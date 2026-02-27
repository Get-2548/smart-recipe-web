"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import toast, { Toaster } from "react-hot-toast";

export default function EditRecipePage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id; // ดึง ID ของเมนูจาก URL

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true); 
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    image_url: "",
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    prep_time: 0,
    cook_time: 0,
    servings: 1,
    dietary_type: "Normal", 
    ingredientsText: "",
    instructions: "",
    // ✨ เพิ่ม State สำหรับฟีเจอร์ใหม่
    difficulty: "Medium",
    video_url: "",
    allergens: [] as string[], // เก็บสารก่อภูมิแพ้เป็น Array
    tagsText: "", // รับค่า Tags จากช่องกรอกเป็นข้อความก่อน
  });

  // รายชื่อสารก่อภูมิแพ้ที่มีให้เลือก
  const availableAllergens = ["นม (Dairy)", "ถั่ว (Nuts)", "อาหารทะเล (Seafood)", "กลูเตน (Gluten)", "ไข่ (Egg)"];

  // 🔄 ดึงข้อมูลสูตรอาหารเดิมมาแสดง
  useEffect(() => {
    const fetchRecipe = async () => {
      if (!id) return;
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/recipes/${id}`);
        if (res.ok) {
          const data = await res.json();
          // แปลง ingredients ที่เป็น Array กลับเป็นข้อความ
          const ingredientsText = Array.isArray(data.ingredients) 
            ? data.ingredients.join("\n") 
            : data.ingredients || "";
            
          // ✨ แปลง tags ที่เป็น Array กลับเป็นข้อความคั่นด้วยลูกน้ำ
          const tagsText = Array.isArray(data.tags) 
            ? data.tags.join(", ") 
            : data.tags || "";

          setFormData({
            title: data.title || "",
            description: data.description || "",
            image_url: data.image_url || "",
            calories: data.calories || 0,
            protein: data.protein || 0,
            carbs: data.carbs || 0,
            fat: data.fat || 0,
            prep_time: data.prep_time || 0,
            cook_time: data.cook_time || 0,
            servings: data.servings || 1,
            dietary_type: data.dietary_type || "Normal", 
            ingredientsText: ingredientsText,
            instructions: data.instructions || "",
            // ✨ ดึงข้อมูลฟีเจอร์ใหม่มาแสดง
            difficulty: data.difficulty || "Medium",
            video_url: data.video_url || "",
            allergens: data.allergens || [],
            tagsText: tagsText,
          });
        } else {
          toast.error("ไม่พบข้อมูลสูตรอาหารนี้");
        }
      } catch (error) {
        console.error("Error fetching recipe:", error);
        toast.error("เกิดข้อผิดพลาดในการดึงข้อมูล");
      } finally {
        setFetching(false);
      }
    };

    fetchRecipe();
  }, [id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData({
      ...formData,
      [name]: type === "number" ? Number(value) : value,
    });
  };

  // ✨ ฟังก์ชันจัดการเวลาติ๊ก Checkbox สารก่อภูมิแพ้
  const handleAllergenToggle = (allergen: string) => {
    setFormData((prev) => {
      const currentAllergens = prev.allergens;
      if (currentAllergens.includes(allergen)) {
        return { ...prev, allergens: currentAllergens.filter(a => a !== allergen) };
      } else {
        return { ...prev, allergens: [...currentAllergens, allergen] };
      }
    });
  };

  // ✨ ระบบ AI Nutrition 
  const handleAICompute = () => {
    const t = formData.title.trim();
    if (!t) {
      toast.error("กรุณาพิมพ์ชื่อเมนูก่อน เพื่อให้ AI วิเคราะห์ครับ");
      return;
    }

    const foodDatabase = [
      { keys: ["ข้าวมันไก่"], data: { calories: 600, protein: 20, carbs: 65, fat: 25 } },
      { keys: ["ข้าวหมูแดง", "ข้าวหมูกรอบ"], data: { calories: 650, protein: 25, carbs: 70, fat: 30 } },
      { keys: ["ผัดไทย", "ผัดไท"], data: { calories: 550, protein: 18, carbs: 75, fat: 22 } },
      { keys: ["ต้มยำ"], data: { calories: 250, protein: 15, carbs: 10, fat: 12 } },
      { keys: ["ส้มตำ"], data: { calories: 120, protein: 5, carbs: 25, fat: 0 } },
      { keys: ["แกงเขียวหวาน", "พะแนง", "มัสมั่น"], data: { calories: 400, protein: 15, carbs: 20, fat: 30 } },
      { keys: ["ชาบู", "สุกี้", "หมูกระทะ"], data: { calories: 700, protein: 50, carbs: 20, fat: 40 } },
      { keys: ["ราดหน้า", "ผัดซีอิ๊ว"], data: { calories: 500, protein: 20, carbs: 60, fat: 20 } },
      { keys: ["ก๋วยเตี๋ยว", "บะหมี่"], data: { calories: 350, protein: 15, carbs: 40, fat: 10 } },
      { keys: ["ไข่เจียว"], data: { calories: 250, protein: 10, carbs: 2, fat: 22 } },
      { keys: ["ไข่ดาว", "ไข่ต้ม", "ไข่ตุ๋น"], data: { calories: 80, protein: 7, carbs: 1, fat: 5 } },
      { keys: ["กะเพรา", "กระเพรา"], data: { calories: 550, protein: 25, carbs: 40, fat: 25 } },
      { keys: ["ข้าวผัด"], data: { calories: 450, protein: 12, carbs: 60, fat: 15 } },
      { keys: ["ยำ", "พล่า", "ลาบ", "น้ำตก"], data: { calories: 150, protein: 15, carbs: 10, fat: 5 } },
      { keys: ["กุ้ง", "ทะเล", "หมึก", "ปู"], data: { calories: 250, protein: 25, carbs: 5, fat: 8 } },
      { keys: ["ไก่"], data: { calories: 350, protein: 30, carbs: 5, fat: 12 } },
      { keys: ["หมู"], data: { calories: 450, protein: 22, carbs: 5, fat: 28 } },
      { keys: ["เนื้อวัว", "เนื้อ"], data: { calories: 500, protein: 28, carbs: 0, fat: 35 } },
      { keys: ["สลัด", "ผัก"], data: { calories: 150, protein: 5, carbs: 20, fat: 5 } },
      { keys: ["ปลา", "แซลมอน"], data: { calories: 250, protein: 35, carbs: 2, fat: 10 } },
    ];

    let aiData = null;

    for (const item of foodDatabase) {
      if (item.keys.some(key => t.includes(key))) {
        aiData = item.data;
        break; 
      }
    }

    if (aiData) {
      setFormData((prev) => ({
        ...prev,
        ...aiData
      }));
      toast.success(`AI วิเคราะห์คีย์เวิร์ด "${t}" สำเร็จ!`);
    } else {
      toast.error("AI ยังไม่รู้จักเมนูนี้ คุณกรอกตัวเลขเองได้เลยครับ");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.ingredientsText.trim()) {
      toast.error("กรุณากรอก 'วัตถุดิบ' อย่างน้อย 1 อย่างครับ");
      return;
    }
    if (!formData.instructions.trim()) {
      toast.error("กรุณากรอก 'วิธีทำ' ด้วยครับ");
      return;
    }

    setLoading(true);
    const toastId = toast.loading("กำลังอัปเดตสูตรอาหาร..."); 

    try {
      const ingredientsArray = formData.ingredientsText
        .split("\n")
        .map(i => i.trim())
        .filter(i => i !== "");

      // ✨ แปลง Tags จากข้อความคั่นลูกน้ำ ให้กลายเป็น Array
      const tagsArray = formData.tagsText
        .split(",")
        .map(t => t.trim())
        .filter(t => t !== "");

      const payload = { 
        ...formData, 
        ingredients: ingredientsArray,
        tags: tagsArray // ส่ง Tags เป็น Array ไปให้ Backend
      };
      
      // ลบ Text จำลองออกก่อนส่งไป Backend
      delete (payload as any).ingredientsText;
      delete (payload as any).tagsText;
      
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/recipes/${id}`, {
        method: "PUT", 
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        toast.success("อัปเดตเมนูอาหารสำเร็จ!", { id: toastId });
        router.push("/");
        router.refresh();
      } else {
        toast.error("เกิดข้อผิดพลาด ไม่สามารถอัปเดตได้", { id: toastId });
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์", { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full border-2 border-gray-200 rounded-xl p-4 text-gray-700 bg-gray-50 focus:bg-white focus:border-green-500 focus:ring-4 focus:ring-green-100 outline-none text-base transition-all shadow-sm";
  const labelClass = "text-sm font-bold text-gray-700 mb-2 block uppercase tracking-wide";

  if (fetching) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-xl font-bold text-gray-500">กำลังโหลดข้อมูล... ⏳</div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 py-10 px-4 font-sans">
      <Toaster position="top-center" reverseOrder={false} />

      <div className="max-w-5xl mx-auto bg-white p-8 md:p-12 rounded-[2.5rem] shadow-xl border border-gray-100">
        
        {/* Header */}
        <div className="flex justify-between items-center mb-8 border-b border-gray-100 pb-6">
          <h1 className="text-3xl md:text-4xl font-extrabold text-gray-800 tracking-tight">✏️ แก้ไขเมนูอาหาร</h1>
          <Link href="/" className="bg-gray-100 px-5 py-2.5 rounded-full font-bold text-gray-500 hover:bg-red-50 hover:text-red-500 transition-all text-sm">
            ✕ ยกเลิก
          </Link>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-10">
          
          {/* 🌟 ข้อมูลทั่วไป */}
          <div className="grid md:grid-cols-2 gap-8 items-start">
            
            {/* ฝั่งซ้าย: ข้อมูล Text */}
            <div className="flex flex-col gap-6">
              <div>
                <label className={labelClass}>ชื่อเมนูอาหาร <span className="text-red-500">*</span></label>
                <input required name="title" value={formData.title} onChange={handleChange} className={inputClass} placeholder="เช่น ข้าวผัดไข่" />
              </div>
              
              <div>
                <label className={labelClass}>คำอธิบาย</label>
                <textarea name="description" value={formData.description} rows={3} onChange={handleChange} className={inputClass} placeholder="เล่าความอร่อยของเมนูนี้..." />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>หมวดหมู่ <span className="text-red-500">*</span></label>
                  <select name="dietary_type" value={formData.dietary_type} onChange={handleChange} className={inputClass}>
                    <option value="Normal">ทั่วไป</option>
                    <option value="Clean">คลีน</option>
                    <option value="Keto">คีโต</option>
                    <option value="Vegan">วีแกน</option>
                  </select>
                </div>
                {/* ✨ ช่องเลือกระดับความยาก */}
                <div>
                  <label className={labelClass}>ระดับความยาก <span className="text-red-500">*</span></label>
                  <select name="difficulty" value={formData.difficulty} onChange={handleChange} className={inputClass}>
                    <option value="Easy">🟢 ง่าย</option>
                    <option value="Medium">🟡 ปานกลาง</option>
                    <option value="Hard">🔴 ยาก</option>
                  </select>
                </div>
              </div>
            </div>
            
            {/* ฝั่งขวา: รูปภาพและวิดีโอ */}
            <div className="flex flex-col gap-6">
              <div>
                <label className={labelClass}>รูปภาพ (URL)</label>
                <input name="image_url" value={formData.image_url} onChange={handleChange} className={`${inputClass} truncate`} placeholder="วางลิงก์รูปภาพที่นี่" />
              </div>

              {/* ✨ ช่องใส่วิดีโอสอนทำ */}
              <div>
                <label className={labelClass}>วิดีโอสอนทำ (YouTube / TikTok URL)</label>
                <input name="video_url" value={formData.video_url} onChange={handleChange} className={`${inputClass} truncate`} placeholder="วางลิงก์วิดีโอที่นี่ (ถ้ามี)" />
              </div>
              
              {/* ล็อกความสูงไว้ที่ 180px เผื่อที่ให้ช่องวิดีโอด้านบน */}
              <div className="w-full h-[180px] bg-gray-50 rounded-2xl border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden transition-all hover:bg-gray-100 shadow-sm">
                {formData.image_url ? (
                  <img src={formData.image_url} className="w-full h-full object-cover" alt="Preview" />
                ) : (
                  <div className="text-center text-gray-400 p-4">
                    <span className="block text-4xl mb-2">📸</span>
                    <span className="text-sm font-medium">ตัวอย่างรูป</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ✨ ส่วนใหม่: Tags และ ข้อมูลสารก่อภูมิแพ้ */}
          <div className="bg-amber-50/50 p-6 md:p-8 rounded-3xl border border-amber-100">
            <div className="grid md:grid-cols-2 gap-8">
              {/* ป้ายกำกับ (Tags) */}
              <div>
                <label className="text-lg font-bold text-amber-800 mb-2 flex items-center gap-2">🏷️ ป้ายกำกับ (Tags)</label>
                <p className="text-xs text-amber-600 mb-3">คั่นแต่ละคำด้วยเครื่องหมายลูกน้ำ (,) เช่น: อาหารเช้า, เด็กหอ, ลดน้ำหนัก</p>
                <input 
                  name="tagsText" 
                  value={formData.tagsText} 
                  onChange={handleChange} 
                  className={`${inputClass} border-amber-200 focus:border-amber-500 focus:ring-amber-100`} 
                  placeholder="ทำง่าย, อกไก่, เมนูวันหยุด" 
                />
              </div>

              {/* ข้อมูลสารก่อภูมิแพ้ (Allergens) */}
              <div>
                <label className="text-lg font-bold text-amber-800 mb-2 flex items-center gap-2">⚠️ ข้อมูลสารก่อภูมิแพ้</label>
                <p className="text-xs text-amber-600 mb-3">เลือกส่วนผสมที่อาจก่อให้เกิดอาการแพ้ในเมนูนี้</p>
                <div className="flex flex-wrap gap-3">
                  {availableAllergens.map((allergen) => (
                    <label key={allergen} className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl border border-amber-200 cursor-pointer hover:bg-amber-50 transition-all shadow-sm">
                      <input 
                        type="checkbox" 
                        checked={formData.allergens.includes(allergen)}
                        onChange={() => handleAllergenToggle(allergen)}
                        className="w-5 h-5 text-amber-600 rounded border-gray-300 focus:ring-amber-500"
                      />
                      <span className="text-sm font-medium text-gray-700">{allergen}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 🕒 ส่วนข้อมูลเวลาและจำนวนเสิร์ฟ */}
          <div className="bg-emerald-50/50 p-6 md:p-8 rounded-3xl border border-emerald-100">
            <h2 className="text-xl font-bold text-emerald-800 mb-6 flex items-center gap-2">
              🕒 ข้อมูลการเตรียมและปรุงอาหาร
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="flex flex-col gap-2">
                <label className="font-bold text-emerald-700 text-xs uppercase tracking-wider">⌛ เวลาเตรียม (นาที)</label>
                <input type="number" name="prep_time" value={formData.prep_time} onChange={handleChange} className={`${inputClass} border-emerald-200 focus:border-emerald-500 focus:ring-emerald-100`} />
              </div>
              <div className="flex flex-col gap-2">
                <label className="font-bold text-emerald-700 text-xs uppercase tracking-wider">🍳 เวลาปรุง (นาที)</label>
                <input type="number" name="cook_time" value={formData.cook_time} onChange={handleChange} className={`${inputClass} border-emerald-200 focus:border-emerald-500 focus:ring-emerald-100`} />
              </div>
              <div className="flex flex-col gap-2">
                <label className="font-bold text-emerald-700 text-xs uppercase tracking-wider">🍽️ สำหรับ (ท่าน)</label>
                <input type="number" name="servings" value={formData.servings} onChange={handleChange} className={`${inputClass} border-emerald-200 focus:border-emerald-500 focus:ring-emerald-100`} />
              </div>
            </div>
          </div>

          {/* 📊 โภชนาการ */}
          <div className="bg-blue-50/50 p-6 md:p-8 rounded-3xl border border-blue-100">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
              <h2 className="text-xl font-bold text-blue-800 flex items-center gap-2">
                📊 ข้อมูลโภชนาการ
              </h2>
              <button 
                type="button" 
                onClick={handleAICompute} 
                className="bg-blue-600 text-white px-6 py-2.5 rounded-xl font-bold text-sm hover:bg-blue-700 transition-all shadow-md active:scale-95 flex items-center gap-2"
              >
                ✨ AI วิเคราะห์อัตโนมัติ
              </button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="flex flex-col gap-2">
                <label className="font-bold text-blue-700 text-xs uppercase tracking-wider">Calories</label>
                <input type="number" name="calories" value={formData.calories} onChange={handleChange} className={`${inputClass} border-blue-200 focus:border-blue-500 focus:ring-blue-100`} />
              </div>
              <div className="flex flex-col gap-2">
                <label className="font-bold text-blue-700 text-xs uppercase tracking-wider">Protein (g)</label>
                <input type="number" name="protein" value={formData.protein} onChange={handleChange} className={`${inputClass} border-blue-200 focus:border-blue-500 focus:ring-blue-100`} />
              </div>
              <div className="flex flex-col gap-2">
                <label className="font-bold text-blue-700 text-xs uppercase tracking-wider">Carbs (g)</label>
                <input type="number" name="carbs" value={formData.carbs} onChange={handleChange} className={`${inputClass} border-blue-200 focus:border-blue-500 focus:ring-blue-100`} />
              </div>
              <div className="flex flex-col gap-2">
                <label className="font-bold text-blue-700 text-xs uppercase tracking-wider">Fat (g)</label>
                <input type="number" name="fat" value={formData.fat} onChange={handleChange} className={`${inputClass} border-blue-200 focus:border-blue-500 focus:ring-blue-100`} />
              </div>
            </div>
          </div>

          {/* วัตถุดิบและวิธีทำ */}
          <div className="grid md:grid-cols-2 gap-8">
            <div className="flex flex-col gap-2">
              <label className="text-base font-bold text-gray-800 flex items-center gap-2">
                🛒 วัตถุดิบ <span className="text-xs font-normal text-gray-500 bg-gray-100 px-2 py-1 rounded-md">(เคาะบรรทัดแยก)</span>
              </label>
              <textarea required name="ingredientsText" value={formData.ingredientsText} rows={6} onChange={handleChange} className={inputClass} placeholder="เช่น&#10;อกไก่ 200ก.&#10;น้ำปลา 1 ช้อน" />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-base font-bold text-gray-800 flex items-center gap-2">
                👩‍🍳 วิธีทำ
              </label>
              <textarea required name="instructions" value={formData.instructions} rows={6} onChange={handleChange} className={inputClass} placeholder="1. ล้างไก่ให้สะอาด&#10;2. นำไปย่างจนสุก..." />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading} 
            className="w-full bg-blue-600 text-white font-bold py-5 rounded-2xl text-xl shadow-[0_8px_20px_rgba(37,99,235,0.25)] hover:bg-blue-700 hover:shadow-[0_12px_25px_rgba(37,99,235,0.35)] hover:-translate-y-0.5 transition-all active:scale-95 disabled:bg-gray-300 disabled:shadow-none disabled:transform-none mt-4"
          >
            {loading ? "กำลังอัปเดต..." : "💾 บันทึกการแก้ไข"}
          </button>
        </form>
      </div>
    </main>
  );
}