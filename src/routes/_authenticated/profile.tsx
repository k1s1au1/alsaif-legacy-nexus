import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { BirthInfoFields } from "@/components/birth-info-fields";
import { buildBirthPayload, validateBirthDate, validateGender, type BirthCalendar, type Gender } from "@/lib/birth-info";
import { AppShell } from "@/components/app-shell";
import { toast } from "sonner";
import {
  Camera,
  Loader2,
  Lock,
  User as UserIcon,
  Mail,
  Calendar,
  Phone,
  CheckCircle2,
  ChevronLeft,
  ShieldCheck,
  Quote,
} from "lucide-react";
import { UserAvatar, invalidateAvatar } from "@/components/user-avatar";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { useSiteLogo } from "@/hooks/use-site-logo";

export const Route = createFileRoute("/_authenticated/profile")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "الملف الشخصي — السيف" },
      { name: "description", content: "إدارة بيانات حسابك الشخصية وكلمة المرور وصورة الملف." },
    
      {"property":"og:title","content":"الملف الشخصي — السيف"},
      {"property":"og:description","content":"إدارة بيانات حسابك الشخصية وكلمة المرور وصورة الملف."},
      {"property":"og:type","content":"website"},
      {"name":"twitter:card","content":"summary"}
    ],
  }),
  component: ProfilePage,
});

const nameSchema = z
  .string()
  .trim()
  .min(2, { message: "الاسم يجب أن يحتوي على حرفين على الأقل" })
  .max(80, { message: "الاسم طويل جداً" });

const passwordSchema = z
  .string()
  .min(8, { message: "كلمة المرور يجب أن تكون 8 أحرف على الأقل" })
  .max(72, { message: "كلمة المرور طويلة جداً" });

const phoneSchema = z
  .string()
  .trim()
  .min(8, { message: "رقم الجوال قصير جداً" })
  .max(20, { message: "رقم الجوال طويل جداً" })
  .regex(/^[\d\s+\-()]+$/, { message: "أرقام فقط" });

type ProfileRow = {
  gender: Gender | null;
  birth_calendar: BirthCalendar | null;
  birth_date: string | null;
  birth_date_hijri: string | null;
  id: string;
  arabic_name: string | null;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
};

function ProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pwSaving, setPwSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const dynamicLogo = useSiteLogo();

  const [userId, setUserId] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [createdAt, setCreatedAt] = useState<string>("");
  const [arabicName, setArabicName] = useState<string>("");
  const [fullName, setFullName] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  const [gender, setGender] = useState<Gender | null>(null);
  const [calendar, setCalendar] = useState<BirthCalendar>("gregorian");
  const [birthDate, setBirthDate] = useState<string>("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [avatarSrc, setAvatarSrc] = useState<string | null>(null);

  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);

  // Identity lock + change requests
  const [lockedName, setLockedName] = useState(false);
  const [lockedGender, setLockedGender] = useState(false);
  const [lockedBirth, setLockedBirth] = useState(false);
  const [pendingReq, setPendingReq] = useState<any | null>(null);
  const [lastReq, setLastReq] = useState<any | null>(null);
  const [showReqForm, setShowReqForm] = useState(false);
  const [reqSaving, setReqSaving] = useState(false);
  const [reqArabicName, setReqArabicName] = useState("");
  const [reqFullName, setReqFullName] = useState("");
  const [reqGender, setReqGender] = useState<Gender | null>(null);
  const [reqCalendar, setReqCalendar] = useState<BirthCalendar>("gregorian");
  const [reqBirthDate, setReqBirthDate] = useState("");
  const [reqReason, setReqReason] = useState("");

  const fileRef = useRef<HTMLInputElement | null>(null);

  async function loadRequests() {
    const { data } = await supabase
      .from("profile_change_requests" as any)
      .select("*")
      .order("created_at", { ascending: false })
      .limit(5);
    const list = (data as any[]) || [];
    setPendingReq(list.find((r) => r.status === "pending") ?? null);
    setLastReq(list[0] ?? null);
  }

  useEffect(() => {
    (async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return;
      setUserId(u.user.id);
      setEmail(u.user.email ?? "");
      setCreatedAt(u.user.created_at);
      const { data: pRaw } = await supabase.rpc("get_my_profile" as any).maybeSingle();
      const p = pRaw as ProfileRow | null;
      if (p) {
        setArabicName(p.arabic_name ?? "");
        setFullName(p.full_name ?? "");
        const { data: privatePhone } = await supabase.rpc("get_member_phone", { _user: u.user.id });
        setPhone(privatePhone ?? "");
        const cal: BirthCalendar = p.birth_calendar === "hijri" ? "hijri" : "gregorian";
        setGender(p.gender ?? null);
        setCalendar(cal);
        const dateVal = (cal === "hijri" ? p.birth_date_hijri : p.birth_date) ?? "";
        setBirthDate(dateVal);
        setLockedName(Boolean(p.arabic_name || p.full_name));
        setLockedGender(Boolean(p.gender));
        setLockedBirth(Boolean(p.birth_date || p.birth_date_hijri));
        setReqArabicName(p.arabic_name ?? "");
        setReqFullName(p.full_name ?? "");
        setReqGender(p.gender ?? null);
        setReqCalendar(cal);
        setReqBirthDate(dateVal);
        setAvatarUrl(p.avatar_url);
        if (p.avatar_url) {
          const { data: signed } = await supabase.storage
            .from("avatars")
            .createSignedUrl(p.avatar_url, 60 * 60);
          setAvatarSrc(signed?.signedUrl ?? null);
        }
      }
      await loadRequests();
      setLoading(false);
    })();
  }, []);

  async function submitChangeRequest(e: React.FormEvent) {
    e.preventDefault();
    if (pendingReq) {
      toast.error("لديك طلب تعديل قيد المراجعة بالفعل");
      return;
    }
    const changes: Record<string, string | null> = {};
    if (reqArabicName.trim() !== (arabicName || "")) {
      const parsed = nameSchema.safeParse(reqArabicName);
      if (!parsed.success) {
        toast.error(parsed.error.issues[0].message);
        return;
      }
      changes["arabic_name"] = reqArabicName.trim();
    }
    if (reqFullName.trim() !== (fullName || "")) {
      const parsed = nameSchema.safeParse(reqFullName);
      if (!parsed.success) {
        toast.error(parsed.error.issues[0].message);
        return;
      }
      changes["full_name"] = reqFullName.trim();
    }
    if (reqGender && reqGender !== gender) changes["gender"] = reqGender;
    if (reqBirthDate && (reqBirthDate !== birthDate || reqCalendar !== calendar)) {
      const birthError = validateBirthDate(reqCalendar, reqBirthDate);
      if (birthError) {
        toast.error(birthError);
        return;
      }
      changes["birth_calendar"] = reqCalendar;
      changes["birth_date"] = reqCalendar === "gregorian" ? reqBirthDate : null;
      changes["birth_date_hijri"] = reqCalendar === "hijri" ? reqBirthDate : null;
    }

    if (Object.keys(changes).length === 0) {
      toast.error("لم تُجرِ أي تغيير على البيانات");
      return;
    }
    if (reqReason.trim().length < 10) {
      toast.error("يرجى كتابة سبب التعديل (10 أحرف على الأقل)");
      return;
    }

    setReqSaving(true);
    const { error } = await supabase.rpc("submit_profile_change_request" as any, {
      _changes: changes,
      _reason: reqReason.trim(),
    });
    setReqSaving(false);
    if (error) {
      toast.error(error.message || "تعذر إرسال الطلب");
      return;
    }
    setReqReason("");
    setShowReqForm(false);
    await loadRequests();
    toast.success("تم إرسال طلب التعديل للمراجعة من الإدارة");
  }

  const displayName = (arabicName || fullName || email.split("@")[0] || "عضو العائلة").trim();
  const initial = (displayName[0] ?? "س").toUpperCase();

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    const parsed = nameSchema.safeParse(arabicName || fullName);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0].message);
      return;
    }
    const phoneParsed = phoneSchema.safeParse(phone);
    if (!phoneParsed.success) {
      toast.error(phoneParsed.error.issues[0].message);
      return;
    }
    const genderError = validateGender(gender);
    if (genderError) {
      toast.error(genderError);
      return;
    }
    const birthError = validateBirthDate(calendar, birthDate);
    if (birthError) {
      toast.error(birthError);
      return;
    }
    setSaving(true);
    // Locked identity fields are never sent from here; they change only through an approved request.
    const payload: Record<string, any> = {};
    if (!lockedName) {
      payload["arabic_name"] = arabicName.trim() || null;
      payload["full_name"] = fullName.trim() || null;
    }
    if (!lockedGender || !lockedBirth) {
      const birthPayload = buildBirthPayload(gender, calendar, birthDate) as Record<string, any>;
      if (!lockedGender) payload["gender"] = birthPayload["gender"];
      if (!lockedBirth) {
        payload["birth_calendar"] = birthPayload["birth_calendar"];
        payload["birth_date"] = birthPayload["birth_date"];
        payload["birth_date_hijri"] = birthPayload["birth_date_hijri"];
      }
    }
    const [{ error }, { error: phoneError }] = await Promise.all([
      supabase.from("profiles").update(payload as any).eq("id", userId),
      supabase.from("profile_phones").upsert({ user_id: userId, phone: phone.trim() || null }),
    ]);
    setSaving(false);
    if (error || phoneError) {
      toast.error(
        error.message?.includes("PROFILE_LOCKED")
          ? "بيانات الهوية مقفلة — أرسل طلب تعديل ليعتمده المسؤول"
          : "تعذر حفظ التغييرات",
      );
      return;
    }
    setLockedName(Boolean(payload["arabic_name"] || payload["full_name"]) || lockedName);
    if (!lockedGender && payload["gender"]) setLockedGender(true);
    if (!lockedBirth && (payload["birth_date"] || payload["birth_date_hijri"])) setLockedBirth(true);
    toast.success("تم تحديث بياناتك بنجاح");
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    if (!currentPassword) {
      toast.error("يرجى إدخال كلمة المرور الحالية للتأكيد");
      return;
    }
    const parsed = passwordSchema.safeParse(password);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0].message);
      return;
    }
    if (password !== passwordConfirm) {
      toast.error("كلمتا المرور غير متطابقتين");
      return;
    }

    setPwSaving(true);

    // Idea 3: Verify current password first (Re-authentication)
    const { error: authErr } = await supabase.auth.signInWithPassword({
      email,
      password: currentPassword,
    });

    if (authErr) {
      setPwSaving(false);
      toast.error("كلمة المرور الحالية غير صحيحة");
      return;
    }

    const { error } = await supabase.auth.updateUser({ password });
    setPwSaving(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    setPassword("");
    setPasswordConfirm("");
    setCurrentPassword("");
    toast.success("تم تحديث كلمة المرور بنجاح");
  }

  async function uploadAvatar(file: File) {
    if (!file.type.startsWith("image/")) {
      toast.error("يجب اختيار صورة");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("حجم الصورة يجب أن يكون أقل من 5 ميغابايت");
      return;
    }
    setUploading(true);
    const ext = file.name.split(".").pop() || "jpg";
    const path = `${userId}/avatar-${Date.now()}.${ext}`;
    const { error: upErr } = await supabase.storage
      .from("avatars")
      .upload(path, file, { upsert: true, contentType: file.type });
    if (upErr) {
      setUploading(false);
      toast.error("فشل رفع الصورة");
      return;
    }
    // Idea 5: Clean up old avatars
    const previous = avatarUrl;
    if (previous && previous !== path) {
      try {
        await supabase.storage.from("avatars").remove([previous]);
      } catch (err) {
        console.warn("Could not delete old avatar:", err);
      }
    }
    const { error: updErr } = await supabase
      .from("profiles")
      .update({ avatar_url: path })
      .eq("id", userId);
    if (updErr) {
      setUploading(false);
      toast.error("تعذر حفظ الصورة");
      return;
    }
    setAvatarUrl(path);
    const { data: signed } = await supabase.storage.from("avatars").createSignedUrl(path, 60 * 60);
    setAvatarSrc(signed?.signedUrl ?? null);
    invalidateAvatar(previous);
    invalidateAvatar(path);
    setUploading(false);
    toast.success("تم تحديث صورة الملف الشخصي");
  }

  if (loading) {
    return (
      <AppShell title="الملف الشخصي" user={{ name: "", role: "عضو", initial: "ع" }}>
        <div className="flex flex-col items-center justify-center py-32 space-y-4 opacity-40">
          <div className="size-12 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
          <p className="font-black">جاري تحميل بياناتك...</p>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell
      title="ملفي الشخصي"
      user={{ name: displayName, role: "عضو العائلة", initial, avatarPath: avatarUrl }}
    >
      <div className="max-w-5xl mx-auto space-y-12 pb-24" dir="rtl">
        {/* Alsaif Profile Header */}
        <section className="flex flex-col md:flex-row items-center gap-10 animate-fade-up">
          <div className="relative group">
            <div className="absolute inset-0 bg-gold-primary/20 blur-[60px] rounded-full group-hover:bg-gold-primary/30 transition-all duration-700" />
            <div className="relative size-40 md:size-56 rounded-[48px] bg-card border-4 border-white dark:border-border shadow-2xl overflow-hidden ring-1 ring-black/5 transition-transform duration-700 group-hover:scale-[1.02]">
              {avatarSrc ? (
                <img src={avatarSrc} alt={displayName} className="size-full object-cover" />
              ) : (
                <div className="size-full flex items-center justify-center bg-primary/5 text-6xl font-black text-primary uppercase">
                  {initial}
                </div>
              )}

              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white transition-all duration-300 backdrop-blur-[2px]"
              >
                <Camera className="size-10 mb-2" />
                <span className="text-xs font-black uppercase tracking-widest">تحديث الصورة</span>
              </button>
            </div>

            {uploading && (
              <div className="absolute inset-0 flex items-center justify-center bg-card/80 rounded-[48px] z-20 backdrop-blur-md">
                <Loader2 className="size-10 animate-spin text-primary" />
              </div>
            )}
          </div>

          <div className="flex-1 text-center md:text-right space-y-4">
            <div className="space-y-1">
              <div className="flex items-center justify-center md:justify-start gap-3">
                <div className="size-1 w-8 bg-gold-primary rounded-full" />
                <span className="text-[10px] font-black uppercase tracking-[0.4em] text-gold-primary">
                  الملف التعريفي
                </span>
              </div>
              <h2 className="text-4xl md:text-5xl font-black tracking-tight text-primary">
                {displayName}
              </h2>
              <p className="text-lg font-bold text-muted-foreground opacity-60">
                عضو مجلس عائلة السيف الموقر
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
              <div className="flex items-center gap-2 bg-emerald-500/10 px-4 py-1.5 rounded-full border border-emerald-500/20 text-emerald-600">
                <ShieldCheck className="size-4" />
                <span className="text-xs font-black uppercase tracking-tighter">حساب معتمد</span>
              </div>
              <div className="flex items-center gap-2 bg-primary/5 px-4 py-1.5 rounded-full border border-primary/10 text-primary">
                <Calendar className="size-4" />
                <span className="text-xs font-black uppercase tracking-tighter">
                  منذ {new Date(createdAt).getFullYear()}م
                </span>
              </div>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Primary Actions Column */}
          <div className="lg:col-span-2 space-y-8">
            {/* Profile Editor */}
            <form
              onSubmit={saveProfile}
              className="card-surface p-8 md:p-10 space-y-8 animate-fade-up"
              style={{ animationDelay: "100ms" }}
            >
              <div className="flex items-center justify-between border-b border-border/40 pb-6">
                <div className="flex items-center gap-4">
                  <div className="size-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
                    <UserIcon className="size-6" />
                  </div>
                  <h3 className="text-xl font-black text-primary">البيانات الشخصية</h3>
                </div>
                {saving && <Loader2 className="size-5 animate-spin text-primary" />}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <Field
                  label={lockedName ? "الاسم بالعربية (موثق)" : "الاسم بالعربية (المجلس)"}
                  icon={<Quote className="size-4" />}
                  value={arabicName}
                  onChange={setArabicName}
                  disabled={lockedName}
                  placeholder="مثال: سعود السيف"
                />
                <Field
                  label={lockedName ? "الاسم الكامل (موثق)" : "الاسم الكامل (الهوية)"}
                  icon={<UserIcon className="size-4" />}
                  value={fullName}
                  onChange={setFullName}
                  disabled={lockedName}
                  placeholder="الاسم كما في الهوية..."
                />
                <Field
                  label="رقم الجوال"
                  icon={<Phone className="size-4" />}
                  value={phone}
                  onChange={setPhone}
                  placeholder="05xxxxxxxx"
                  type="tel"
                />
                <Field
                  label="البريد الإلكتروني"
                  icon={<Mail className="size-4" />}
                  value={email}
                  disabled
                  placeholder="البريد لا يمكن تعديله"
                />
                <BirthInfoFields
                  className="md:col-span-2"
                  gender={gender}
                  onGender={setGender}
                  calendar={calendar}
                  onCalendar={setCalendar}
                  dateValue={birthDate}
                  onDate={setBirthDate}
                  genderDisabled={lockedGender}
                  dateDisabled={lockedBirth}
                />
              </div>

              {(lockedName || lockedGender || lockedBirth) && (
                <div className="flex items-start gap-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 p-4 text-amber-700 dark:text-amber-400">
                  <Lock className="size-4 mt-0.5 shrink-0" />
                  <p className="text-xs font-bold leading-relaxed">
                    بيانات الهوية (الاسم، الجنس، تاريخ الميلاد) موثقة ومقفلة لحماية العائلة من انتحال
                    الهوية. لتعديلها أرسل «طلب تعديل» ويعتمده المسؤول التقني أو رئيس المجلس.
                  </p>
                </div>
              )}

              <div className="pt-4">
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-gold w-full md:w-fit px-12 py-4 rounded-2xl text-base font-black shadow-2xl shadow-gold-primary/20 flex items-center justify-center gap-3 transition-all hover:scale-105"
                >
                  <CheckCircle2 className="size-5" />
                  حفظ كافة التغييرات
                </button>
              </div>
            </form>

            {/* Identity change request */}
            {(lockedName || lockedGender || lockedBirth) && (
              <div
                className="card-surface p-8 md:p-10 space-y-6 animate-fade-up"
                style={{ animationDelay: "150ms" }}
              >
                <div className="flex items-center justify-between gap-4 border-b border-border/40 pb-6">
                  <div className="flex items-center gap-4">
                    <div className="size-12 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-600 shadow-inner">
                      <ShieldCheck className="size-6" />
                    </div>
                    <h3 className="text-xl font-black text-primary">طلب تعديل بيانات الهوية</h3>
                  </div>
                  {!pendingReq && (
                    <button
                      type="button"
                      onClick={() => setShowReqForm((v) => !v)}
                      className="px-5 py-2.5 rounded-xl bg-muted/60 hover:bg-primary hover:text-white transition-all text-xs font-black text-primary"
                    >
                      {showReqForm ? "إلغاء" : "طلب تعديل"}
                    </button>
                  )}
                </div>

                {pendingReq ? (
                  <div className="rounded-2xl bg-primary/5 border border-primary/10 p-5 space-y-2">
                    <p className="text-sm font-black text-primary">طلبك قيد المراجعة</p>
                    <p className="text-xs font-bold text-muted-foreground leading-relaxed">
                      أُرسل بتاريخ {new Date(pendingReq.created_at).toLocaleDateString("ar-SA")} —
                      سيتم إشعارك بعد اعتماده أو رفضه من الإدارة.
                    </p>
                  </div>
                ) : (
                  lastReq && (
                    <div className="rounded-2xl bg-muted/40 border border-border/60 p-5 space-y-1">
                      <p className="text-sm font-black text-primary">
                        آخر طلب: {lastReq.status === "approved" ? "تم الاعتماد" : "مرفوض"}
                      </p>
                      {lastReq.review_note && (
                        <p className="text-xs font-bold text-muted-foreground">
                          ملاحظة الإدارة: {lastReq.review_note}
                        </p>
                      )}
                    </div>
                  )
                )}

                {showReqForm && !pendingReq && (
                  <form onSubmit={submitChangeRequest} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <Field
                        label="الاسم بالعربية المطلوب"
                        icon={<Quote className="size-4" />}
                        value={reqArabicName}
                        onChange={setReqArabicName}
                        placeholder="الاسم الصحيح..."
                      />
                      <Field
                        label="الاسم الكامل المطلوب"
                        icon={<UserIcon className="size-4" />}
                        value={reqFullName}
                        onChange={setReqFullName}
                        placeholder="الاسم كما في الهوية..."
                      />
                      <BirthInfoFields
                        className="md:col-span-2"
                        gender={reqGender}
                        onGender={setReqGender}
                        calendar={reqCalendar}
                        onCalendar={setReqCalendar}
                        dateValue={reqBirthDate}
                        onDate={setReqBirthDate}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-muted-foreground mr-2 uppercase tracking-widest">
                        سبب التعديل (مطلوب)
                      </label>
                      <textarea
                        value={reqReason}
                        onChange={(e) => setReqReason(e.target.value)}
                        maxLength={500}
                        rows={3}
                        placeholder="اذكر سبب التعديل، مثال: خطأ إملائي في الاسم حسب الهوية الوطنية"
                        className="w-full p-5 bg-muted/30 border border-border rounded-2xl font-bold text-sm focus:outline-none focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all shadow-sm"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={reqSaving}
                      className="px-10 py-4 rounded-2xl bg-primary text-white hover:opacity-90 transition-all font-black text-sm flex items-center gap-3 w-full md:w-fit"
                    >
                      {reqSaving ? (
                        <Loader2 className="size-5 animate-spin" />
                      ) : (
                        <CheckCircle2 className="size-5" />
                      )}
                      إرسال الطلب للإدارة
                    </button>
                  </form>
                )}
              </div>
            )}


            {/* Password Security */}
            <form
              onSubmit={changePassword}
              className="card-surface p-8 md:p-10 space-y-8 animate-fade-up"
              style={{ animationDelay: "200ms" }}
            >
              <div className="flex items-center gap-4 border-b border-border/40 pb-6">
                <div className="size-12 rounded-2xl bg-rose-500/10 flex items-center justify-center text-rose-600 shadow-inner">
                  <Lock className="size-6" />
                </div>
                <h3 className="text-xl font-black text-primary">تأمين الحساب</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <Field
                  label="كلمة المرور الحالية"
                  type="password"
                  value={currentPassword}
                  onChange={setCurrentPassword}
                  placeholder="لتأكيد هويتك..."
                />
                <div className="hidden md:block" />
                <Field
                  label="كلمة المرور الجديدة"
                  type="password"
                  value={password}
                  onChange={setPassword}
                  placeholder="••••••••••••"
                />
                <Field
                  label="تأكيد كلمة المرور الجديدة"
                  type="password"
                  value={passwordConfirm}
                  onChange={setPasswordConfirm}
                  placeholder="••••••••••••"
                />
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  disabled={pwSaving || !password}
                  className="px-10 py-4 rounded-2xl bg-muted/60 hover:bg-primary hover:text-white transition-all font-black text-sm text-primary flex items-center gap-3 w-full md:w-fit"
                >
                  {pwSaving ? (
                    <Loader2 className="size-5 animate-spin" />
                  ) : (
                    <Lock className="size-5" />
                  )}
                  تحديث كلمة السر
                </button>
              </div>
            </form>
          </div>

          {/* Sidebar Info Column */}
          <div className="space-y-8">
            <div
              className="card-surface p-8 space-y-6 relative overflow-hidden bg-primary text-white border-none shadow-2xl animate-fade-up"
              style={{ animationDelay: "300ms" }}
            >
              <div className="absolute top-0 left-0 opacity-20 -translate-x-1/3 -translate-y-1/3 pointer-events-none scale-150 rotate-12">
                <div
                  className="size-48 logo-alsaif-banner"
                  style={{ "--logo-url": dynamicLogo ? `url(${dynamicLogo})` : "none" } as any}
                />
              </div>
              <h4 className="text-lg font-black tracking-tight relative z-10">إرث السيف الرقمي</h4>
              <p className="text-sm font-bold opacity-80 leading-relaxed relative z-10">
                هذا الحساب موثق لدى مركز مجلس السيف الرقمي. بياناتك الشخصية محمية بخصوصية تامة ولا تظهر إلا
                لأعضاء المجلس المعتمدين.
              </p>
              <div className="pt-4 relative z-10">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/20 rounded-full text-[10px] font-black uppercase tracking-widest">
                  Secure Connection
                </div>
              </div>
            </div>

            <div
              className="card-surface p-8 space-y-6 animate-fade-up"
              style={{ animationDelay: "400ms" }}
            >
              <h4 className="text-xs font-black uppercase tracking-[0.2em] text-gold-primary">
                إحصائيات سريعة
              </h4>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-muted-foreground">تاريخ الانضمام</span>
                  <span className="text-sm font-black text-primary">
                    {new Date(createdAt).toLocaleDateString("ar-SA")}
                  </span>
                </div>
                <div className="h-px bg-border/40" />
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-muted-foreground">نوع الحساب</span>
                  <span className="text-sm font-black text-emerald-600">عضو نشط</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) uploadAvatar(f);
            e.target.value = "";
          }}
        />
      </div>
    </AppShell>
  );
}

function Field({
  label,
  icon,
  value,
  onChange,
  type = "text",
  placeholder,
  disabled = false,
}: any) {
  return (
    <div className="space-y-2">
      <label className="text-[10px] font-black text-muted-foreground mr-2 uppercase tracking-widest">
        {label}
      </label>
      <div className="relative group">
        {icon && (
          <div className="absolute right-5 top-1/2 -translate-y-1/2 text-gold-primary/40 group-focus-within:text-primary transition-colors">
            {icon}
          </div>
        )}
        <input
          type={type}
          disabled={disabled}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={cn(
            "w-full h-14 bg-muted/30 border border-border rounded-2xl font-bold text-sm focus:outline-none focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all shadow-sm",
            icon ? "pr-14 pl-5" : "px-5",
            disabled && "opacity-50 cursor-not-allowed bg-muted/60",
          )}
        />
      </div>
    </div>
  );
}
