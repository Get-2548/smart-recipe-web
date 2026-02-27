"use client";

import React, { use, useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

// 🌟 1. เพิ่มชุดข้อมูลจำลอง (Mock Data) รีวิวหน้าม้าไว้ตรงนี้
const INITIAL_MOCK_REVIEWS = [
  {
    id: 1708500000001,
    userName: "แม่บ้านสายชิล",
    rating: 5,
    comment: "สูตรนี้ทำตามง่ายมากเลยค่ะ รสชาติอร่อยถูกปากคนที่บ้านสุดๆ เด็กๆ ขอเบิ้ลข้าวกันหมดเลย!",
    date: "20 ก.พ. 2569"
  },
  {
    id: 1708500000002,
    userName: "เชฟเคน มือใหม่",
    rating: 4,
    comment: "สัดส่วนเครื่องปรุงเป๊ะมากครับ แต่อาจจะต้องลดเค็มลงนิดนึงสำหรับคนไม่ชอบรสจัด โดยรวมทำออกมาแล้วหน้าตาดูดีเลย",
    date: "18 ก.พ. 2569"
  },
  {
    id: 1708500000003,
    userName: "น้องน้ำ เข้าครัว",
    rating: 5,
    comment: "อธิบายวิธีทำละเอียดมากค่ะ มือใหม่หัดเข้าครัวแบบหนูก็ทำตามได้สบายๆ ขอบคุณที่แบ่งปันสูตรอร่อยๆ นะคะ 🙏",
    date: "15 ก.พ. 2569"
  }
];

export default function RecipeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const resolvedParams = use(params);
  
  const [recipe, setRecipe] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [liked, setLiked] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  
  // ✨ State สำหรับคำนวณจำนวนเสิร์ฟ
  const [currentServings, setCurrentServings] = useState(1);

  // 🌟 State สำหรับระบบรีวิวและคอมเมนต์
  const [reviews, setReviews] = useState<any[]>([]);
  const [rating, setRating] = useState(5); // ค่าเริ่มต้น 5 ดาว
  const [comment, setComment] = useState("");

  useEffect(() => {
    // 1. ดึงข้อมูลสูตรอาหารจาก API
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/recipes/${resolvedParams.id}`)
      .then((res) => res.json())
      .then((data) => {
        // ✨ ระบบแปลงข้อมูล: ป้องกัน API ส่งข้อมูลมาเป็น String แทนที่จะเป็น Array
        const sanitizeToArray = (field: any) => {
          if (Array.isArray(field)) return field;
          if (typeof field === "string") {
            try { return JSON.parse(field); } 
            catch { return field.split(",").map((item) => item.trim()).filter(Boolean); }
          }
          return [];
        };

        data.tags = sanitizeToArray(data.tags);
        data.ingredients = sanitizeToArray(data.ingredients);
        data.allergens = sanitizeToArray(data.allergens);

        setRecipe(data);
        setCurrentServings(data.servings || 1); // ตั้งค่าเริ่มต้นตามสูตร
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching recipe:", error);
        setLoading(false);
      });

    // 2. ดึงสถานะการถูกใจ (แยกตามอีเมลผู้ใช้)
    const savedUser = JSON.parse(localStorage.getItem("user") || "{}");
    const userEmail = savedUser.email || "guest";
    const savedLike = localStorage.getItem(`liked_${userEmail}_recipe_${resolvedParams.id}`);
    if (savedLike === "true") setLiked(true);

    // 🌟 3. ดึงข้อมูลรีวิว (แก้ไขให้แสดง Mock Data ถ้ายังไม่มีใครเมนต์)
    const savedReviewsString = localStorage.getItem(`reviews_recipe_${resolvedParams.id}`);
    if (savedReviewsString && savedReviewsString !== "[]") {
      setReviews(JSON.parse(savedReviewsString));
    } else {
      setReviews(INITIAL_MOCK_REVIEWS); // ถ้าไม่มีคอมเมนต์ ให้ใช้หน้าม้า
    }
  }, [resolvedParams.id]);

  const toggleLike = () => {
    const savedUser = JSON.parse(localStorage.getItem("user") || "{}");
    const userEmail = savedUser.email || "guest";
    
    const newStatus = !liked;
    setLiked(newStatus);
    
    // บันทึกลง localStorage โดยใช้ Key ที่มีอีเมลกำกับ
    localStorage.setItem(`liked_${userEmail}_recipe_${resolvedParams.id}`, newStatus.toString());
  };

  const handleDelete = async () => {
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/recipes/${resolvedParams.id}`, { method: "DELETE" });
      router.push("/");
      router.refresh();
    } catch (error) {
      alert("เกิดข้อผิดพลาดในการลบข้อมูลครับ");
    }
  };

  // ฟังก์ชันคำนวณตัวเลขในข้อความวัตถุดิบอัตโนมัติ
  const scaleIngredient = (text: string, baseServings: number, current: number) => {
    if (!baseServings || baseServings === current) return text;
    const ratio = current / baseServings;
    
    return text.replace(/\d+(\.\d+)?/g, (match) => {
      const num = parseFloat(match);
      const scaled = num * ratio;
      return Number.isInteger(scaled) ? scaled.toString() : scaled.toFixed(1);
    });
  };

  // 🌟 ฟังก์ชันจัดการตอนกดส่งคอมเมนต์
  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) {
      alert("กรุณาพิมพ์คอมเมนต์ก่อนส่งนะครับ");
      return;
    }

    const savedUser = JSON.parse(localStorage.getItem("user") || "{}");
    const userName = savedUser.name || "ผู้เยี่ยมชม (Guest)";

    const newReview = {
      id: Date.now(),
      userName: userName,
      rating: rating,
      comment: comment,
      date: new Date().toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' })
    };

    // อัปเดตข้อมูลใหม่ไปต่อหน้าข้อมูลเก่า
    const updatedReviews = [newReview, ...reviews];
    setReviews(updatedReviews);
    
    // บันทึกลง localStorage
    localStorage.setItem(`reviews_recipe_${resolvedParams.id}`, JSON.stringify(updatedReviews));
    
    // เคลียร์ฟอร์ม
    setComment("");
    setRating(5);
  };

  // ✨ เช็คทั้ง loading และตัว recipe ว่ามีข้อมูลหรือไม่ ป้องกัน Error วูบแรกที่เข้าหน้าเว็บ
  if (loading || !recipe) return <div className="p-20 text-center font-black text-2xl text-gray-500 animate-pulse">กำลังโหลดความอร่อย... 🍳</div>;

  // ✨ จัดการข้อความและ "สี" ของระดับความยากให้ชัดเจนขึ้น
  const getDifficultyBadge = (level: string) => {
    if (level === "Easy") return { text: "🟢 ทำง่าย", style: "bg-green-500 text-white border-green-600" };
    if (level === "Hard") return { text: "🔴 ขั้นเทพ", style: "bg-red-500 text-white border-red-600" };
    return { text: "🟡 ปานกลาง", style: "bg-yellow-400 text-yellow-900 border-yellow-500" };
  };
  const diffBadge = getDifficultyBadge(recipe.difficulty);

  // 🌟 คำนวณคะแนนเฉลี่ย
  const averageRating = reviews.length > 0 
    ? (reviews.reduce((sum, rev) => sum + rev.rating, 0) / reviews.length).toFixed(1) 
    : 0;

  return (
    <main className="min-h-screen bg-gray-100 py-10 px-4 relative print:bg-white print:py-0">
      <div className="max-w-4xl mx-auto">
        
        {/* Actions Bar (ซ่อนตอน Print) */}
        <div className="flex flex-wrap gap-4 justify-between items-center mb-6 print:hidden">
          <Link href="/" className="font-black text-gray-900 bg-white px-6 py-2 rounded-xl border-2 shadow-sm hover:bg-gray-50">⬅️ กลับ</Link>
          <div className="flex flex-wrap gap-2">
            <button onClick={toggleLike} className={`px-6 py-2 rounded-xl border-2 font-black transition-all ${liked ? 'bg-red-500 border-red-500 text-white scale-105 shadow-md' : 'bg-white border-gray-200 text-gray-400 hover:bg-gray-50'}`}>
              {liked ? "❤️ ถูกใจแล้ว" : "🤍 ถูกใจ"}
            </button>
            <button onClick={() => window.print()} className="bg-white border-2 border-purple-200 text-purple-700 px-6 py-2 rounded-xl font-black hover:bg-purple-50">🖨️ พิมพ์</button>
            <Link href={`/edit/${recipe.id}`} className="bg-white border-2 border-blue-200 text-blue-700 px-6 py-2 rounded-xl font-black hover:bg-blue-50">✏️ แก้ไข</Link>
            <button onClick={() => setShowDeleteModal(true)} className="bg-white border-2 border-red-200 text-red-700 px-6 py-2 rounded-xl font-black hover:bg-red-50">🗑️ ลบ</button>
          </div>
        </div>

        {/* Content Card */}
        <div className="bg-white rounded-[3rem] shadow-2xl overflow-hidden border-2 border-gray-200 print:shadow-none print:border-none print:rounded-none">
          
          {/* รูปภาพ และ ระดับความยาก */}
          <div className="relative">
            <img src={recipe.image_url} className="w-full h-[400px] object-cover border-b-8 border-green-500 print:h-[250px] print:border-b-4" alt={recipe.title} />
            {recipe.difficulty && (
              <div className="absolute top-6 right-6 print:hidden">
                <span className={`px-5 py-2 rounded-full font-black text-sm shadow-xl border-2 ${diffBadge.style}`}>
                  {diffBadge.text}
                </span>
              </div>
            )}
          </div>
          
          <div className="p-8 md:p-12">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-4">
              <h1 className="text-4xl md:text-5xl font-black text-gray-900 leading-tight">{recipe.title}</h1>
              {recipe.dietary_type && (
                <span className="inline-block bg-green-100 text-green-800 border-2 border-green-200 px-4 py-1.5 rounded-xl font-black text-sm whitespace-nowrap self-start mt-2">
                  🥗 {recipe.dietary_type}
                </span>
              )}
            </div>
            
            <p className="text-xl font-bold text-gray-600 mb-6 bg-gray-50 p-6 rounded-2xl border border-gray-100 italic">"{recipe.description}"</p>

            {/* ✨ Tags & Video Button - ป้องกัน map is not a function */}
            <div className="flex flex-wrap items-center gap-3 mb-8 print:hidden">
              {Array.isArray(recipe.tags) && recipe.tags.length > 0 && recipe.tags.map((tag: string, i: number) => (
                <span key={i} className="bg-gray-100 text-gray-500 font-bold px-4 py-1.5 rounded-full text-sm border border-gray-200">
                  #{tag}
                </span>
              ))}
              
              {recipe.video_url && (
                <a href={recipe.video_url} target="_blank" rel="noopener noreferrer" className="bg-red-50 text-red-600 border border-red-200 px-4 py-1.5 rounded-full font-black text-sm hover:bg-red-100 transition-all ml-auto">
                  ▶️ ดูวิดีโอสอนทำ
                </a>
              )}
            </div>

            {/* ✨ คำเตือนสารก่อภูมิแพ้ - ป้องกัน array method errors */}
            {Array.isArray(recipe.allergens) && recipe.allergens.length > 0 && (
              <div className="bg-amber-50 border-2 border-amber-200 p-5 rounded-2xl mb-8 flex items-start gap-4">
                <span className="text-3xl">⚠️</span>
                <div>
                  <h3 className="font-black text-amber-800 mb-1">ข้อมูลสำหรับผู้แพ้อาหาร</h3>
                  <p className="text-amber-700 font-bold text-sm">เมนูนี้มีส่วนผสมของ: {recipe.allergens.join(", ")}</p>
                </div>
              </div>
            )}

            {/* 🕒 Time and Servings Info */}
            <div className="flex flex-wrap gap-4 md:gap-8 mb-10 justify-center border-y-2 border-gray-100 py-6">
              <div className="flex items-center gap-2">
                <span className="text-2xl">⏳</span>
                <div>
                  <p className="text-xs font-black text-gray-400 uppercase">เวลาเตรียม</p>
                  <p className="font-black text-gray-900">{recipe.prep_time} นาที</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-2xl">🍳</span>
                <div>
                  <p className="text-xs font-black text-gray-400 uppercase">เวลาปรุง</p>
                  <p className="font-black text-gray-900">{recipe.cook_time} นาที</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-2xl">⏰</span>
                <div>
                  <p className="text-xs font-black text-gray-400 uppercase">เวลารวม</p>
                  <p className="font-black text-gray-900">{(recipe.prep_time || 0) + (recipe.cook_time || 0)} นาที</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-2xl">🍽️</span>
                <div>
                  <p className="text-xs font-black text-gray-400 uppercase">สูตรดั้งเดิม</p>
                  <p className="font-black text-gray-900">{recipe.servings} ท่าน</p>
                </div>
              </div>
            </div>

            {/* Macros Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12 text-center">
              <div className="bg-orange-50 p-4 rounded-2xl border-2 border-orange-100"><p className="text-xs font-black text-orange-400">🔥 CALORIES</p><p className="text-2xl font-black text-orange-700">{recipe.calories}</p></div>
              <div className="bg-blue-50 p-4 rounded-2xl border-2 border-blue-100"><p className="text-xs font-black text-blue-400">💪 PROTEIN</p><p className="text-2xl font-black text-blue-700">{recipe.protein}g</p></div>
              <div className="bg-yellow-50 p-4 rounded-2xl border-2 border-yellow-100"><p className="text-xs font-black text-yellow-500">🍞 CARBS</p><p className="text-2xl font-black text-yellow-700">{recipe.carbs}g</p></div>
              <div className="bg-red-50 p-4 rounded-2xl border-2 border-red-100"><p className="text-xs font-black text-red-400">🥑 FAT</p><p className="text-2xl font-black text-red-700">{recipe.fat}g</p></div>
            </div>

            <div className="grid md:grid-cols-2 gap-10 text-gray-900 font-bold">
              {/* 🛒 ส่วนผสม */}
              <div>
                <div className="flex justify-between items-end mb-4 border-b-4 border-green-500 pb-2">
                  <h2 className="text-2xl font-black">🛒 วัตถุดิบ</h2>
                  
                  {/* ✨ ระบบปรับจำนวน Serving (ซ่อนตอน Print) */}
                  <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-xl print:hidden">
                    <button onClick={() => setCurrentServings(Math.max(1, currentServings - 1))} className="w-8 h-8 bg-white rounded-lg shadow-sm font-black text-gray-600 hover:text-green-600 active:scale-95">-</button>
                    <span className="font-black text-sm w-16 text-center text-green-700">{currentServings} ท่าน</span>
                    <button onClick={() => setCurrentServings(currentServings + 1)} className="w-8 h-8 bg-white rounded-lg shadow-sm font-black text-gray-600 hover:text-green-600 active:scale-95">+</button>
                  </div>
                </div>
                
                <p className="hidden print:block text-gray-500 mb-3 text-sm">สำหรับ: {currentServings} ท่าน</p>
                
                <ul className="space-y-3">
                  {/* ✨ ป้องกัน map is not a function สำหรับ ingredients */}
                  {Array.isArray(recipe.ingredients) && recipe.ingredients.map((ing: string, i: number) => (
                    <li key={i} className="bg-gray-50 p-4 rounded-xl border border-gray-100 flex gap-3 items-start shadow-sm">
                      <span className="text-green-500">✅</span>
                      <span className="text-gray-700">{scaleIngredient(ing, recipe.servings, currentServings)}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* 👩‍🍳 วิธีทำ */}
              <div>
                <h2 className="text-2xl font-black mb-4 border-b-4 border-orange-500 pb-2 inline-block">👩‍🍳 วิธีทำ</h2>
                <p className="whitespace-pre-line leading-relaxed bg-orange-50 p-6 rounded-2xl border-2 border-orange-100 text-gray-700">
                  {recipe.instructions}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 🌟 --- Review & Rating Section --- 🌟 */}
        <div className="mt-8 bg-white rounded-[3rem] shadow-xl p-8 md:p-12 border-2 border-gray-200 print:hidden">
          <div className="flex flex-col md:flex-row justify-between items-center mb-8 border-b-2 border-gray-100 pb-6">
            <h2 className="text-3xl font-black text-gray-900">⭐️ รีวิวและให้คะแนน</h2>
            {reviews.length > 0 && (
              <div className="flex items-center gap-2 bg-yellow-50 px-4 py-2 rounded-xl border-2 border-yellow-200 mt-4 md:mt-0">
                <span className="text-yellow-500 text-2xl">★</span>
                <span className="text-xl font-black text-yellow-800">{averageRating} <span className="text-sm font-bold text-yellow-600">/ 5.0</span></span>
              </div>
            )}
          </div>
          
          {/* ฟอร์มเขียนรีวิว */}
          <form onSubmit={handleReviewSubmit} className="bg-gray-50 p-6 rounded-3xl border-2 border-gray-100 mb-10 transition-all focus-within:border-yellow-300 focus-within:bg-yellow-50/30">
            <h3 className="font-black text-gray-700 mb-3 text-lg">ให้คะแนนเมนูนี้:</h3>
            <div className="flex gap-2 mb-6">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className={`text-4xl transition-all hover:scale-110 active:scale-95 ${rating >= star ? 'text-yellow-400 drop-shadow-md' : 'text-gray-300'}`}
                >
                  ★
                </button>
              ))}
            </div>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="เมนูนี้อร่อยไหม? ทำยากรึเปล่า? แบ่งปันให้คนอื่นรู้หน่อย..."
              className="w-full p-5 rounded-2xl border-2 border-gray-200 focus:border-yellow-400 focus:ring-4 focus:ring-yellow-100 outline-none mb-4 font-bold text-gray-700 resize-none"
              rows={3}
            />
            <div className="flex justify-end">
              <button type="submit" className="bg-yellow-400 text-yellow-900 px-8 py-3 rounded-2xl font-black hover:bg-yellow-500 hover:shadow-lg hover:-translate-y-1 transition-all">
                ส่งรีวิวเลย 🚀
              </button>
            </div>
          </form>

          {/* รายการคอมเมนต์ */}
          <div className="space-y-6">
            <h3 className="text-xl font-black text-gray-800 mb-4 flex items-center gap-2">
              💬 คอมเมนต์ทั้งหมด <span className="bg-gray-200 text-gray-600 px-3 py-1 rounded-full text-sm">{reviews.length}</span>
            </h3>
            
            {reviews.length === 0 ? (
              <div className="text-center py-10 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
                <span className="text-4xl mb-2 block">🌱</span>
                <p className="text-gray-500 font-bold text-lg">ยังไม่มีรีวิวสำหรับเมนูนี้</p>
                <p className="text-gray-400 font-medium">มาเป็นคนแรกที่รีวิวกันเถอะ!</p>
              </div>
            ) : (
              <div className="grid gap-4">
                {reviews.map((rev) => (
                  <div key={rev.id} className="bg-white p-6 rounded-3xl border-2 border-gray-100 shadow-sm hover:shadow-md transition-all flex flex-col gap-2">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-black text-xl">
                          {rev.userName.charAt(0)}
                        </div>
                        <div>
                          <span className="font-black text-gray-900 block">{rev.userName}</span>
                          <span className="text-xs font-bold text-gray-400">{rev.date}</span>
                        </div>
                      </div>
                      <div className="text-yellow-400 text-lg tracking-widest drop-shadow-sm">
                        {"★".repeat(rev.rating)}{"☆".repeat(5 - rev.rating)}
                      </div>
                    </div>
                    <p className="text-gray-700 font-bold mt-2 ml-13 leading-relaxed">{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>

      {/* --- Delete Confirmation Modal (ซ่อนตอน Print อัตโนมัติด้วย CSS) --- */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 print:hidden">
          <div className="bg-white p-10 rounded-[2rem] max-w-sm w-full text-center shadow-2xl border-4 border-red-100">
            <div className="text-7xl mb-4">⚠️</div>
            <h3 className="text-3xl font-black text-gray-900 mb-2">ลบสูตรอาหาร?</h3>
            <p className="text-gray-500 font-bold mb-8">คุณแน่ใจหรือไม่ว่าต้องการลบเมนูนี้? ข้อมูลจะหายไปถาวร</p>
            <div className="flex gap-3">
              <button onClick={() => setShowDeleteModal(false)} className="flex-1 py-4 bg-gray-100 rounded-2xl font-black text-gray-600 hover:bg-gray-200">ยกเลิก</button>
              <button onClick={handleDelete} className="flex-1 py-4 bg-red-600 text-white rounded-2xl font-black shadow-lg shadow-red-200 hover:bg-red-700">ใช่, ลบเลย!</button>
            </div>
          </div>
        </div>
      )}

    </main>
  );
}