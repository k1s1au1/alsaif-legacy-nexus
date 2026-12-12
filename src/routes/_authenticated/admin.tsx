import { createFileRoute, Link, useRouterState } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { BackgroundUploader } from "@/components/background-uploader";
import { AppShell } from "@/components/app-shell";
import { UserAvatar } from "@/components/user-avatar";
import {
  Shield,
  ShieldCheck,
  UserPlus,
  Check,
  X,
  Trash2,
  Phone,
  Mail,
  Loader2,
  UserCog,
  Crown,
  Star,
  User as UserIcon,
  UserCircle2,
  Image as ImageIcon,
  Palette,
  Clock,
  Users,
  Search,
  Plus,
  Plane,
  CalendarDays,
  Newspaper,
  Pencil,
  Megaphone,
  BarChart3,
  Archive,
  ClipboardList,
  History,
  CheckCircle2,
  MapPin,
  Inbox,
  DatabaseBackup,
  Database,
  HardDrive,
  BellRing,
  Server,
  RefreshCw,
  AlertTriangle,
  ChevronDown,
} from "lucide-react";


import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { approveAccountRequest } from "@/lib/api/account-requests.functions";
import { deleteMemberAccount } from "@/lib/api/members-admin.functions";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { useUserRole, roleLabel, sectionLabel } from "@/hooks/use-user-role";
import { CouncilGovernance } from "@/components/admin/council-governance";
import { useSiteLogo } from "@/hooks/use-site-logo";
import { useDayBoundaryKey } from "@/hooks/use-day-boundary";
import { isFamilyOccasionEvent } from "@/lib/family-occasion-events";
import {
  isFamilyOccasionArchived,
  isMeetingArchived,
  isTaskArchived,
  isTripArchived,
} from "@/lib/day-lifecycle";

import { IntegratedHub } from "@/components/dashboard/integrated-hub";
import { sendFcmNotification } from "@/lib/fcm.functions";
import { finalizePoll } from "@/lib/api/shura.functions";
import { SuggestionsManager } from "@/components/admin/suggestions-manager";
import { ProfileChangeRequests } from "@/components/admin/profile-change-requests";
import { SystemBackup } from "@/components/admin/system-backup";
import "@/admin-executive.css";


export const Route = createFileRoute("/_authenticated/admin")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "الإدارة — السيف" },
      { name: "description", content: "مركز إدارة عائلة السيف." },
    
      {"property":"og:title","content":"الإدارة — السيف"},
      {"property":"og:description","content":"مركز إدارة عائلة السيف."},
      {"property":"og:type","content":"website"},
      {"name":"twitter:card","content":"summary"}
    ],
  }),
  component: AdminPage,
});

type ReqRow = {
  id: string;
  first_name: string;
  father_name: string | null;
  grandfather_name: string | null;
  phone: string;
  email: string;
  status: string;
  note: string | null;
  created_at: string;
};

type AdminTab =
  | "governance"
  | "requests"
  | "members"
  | "member_requests"
  | "profile_changes"
  | "polls"
  | "bugs"
  | "backup"
  | "master_archive"
  | "suggestions";

type SystemHealthStatus = "operational" | "degraded" | "down";
type SystemHealthCheckKey = "edge" | "auth" | "database" | "storage" | "notifications";

type SystemHealthCheck = {
  key: SystemHealthCheckKey;
  label: string;
  status: SystemHealthStatus;
  message: string;
  latency_ms: number;
};

type SystemHealthResponse = {
  success: true;
  overall: SystemHealthStatus;
  checked_at: string;
  duration_ms: number;
  checks: SystemHealthCheck[];
};

const HEALTH_ICONS: Record<SystemHealthCheckKey, any> = {
  edge: Server,
  auth: ShieldCheck,
  database: Database,
  storage: HardDrive,
  notifications: BellRing,
};

const HEALTH_COPY = {
  operational: {
    label: "الخدمات الأساسية تعمل بصورة طبيعية",
    detail: "اكتملت جميع فحوصات التشغيل بنجاح.",
  },
  degraded: {
    label: "يوجد بطء أو عطل جزئي",
    detail: "بعض الخدمات تحتاج إلى مراجعة، بينما النظام الأساسي ما زال متاحًا.",
  },
  down: {
    label: "يوجد عطل يحتاج إلى تدخل",
    detail: "تعذر الوصول إلى خدمة أساسية واحدة أو أكثر.",
  },
  unknown: {
    label: "تعذر إجراء فحص الحالة",
    detail: "لم تصل نتيجة موثوقة من خدمة الفحص.",
  },
} as const;

const REQ_TABS = [
  { key: "pending", label: "بانتظار المراجعة" },
  { key: "approved", label: "طلبات مقبولة" },
  { key: "rejected", label: "طلبات مرفوضة" },
];

function fetchMembershipRequests() {
  return supabase
    .from("account_requests")
    .select("id,first_name,father_name,grandfather_name,phone,email,status,note,created_at")
    .order("created_at", { ascending: false });
}

// Main Admin Page Component for Alsaif Family Hub
function AdminPage() {
  const location = useRouterState({ select: (state) => state.location });
  const {
    userId: meId,
    isChairman: isSiteChairman,
    isViceChairman,
    isTechnicalAdmin,
    isCouncilLeadership,
    sectionHeads,
    primaryRole,
  } = useUserRole();

  // Technical admin keeps access to technical tools only; section heads see their own tools.
  const isSystemAdmin = isTechnicalAdmin;
  const isA = isCouncilLeadership || isTechnicalAdmin || sectionHeads.length > 0;
  const isPowerUser = isCouncilLeadership;
  const canSeeTechTools = isCouncilLeadership || isTechnicalAdmin;
  // Full system backup: chairman and technical admin only (mirrors the server check).
  const canBackup = isSiteChairman || isTechnicalAdmin;


  const [profile, setProfile] = useState({
    name: "",
    role: "",
    initial: "ص",
    avatarPath: null as string | null,
  });
  const [reqTab, setReqTab] = useState("pending");
  const [pendingReqs, setPendingReqs] = useState<ReqRow[]>([]);
  const [requestsRefreshing, setRequestsRefreshing] = useState(false);
  const [requestBusyId, setRequestBusyId] = useState<string | null>(null);
  const requestMutationInFlight = useRef(false);
  const [members, setMembers] = useState<any[]>([]);
  const [memberRequests, setMemberRequests] = useState<any[]>([]);
  const [bugReports, setBugReports] = useState<any[]>([]);
  const [polls, setPolls] = useState<any[]>([]);
  const [archiveData, setArchiveData] = useState({
    meetings: [] as any[],
    trips: [] as any[],
    tasks: [] as any[],
    occasions: [] as any[],
    requests: [] as any[],
  });
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<AdminTab>("requests");
  const reqCounts = pendingReqs.reduce<Record<string, number>>((counts, request) => {
    if (request.status in counts) counts[request.status]++;
    return counts;
  }, { pending: 0, approved: 0, rejected: 0 });
  const [fcmTokenCount, setFcmTokenCount] = useState(0);
  const [memberSearch, setMemberSearch] = useState("");
  const [governanceFocus, setGovernanceFocus] = useState<string>("");
  const [systemHealth, setSystemHealth] = useState<SystemHealthResponse | null>(null);
  const [healthLoading, setHealthLoading] = useState(false);
  const [healthError, setHealthError] = useState<string | null>(null);
  const [showHealthDetails, setShowHealthDetails] = useState(false);
  const dynamicLogo = useSiteLogo();
  const activeDayKey = useDayBoundaryKey();

  // Announcement State
  const [showAnnForm, setShowAnnForm] = useState(false);
  const [annDraft, setAnnDraft] = useState({ id: "", title: "", body: "" });
  const [annImage, setAnnImage] = useState<File | null>(null);
  const [annImagePreview, setAnnImagePreview] = useState<string | null>(null);
  const [annSaving, setAnnSaving] = useState(false);

  const approveFn = useServerFn(approveAccountRequest);
  const deleteMemberFn = useServerFn(deleteMemberAccount);
  const sendFcm = useServerFn(sendFcmNotification);

  const refreshMembershipRequests = useCallback(async () => {
    if (!meId || !isCouncilLeadership) return;
    setRequestsRefreshing(true);
    try {
      const { data, error } = await fetchMembershipRequests();
      if (error) throw error;
      setPendingReqs(data ?? []);
    } catch (error) {
      console.error("Membership requests refresh failed:", error);
      toast.error("تعذر تحديث طلبات العضوية");
    } finally {
      setRequestsRefreshing(false);
    }
  }, [meId, isCouncilLeadership]);

  useEffect(() => {
    if (!meId || !isCouncilLeadership) return;
    const channel = supabase
      .channel(`admin-membership-${meId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "account_requests" }, () => {
        void refreshMembershipRequests();
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [meId, isCouncilLeadership, refreshMembershipRequests]);

  useEffect(() => {
    if (isCouncilLeadership && location.hash.replace(/^#/, "") === "membership") {
      setTab("requests");
      setReqTab("pending");
    }
  }, [location, isCouncilLeadership]);

  const fetchSystemHealth = useCallback(async () => {
    setHealthLoading(true);
    setHealthError(null);

    try {
      const { data, error } = await supabase.functions.invoke("system-health", {
        body: { source: "admin-dashboard" },
      });

      if (error) throw error;
      if (!data?.success || !Array.isArray(data?.checks)) {
        throw new Error(data?.error || "لم تصل نتيجة صحيحة من خدمة الفحص");
      }

      setSystemHealth(data as SystemHealthResponse);
    } catch (error: any) {
      console.error("System health check failed:", error);
      setHealthError(error?.message || "تعذر الاتصال بخدمة الفحص");
    } finally {
      setHealthLoading(false);
    }
  }, []);

  const loadData = useCallback(async () => {
    if (!meId) return;
    setLoading(true);
    try {
      const { data: p } = await supabase
        .from("profiles")
        .select(
          "id, arabic_name, full_name, avatar_url, is_active, first_name, father_name, grandfather_name",
        )
        .eq("id", meId)
        .maybeSingle();

      if (p) {
        setProfile({
          name: p.arabic_name || p.full_name || "عضو",
          role: roleLabel(primaryRole),
          initial: (p.arabic_name?.[0] || "ع").toUpperCase(),
          avatarPath: p.avatar_url,
        });
      }

      if (isA) {
        try {
          const results = await Promise.all([
            isCouncilLeadership
              ? fetchMembershipRequests()
              : Promise.resolve({ data: [], error: null }),
            supabase
              .from("profiles")
              .select(
                "id, arabic_name, full_name, avatar_url, is_active, created_at, updated_at, first_name, father_name, grandfather_name, parent_id, terms_accepted_at",
              )
              .order("full_name"),
            supabase.from("user_roles").select("user_id, role"),
            supabase.from("section_heads" as any).select("user_id, section"),
            isSiteChairman
              ? supabase
                  .from("member_posts" as any)
                  .select("*")
                  .eq("kind", "request")
                  .order("created_at", { ascending: false })
              : Promise.resolve({ data: [], error: null }),
            canSeeTechTools
              ? supabase
                  .from("bug_reports" as any)
                  .select("*")
                  .order("created_at", { ascending: false })
              : Promise.resolve({ data: [], error: null }),
            supabase
              .from("majlis_posts")
              .select("*")
              .like("body", "%---poll:%")
              .order("created_at", { ascending: false }),
          ]);

          const [
            { data: reqs, error: reqsErr },
            { data: mems, error: memErr },
            { data: allRoles, error: rolesErr },
            { data: allHeads, error: headsErr },
            { data: mreqs, error: mreqsErr },
            { data: bugs, error: bugsErr },
            { data: pollList, error: pollErr },
          ] = results;

          if (memErr) {
            console.error("Members fetch error:", memErr);
            toast.error("حدث خطأ أثناء جلب قائمة الأعضاء");
            setMembers([]);
          } else {
            const rolesByUser = new Map<string, { role: string }[]>();
            (allRoles || []).forEach((r: any) => {
              const arr = rolesByUser.get(r.user_id) || [];
              arr.push({ role: r.role });
              rolesByUser.set(r.user_id, arr);
            });
            const headsByUser = new Map<string, string[]>();
            ((allHeads as any[]) || []).forEach((h: any) => {
              const arr = headsByUser.get(h.user_id) || [];
              arr.push(h.section);
              headsByUser.set(h.user_id, arr);
            });
            setMembers(
              (mems || []).map((m: any) => ({
                ...m,
                user_roles: rolesByUser.get(m.id) || [],
                section_heads: headsByUser.get(m.id) || [],
              })),
            );
          }

          if (reqsErr) {
            console.error("Membership requests fetch failed:", reqsErr);
            toast.error("تعذر تحميل طلبات العضوية");
          } else {
            setPendingReqs(reqs || []);
          }
          setPolls(pollList || []);
          // Enrich member requests with author profile
          const mreqList = (mreqs as any[]) || [];
          const aids = Array.from(new Set(mreqList.map((p) => p.author_id).filter(Boolean)));
          const authMap = new Map<string, any>();
          if (aids.length) {
            const { data: aps } = await supabase
              .from("profiles")
              .select("id, arabic_name, full_name, avatar_url")
              .in("id", aids);
            (aps || []).forEach((a: any) => authMap.set(a.id, a));
          }
          setMemberRequests(
            mreqList.map((p) => ({ ...p, author: authMap.get(p.author_id) || null })),
          );

          // Enrich bug reports with reporter profile
          const bugList = (bugs as any[]) || [];
          const bids = Array.from(new Set(bugList.map((b) => b.reporter_id).filter(Boolean)));
          const bMap = new Map<string, any>();
          if (bids.length) {
            const { data: bps } = await supabase
              .from("profiles")
              .select("id, arabic_name, full_name, avatar_url")
              .in("id", bids);
            (bps || []).forEach((a: any) => bMap.set(a.id, a));
          }
          setBugReports(bugList.map((b) => ({ ...b, reporter: bMap.get(b.reporter_id) || null })));

          // Fetch FCM Token Count via security-definer RPC (admin/chairman only)
          const { data: tcCount } = await supabase.rpc("count_fcm_tokens" as any);
          setFcmTokenCount((tcCount as number | null) ?? 0);

          // 4. Fetch Master Archive Data
          const [
            { data: archMeetings },
            { data: archAttendees },
            { data: archTrips },
            { data: archTasks },
            { data: archOccasions },
            { data: archProfiles },
            { data: archRequests },
          ] = await Promise.all([
            supabase.from("meetings").select("*").order("scheduled_at", { ascending: false }),
            supabase.from("meeting_attendees").select("*"),
            supabase.from("trips").select("*").order("start_date", { ascending: false }),
            supabase.from("tasks").select("*").order("created_at", { ascending: false }),
            supabase.from("events").select("*").order("starts_at", { ascending: false }),
            supabase.from("profiles").select("id, arabic_name, full_name, avatar_url"),
            supabase
              .from("private_requests")
              .select("id,author_id,title,body,visibility,status,created_at,updated_at")
              .eq("status", "closed")
              .order("updated_at", { ascending: false }),
          ]);

          const profMap = new Map<string, any>((archProfiles || []).map(p => [p.id, p]));

          const attendeesByMeeting = new Map<string, any[]>();
          (archAttendees || []).forEach((a: any) => {
            const arr = attendeesByMeeting.get(a.meeting_id) || [];
            arr.push({ ...a, profiles: profMap.get(a.user_id) });
            attendeesByMeeting.set(a.meeting_id, arr);
          });

          const archiveNow = new Date();
          setArchiveData({
            meetings: (archMeetings || [])
              .map((meeting) => ({
                ...meeting,
                attendees: attendeesByMeeting.get(meeting.id) || [],
              }))
              .filter((meeting) => isMeetingArchived(meeting, archiveNow)),
            trips: (archTrips || []).filter((trip) => isTripArchived(trip, archiveNow)),
            tasks: (archTasks || [])
              .map((task) => ({
                ...task,
                assignee: profMap.get(task.assignee_id),
              }))
              .filter((task) => isTaskArchived(task, archiveNow)),
            occasions: (archOccasions || [])
              .filter((occasion) => isFamilyOccasionEvent(occasion))
              .filter((occasion) => isFamilyOccasionArchived(occasion, archiveNow)),
            requests: (archRequests || []).map((request) => ({
              ...request,
              author: profMap.get(request.author_id),
            })),
          });

        } catch (err) {
          console.error("Admin data load error:", err);
          toast.error("فشل تحميل بعض البيانات الإدارية");
        }
      }
    } finally {
      setLoading(false);
    }
  }, [meId, isA, isCouncilLeadership, canSeeTechTools, isSiteChairman, primaryRole, activeDayKey]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (!isA) return;

    fetchSystemHealth();
    const intervalId = window.setInterval(fetchSystemHealth, 60_000);
    return () => window.clearInterval(intervalId);
  }, [isA, fetchSystemHealth]);

  // "Member requests" tab is chairman-only; fall back to requests if not chairman
  useEffect(() => {
    if (!isSiteChairman && tab === "member_requests") setTab("requests");
  }, [isSiteChairman, tab]);

  const updateReqStatus = async (id: string, status: "approved" | "pending" | "rejected") => {
    if (!isPowerUser || requestMutationInFlight.current) return;
    requestMutationInFlight.current = true;
    setRequestBusyId(id);
    try {
      if (status === "approved") {
        const res = await approveFn({ data: { id } });
        if (!res.ok) throw new Error("لم تكتمل الموافقة على طلب العضوية");
        toast.success("تم قبول العضو وإرسال رابط تعيين كلمة المرور");
      } else {
        const { error } = await supabase.from("account_requests").update({ status }).eq("id", id);
        if (error) throw error;
        toast.success("تم تحديث حالة الطلب");
      }
      await loadData();
    } catch (err: any) {
      console.error("Approve error:", err);
      toast.error("فشل تحديث الطلب: " + (err.message || "خطأ غير معروف"));
    } finally {
      requestMutationInFlight.current = false;
      setRequestBusyId(null);
    }
  };

  const deleteReq = async (id: string) => {
    if (!confirm("حذف الطلب نهائياً؟")) return;
    await supabase.from("account_requests").delete().eq("id", id);
    toast.success("تم الحذف");
    loadData();
  };

  const deleteMember = async (uid: string, name: string) => {
    if (!confirm(`هل أنت متأكد من حذف حساب ${name} نهائياً؟`)) return;
    try {
      await deleteMemberFn({ data: { userId: uid } });
      toast.success("تم حذف الحساب بنجاح");
      loadData();
    } catch (err: any) {
      toast.error("فشل الحذف", { description: err?.message || "خطأ غير معروف" });
    }
  };

  /** Account activation only — roles/sections are managed in the governance tab. */
  const toggleMemberActive = async (uid: string, next: boolean) => {
    const { error } = await supabase.from("profiles").update({ is_active: next }).eq("id", uid);
    if (error) {
      toast.error("تعذر تحديث حالة الحساب", { description: error.message });
      return;
    }
    setMembers((prev) => prev.map((m) => (m.id === uid ? { ...m, is_active: next } : m)));
    toast.success(next ? "تم تفعيل الحساب" : "تم تعطيل الحساب");
  };

  /** Single source of truth for permissions: jump to the governance tab. */
  const goManagePermissions = (_uid: string, name: string) => {
    setGovernanceFocus(name);
    setTab("governance");
  };


  // Announcement Handlers
  const onPickImage = async (file: File) => {
    try {
      const ext = file.name.split(".").pop() || "jpg";
      const path = `anns/${crypto.randomUUID()}.${ext}`;
      const { error: upErr } = await supabase.storage.from("trip-images").upload(path, file);
      if (upErr) throw upErr;

      const { data: sign } = await supabase.storage
        .from("trip-images")
        .createSignedUrl(path, 60 * 60 * 24 * 365);
      setAnnImagePreview(sign?.signedUrl || URL.createObjectURL(file));
      setAnnImage(file);
    } catch (err: any) {
      toast.error("فشل معالجة الصورة");
    }
  };

  const handleSaveAnn = async () => {
    if (!annDraft.title.trim() || !annDraft.body.trim()) return;
    setAnnSaving(true);
    let body = annDraft.body;

    try {
      if (annImage) {
        const ext = annImage.name.split(".").pop() || "jpg";
        const path = `anns/${crypto.randomUUID()}.${ext}`;
        const { error: upErr } = await supabase.storage.from("trip-images").upload(path, annImage);
        if (upErr) throw upErr;
        body = `---image:${path}\n${body}`;
      } else if (annDraft.id) {
        // Keep existing image if not uploading a new one during edit
        const existing = memberRequests.find((a: any) => a.id === annDraft.id);
        const imgMatch = existing?.body?.match(/^---image:.*\n/);
        if (imgMatch) body = imgMatch[0] + body;
      }

      if (annDraft.id) {
        const { error } = await supabase
          .from("majlis_posts")
          .update({ title: annDraft.title, body })
          .eq("id", annDraft.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("majlis_posts").insert({
          title: annDraft.title,
          body,
          kind: "announcement",
          author_id: meId!,
        });
        if (error) throw error;
      }

      toast.success("تم حفظ الإعلان بنجاح");

      if (!annDraft.id) {
        sendFcm({
          data: {
            title: "📢 إعلان رسمي جديد",
            body: annDraft.title,
          },
        }).catch((err) => console.warn("FCM error:", err));
      }

      setAnnDraft({ id: "", title: "", body: "" });
      setAnnImage(null);
      setAnnImagePreview(null);
      setShowAnnForm(false);
      loadData();
    } catch (err: any) {
      console.error("Save announcement error:", err);
      toast.error("تعذر حفظ الإعلان: " + err.message);
    } finally {
      setAnnSaving(false);
    }
  };

  // Keep the selected tab within the sections this user is actually allowed to open.
  // This hook must stay before every conditional return so React hook order never changes.
  useEffect(() => {
    const allowedTabs: AdminTab[] = [];

    if (isCouncilLeadership) {
      allowedTabs.push(
        "governance",
        "requests",
        "members",
        "polls",
        "profile_changes",
        "master_archive",
        "suggestions",
      );
    }
    if (isSiteChairman) allowedTabs.push("member_requests");
    if (canSeeTechTools) allowedTabs.push("bugs");
    if (canBackup) allowedTabs.push("backup");

    if (allowedTabs.length > 0 && !allowedTabs.includes(tab)) {
      setTab(allowedTabs[0]);
    }
  }, [isCouncilLeadership, isSiteChairman, canSeeTechTools, canBackup, tab]);

  if (loading && !profile.name)
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <Loader2 className="animate-spin size-10 text-primary" />
      </div>
    );

  const filteredMembers = members.filter((m) => {
    const fn = (m.full_name || "").toLowerCase();
    const an = (m.arabic_name || "").toLowerCase();
    const s = memberSearch.toLowerCase();
    return fn.includes(s) || an.includes(s);
  });

  const openBugCount = bugReports.filter((report: any) => report.status === "open").length;
  const archiveCount = Object.values(archiveData).reduce(
    (total, entries) => total + entries.length,
    0,
  );
  type AdminSection = {
    key: AdminTab;
    label: string;
    shortLabel: string;
    description: string;
    icon: any;
    count?: number;
    visible: boolean;
  };
  const adminSections: AdminSection[] = ([
    {
      key: "governance",
      label: "إدارة المجلس والصلاحيات",
      shortLabel: "الصلاحيات",
      description: "رئيس المجلس ونائبه والمسؤول التقني ومسؤولو الأقسام وتعيين الرتب.",
      icon: Crown,
      visible: isCouncilLeadership,
    },
    {
      key: "requests",
      label: "إدارة العضوية",
      shortLabel: "العضوية",
      description: "مراجعة طلبات الانضمام واعتماد الأعضاء ومتابعة الطلبات المقبولة والمرفوضة.",
      icon: UserPlus,
      count: reqCounts.pending,
      visible: isCouncilLeadership,
    },
    {
      key: "members",
      label: "سجل الأعضاء",
      shortLabel: "الأعضاء",
      description: "إدارة السجل الرسمي للأعضاء والحسابات والبيانات.",
      icon: Users,
      count: members.length,
      visible: isCouncilLeadership,
    },
    {
      key: "polls",
      label: "مجلس الشورى",
      shortLabel: "الشورى",
      description: "إدارة الاستفتاءات والقرارات ومتابعة نتائج التصويت.",
      icon: BarChart3,
      count: polls.length,
      visible: isCouncilLeadership,
    },
    {
      key: "profile_changes",
      label: "تعديل بيانات الهوية",
      shortLabel: "الهوية",
      description: "مراجعة طلبات تعديل الاسم والجنس وتاريخ الميلاد ومنع انتحال الهوية.",
      icon: Shield,
      visible: isCouncilLeadership,
    },
    {
      key: "member_requests",
      label: "طلبات الأعضاء",
      shortLabel: "الطلبات",
      description: "متابعة الطلبات والمبادرات المرفوعة لرئيس المجلس.",
      icon: Megaphone,
      count: memberRequests.length,
      visible: isSiteChairman,
    },
    {
      key: "master_archive",
      label: "الأرشيف المركزي",
      shortLabel: "الأرشيف",
      description: "الرجوع إلى السجلات التاريخية لجميع أعمال المجلس.",
      icon: Archive,
      count: archiveCount,
      visible: isCouncilLeadership,
    },
    {
      key: "bugs",
      label: "الدعم التقني",
      shortLabel: "الدعم",
      description: "متابعة البلاغات التقنية وإغلاق الحالات المعالجة.",
      icon: Shield,
      count: openBugCount,
      visible: canSeeTechTools,
    },
    {
      key: "suggestions",
      label: "المقترحات",
      shortLabel: "المقترحات",
      description: "استقبال أفكار الأعضاء وفرز المقترحات التطويرية.",
      icon: Inbox,
      visible: isCouncilLeadership,
    },
    {
      key: "backup",
      label: "النسخ الاحتياطي",
      shortLabel: "النسخ",
      description: "تنزيل نسخة كاملة من كل بيانات الموقع والحسابات والمشاركات والملفات.",
      icon: DatabaseBackup,
      visible: canBackup,
    },
  ] as AdminSection[]).filter((section) => section.visible);

  const activeAdminSection =
    adminSections.find((section) => section.key === tab) ||
    adminSections[0] || {
      key: "requests" as AdminTab,
      label: "الإدارة",
      shortLabel: "الإدارة",
      description: "لا توجد وحدة إدارية متاحة لهذه الصلاحية.",
      icon: Shield,
      visible: false,
    };
  const hasVisibleAdminSection = adminSections.length > 0;

  const ActiveAdminIcon = activeAdminSection?.icon || Shield;
  const todayLabel = new Intl.DateTimeFormat("ar-SA", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());
  const displayedHealthStatus: keyof typeof HEALTH_COPY = healthError
    ? "unknown"
    : systemHealth?.overall || "unknown";
  const displayedHealthCopy = HEALTH_COPY[displayedHealthStatus];
  const healthIndicatorLabel =
    healthLoading && !systemHealth ? "جاري فحص الخدمات الأساسية..." : displayedHealthCopy.label;
  const lastHealthCheckLabel = systemHealth
    ? new Intl.DateTimeFormat("ar-SA", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }).format(new Date(systemHealth.checked_at))
    : "لم يكتمل الفحص بعد";

  return (
    <AppShell title="الإدارة" user={{ name: "", role: "", initial: "ص" }} fullWidth>
      <div className="admin-executive-page" dir="rtl">
        <header className="admin-executive-hero animate-fade-up">
          <div className="admin-hero-pattern" aria-hidden="true" />
          <div className="admin-hero-watermark" aria-hidden="true">
            <div
              className="logo-alsaif-banner"
              style={{ "--logo-url": `url(${dynamicLogo || ""})` } as any}
            />
          </div>

          <div className="admin-hero-main">
            <div className="admin-hero-brand">
              <div className="admin-official-seal" aria-hidden="true">
                <div
                  className="logo-alsaif-banner"
                  style={{ "--logo-url": `url(${dynamicLogo || ""})` } as any}
                />
                <ShieldCheck />
              </div>
              <div className="admin-hero-copy">
                <span>ديوان عائلة السيف · مركز الحوكمة</span>
                <h1>مجلس الإدارة</h1>
                <p>إدارة العضوية والقرارات والصلاحيات والسجلات من مركز موحّد وآمن.</p>
              </div>
            </div>

            <div className="admin-role-card">
              <Crown aria-hidden="true" />
              <span>
                <small>صفة الدخول الحالية</small>
                <b>{profile.role || "مسؤول المجلس"}</b>
              </span>
              <i aria-hidden="true" />
            </div>
          </div>

          <div className="admin-hero-footer">
            <span><CalendarDays /> {todayLabel}</span>
            {isA ? (
              <button
                type="button"
                onClick={() => setShowHealthDetails(true)}
                className={cn(
                  "admin-system-status",
                  healthLoading && !systemHealth
                    ? "is-checking"
                    : `is-${displayedHealthStatus}`,
                )}
                aria-label={`${healthIndicatorLabel}. عرض تفاصيل حالة النظام`}
              >
                {healthLoading && !systemHealth ? <Loader2 className="animate-spin" /> : <i />}
                <span>{healthIndicatorLabel}</span>
                <ChevronDown className="admin-status-chevron" />
              </button>
            ) : (
              <span className="admin-system-status is-unknown"><i /> حالة النظام متاحة للمسؤولين</span>
            )}
          </div>
        </header>

        {!isA || !hasVisibleAdminSection ? (
          <div className="admin-restricted-card animate-fade-up">
            <div>
              <Shield size={36} />
            </div>
            <span>
              <small>منطقة إدارية محمية</small>
              <b>الدخول محدود لمسؤولي المجلس والنظام فقط.</b>
            </span>
          </div>
        ) : (
          <>
            <section className="admin-metrics-grid animate-fade-up" aria-label="ملخص الإدارة">
              <article className="admin-metric-card is-attention">
                <div><Clock /></div>
                <span><small>تحتاج إلى مراجعة</small><b>{reqCounts.pending}</b><em>طلب عضوية</em></span>
              </article>
              <article className="admin-metric-card">
                <div><Users /></div>
                <span><small>السجل الرسمي</small><b>{members.length}</b><em>عضو مسجل</em></span>
              </article>
              <article className="admin-metric-card">
                <div><BarChart3 /></div>
                <span><small>ملفات الشورى</small><b>{polls.length}</b><em>قرار واستفتاء</em></span>
              </article>
              <article className={cn("admin-metric-card", openBugCount > 0 && "is-alert")}>
                <div><ShieldCheck /></div>
                <span><small>حالة الدعم</small><b>{openBugCount}</b><em>بلاغ مفتوح</em></span>
              </article>
            </section>

            <div className="admin-workspace">
              <aside className="admin-navigation" aria-label="أقسام الإدارة">
                <div className="admin-navigation-title">
                  <span>أقسام الديوان</span>
                  <small>اختر الوحدة الإدارية</small>
                </div>
                <nav role="tablist">
                  {adminSections.map((section) => {
                    const Icon = section.icon;
                    return (
                      <button
                        key={section.key}
                        type="button"
                        role="tab"
                        aria-selected={tab === section.key}
                        onClick={() => setTab(section.key)}
                        className={cn(tab === section.key && "is-active")}
                      >
                        <span className="admin-nav-icon"><Icon /></span>
                        <span className="admin-nav-copy">
                          <b>{section.label}</b>
                          <small>{section.shortLabel}</small>
                        </span>
                        {section.count !== undefined && (
                          <em className={cn(section.count > 0 && "has-items")}>{section.count}</em>
                        )}
                      </button>
                    );
                  })}
                </nav>
                <div className="admin-navigation-note">
                  <ShieldCheck />
                  <span><b>وصول محمي</b><small>تُسجّل الإجراءات الإدارية</small></span>
                </div>
              </aside>

              <main className="admin-content-shell">
                <header className="admin-content-heading">
                  <div className="admin-content-icon"><ActiveAdminIcon /></div>
                  <div>
                    <span>ديوان الإدارة / {activeAdminSection.shortLabel}</span>
                    <h2>{activeAdminSection.label}</h2>
                    <p>{activeAdminSection.description}</p>
                  </div>
                </header>
                <div className="admin-content-body">

            {tab === "governance" && isCouncilLeadership && (
              <CouncilGovernance focusName={governanceFocus} />
            )}

            {tab === "suggestions" && isCouncilLeadership && <SuggestionsManager />}

            {tab === "profile_changes" && isCouncilLeadership && (
              <ProfileChangeRequests />
            )}


            {tab === "requests" && isCouncilLeadership && (
              <section className="admin-requests-timeline space-y-8 animate-fade-up">
                <div className="admin-request-filterbar flex items-center justify-between gap-4 flex-wrap">
                  <div className="admin-request-filter-title flex items-center gap-4">
                    <h3 className="text-xs font-black text-muted-foreground uppercase tracking-[0.3em]">
                      تصنيف الطلبات
                    </h3>
                    <div className="h-px w-24 bg-border/60" />
                  </div>
                  <div className="admin-request-filters flex items-center gap-2">
                    {REQ_TABS.map((t) => (
                      <button
                        key={t.key}
                        onClick={() => setReqTab(t.key)}
                        className={cn(
                          "admin-request-filter px-5 py-2 rounded-full text-xs font-black transition-all border",
                          reqTab === t.key
                            ? "bg-primary text-white border-primary shadow-lg"
                            : "bg-card text-muted-foreground border-border hover:bg-muted",
                        )}
                      >
                        {t.label} <span className="ms-2 opacity-50">{reqCounts[t.key]}</span>
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => void refreshMembershipRequests()}
                    disabled={requestsRefreshing || requestBusyId !== null}
                    className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2 text-xs font-bold text-muted-foreground disabled:opacity-50"
                  >
                    <RefreshCw size={14} className={cn(requestsRefreshing && "animate-spin")} />
                    تحديث
                  </button>
                </div>
                <div className="admin-request-list grid gap-6">
                  {pendingReqs
                    .filter((r) => r.status === reqTab)
                    .map((r) => (
                      <RequestCard
                        key={r.id}
                        req={r}
                        onStatus={updateReqStatus}
                        onDelete={deleteReq}
                        canManage={isPowerUser}
                        disabled={requestBusyId !== null}
                      />
                    ))}
                  {pendingReqs.filter((r) => r.status === reqTab).length === 0 && (
                    <div className="admin-request-empty p-20 text-center text-muted-foreground italic bg-muted/20 rounded-[40px] border-2 border-dashed">
                      لا توجد طلبات في هذا القسم حالياً.
                    </div>
                  )}
                </div>
              </section>
            )}

            {tab === "members" && (
              <section className="space-y-8 animate-fade-up">
                <div className="relative">
                  <Search className="absolute right-6 top-1/2 -translate-y-1/2 text-muted-foreground size-5" />
                  <input
                    value={memberSearch}
                    onChange={(e) => setMemberSearch(e.target.value)}
                    placeholder="ابحث عن عضو بالاسم..."
                    className="w-full h-16 pr-14 pl-8 rounded-3xl bg-card border-2 border-border/40 focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all font-bold"
                  />
                </div>
                <div className="grid grid-cols-1 gap-4">
                  {filteredMembers.map((m) => (
                    <MemberAdminRow
                      key={m.id}
                      member={m}
                      meId={meId}
                      currentRole={
                        Array.isArray(m.user_roles)
                          ? m.user_roles[0]?.role
                          : m.user_roles?.role || "member"
                      }
                      sectionHeads={m.section_heads || []}
                      onDelete={deleteMember}
                      onToggleActive={toggleMemberActive}
                      onManagePermissions={goManagePermissions}
                      fullName={m.arabic_name || m.full_name || "عضو"}
                      canManageAccounts={isCouncilLeadership}
                    />

                  ))}
                  {filteredMembers.length === 0 && (
                    <div className="p-20 text-center bg-muted/10 rounded-[40px] border-2 border-dashed text-muted-foreground italic">
                      {loading ? "جاري جلب قائمة الأعضاء..." : members.length === 0 ? "قائمة الأعضاء فارغة أو لا تملك صلاحية عرضها." : "لا توجد نتائج مطابقة للبحث."}
                    </div>
                  )}
                </div>
              </section>
            )}

            {tab === "polls" && <PollsManager list={polls} meId={meId} onRefresh={loadData} />}

            {tab === "master_archive" && (
              <MasterArchive data={archiveData} onRefresh={loadData} />
            )}

            {tab === "member_requests" && (
              <section className="animate-fade-up space-y-6">
                <div className="space-y-1">
                  <h3 className="text-xl font-black text-primary tracking-tight">طلبات الأعضاء</h3>
                  <p className="text-sm font-bold text-muted-foreground opacity-60">
                    الطلبات التي ينشرها الأعضاء من ركن الأعضاء — يطّلع عليها رئيس المجلس مباشرة.
                  </p>
                </div>
                <div className="grid gap-4">
                  {memberRequests.length === 0 && (
                    <div className="p-16 text-center text-muted-foreground italic bg-muted/20 rounded-[36px] border-2 border-dashed">
                      لا توجد طلبات من الأعضاء حالياً.
                    </div>
                  )}
                  {memberRequests.map((r: any) => {
                    const author = r.author?.arabic_name || r.author?.full_name || "عضو";
                    const cleanBody = (r.body || "").replace(/^---image:.*\n/, "");
                    return (
                      <div key={r.id} className="card-surface p-6 md:p-8 space-y-4">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="size-12 rounded-2xl border-2 border-gold-primary/20 overflow-hidden shrink-0">
                              <UserAvatar
                                path={r.author?.avatar_url}
                                name={author}
                                className="size-full"
                                userId={r.author_id}
                              />
                            </div>
                            <div className="min-w-0">
                              <h4 className="text-base font-black text-primary truncate">
                                {author}
                              </h4>
                              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                                {new Date(r.created_at).toLocaleDateString("ar-SA", {
                                  day: "numeric",
                                  month: "long",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </p>
                            </div>
                          </div>
                          <button
                            onClick={async () => {
                              if (!confirm("حذف الطلب؟")) return;
                              const { error } = await supabase
                                .from("member_posts" as any)
                                .delete()
                                .eq("id", r.id);
                              if (error) toast.error("تعذر الحذف");
                              else {
                                toast.success("تم الحذف");
                                loadData();
                              }
                            }}
                            className="size-10 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center hover:bg-rose-500 hover:text-white transition-all shrink-0"
                            title="حذف"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                        <div className="space-y-2">
                          <h5 className="text-lg font-black text-foreground leading-tight">
                            {r.title}
                          </h5>
                          {cleanBody && (
                            <p className="text-sm font-bold text-muted-foreground/90 whitespace-pre-wrap leading-relaxed">
                              {cleanBody}
                            </p>
                          )}
                        </div>
                        <div className="pt-3 border-t border-border/40 flex justify-end">
                          <Link
                            to="/community"
                            className="text-xs font-black text-primary hover:underline"
                          >
                            عرض في ركن الأعضاء ←
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {tab === "backup" && canBackup && <SystemBackup />}

            {tab === "bugs" && canSeeTechTools && (
              <section className="animate-fade-up space-y-6">
                <div className="space-y-1">
                  <h3 className="text-xl font-black text-primary tracking-tight">
                    بلاغات الدعم التقني
                  </h3>
                  <p className="text-sm font-bold text-muted-foreground opacity-60">
                    البلاغات التي يرسلها الأعضاء عن الأخطاء التقنية في النظام.
                  </p>
                </div>
                <div className="grid gap-4">
                  {bugReports.length === 0 && (
                    <div className="p-16 text-center text-muted-foreground italic bg-muted/20 rounded-[36px] border-2 border-dashed">
                      لا توجد بلاغات تقنية حالياً.
                    </div>
                  )}
                  {bugReports.map((b: any) => {
                    const name = b.reporter?.arabic_name || b.reporter?.full_name || "عضو";
                    const isResolved = b.status === "resolved";
                    return (
                      <div
                        key={b.id}
                        className={cn(
                          "card-surface p-6 md:p-8 space-y-4",
                          isResolved && "opacity-60",
                        )}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="size-12 rounded-2xl border-2 border-gold-primary/20 overflow-hidden shrink-0">
                              <UserAvatar
                                path={b.reporter?.avatar_url}
                                name={name}
                                className="size-full"
                                userId={b.reporter_id}
                              />
                            </div>
                            <div className="min-w-0">
                              <h4 className="text-base font-black text-primary truncate">{name}</h4>
                              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                                {new Date(b.created_at).toLocaleDateString("ar-SA", {
                                  day: "numeric",
                                  month: "long",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span
                              className={cn(
                                "px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest",
                                isResolved
                                  ? "bg-emerald-500/15 text-emerald-600"
                                  : "bg-rose-500/15 text-rose-600",
                              )}
                            >
                              {isResolved ? "مُعالَج" : "مفتوح"}
                            </span>
                            <button
                              onClick={async () => {
                                const next = isResolved ? "open" : "resolved";
                                const { error } = await supabase
                                  .from("bug_reports" as any)
                                  .update({ status: next })
                                  .eq("id", b.id);
                                if (error) toast.error("تعذر التحديث");
                                else {
                                  toast.success(
                                    next === "resolved" ? "تم تعليمه كمُعالَج" : "تمت إعادة الفتح",
                                  );
                                  loadData();
                                }
                              }}
                              className="size-10 rounded-2xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center hover:bg-emerald-500 hover:text-white transition-all"
                              title={isResolved ? "إعادة فتح" : "تعليم كمُعالَج"}
                            >
                              <Check size={16} />
                            </button>
                            <button
                              onClick={async () => {
                                if (!confirm("حذف البلاغ نهائياً؟")) return;
                                const { error } = await supabase
                                  .from("bug_reports" as any)
                                  .delete()
                                  .eq("id", b.id);
                                if (error) toast.error("تعذر الحذف");
                                else {
                                  toast.success("تم الحذف");
                                  loadData();
                                }
                              }}
                              className="size-10 rounded-2xl bg-rose-500/10 text-rose-600 flex items-center justify-center hover:bg-rose-500 hover:text-white transition-all"
                              title="حذف"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                        <p className="text-sm font-bold text-foreground/90 whitespace-pre-wrap leading-relaxed">
                          {b.body}
                        </p>
                        {b.image_url && (
                          <a href={b.image_url} target="_blank" rel="noreferrer" className="block">
                            <img
                              src={b.image_url}
                              alt="لقطة شاشة"
                              className="max-h-80 w-auto rounded-2xl border border-border/40"
                            />
                          </a>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
                </div>
              </main>
            </div>
          </>
        )}
      </div>

      <AnimatePresence>
        {showHealthDetails && (
          <div
            className="admin-health-overlay"
            dir="rtl"
            onMouseDown={(event) => {
              if (event.currentTarget === event.target) setShowHealthDetails(false);
            }}
          >
            <motion.section
              initial={{ opacity: 0, scale: 0.96, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 12 }}
              transition={{ duration: 0.2 }}
              className="admin-health-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="system-health-title"
            >
              <header className="admin-health-dialog-header">
                <div>
                  <span>مراقبة التشغيل</span>
                  <h2 id="system-health-title">حالة خدمات النظام</h2>
                  <p>فحص مباشر وآمن للخدمات الأساسية — لا يتضمن فحصًا أمنيًا شاملًا.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowHealthDetails(false)}
                  aria-label="إغلاق"
                >
                  <X />
                </button>
              </header>

              <div className={cn("admin-health-summary", `is-${displayedHealthStatus}`)}>
                <div>
                  {displayedHealthStatus === "operational" ? <CheckCircle2 /> : <AlertTriangle />}
                </div>
                <span>
                  <b>{healthIndicatorLabel}</b>
                  <small>{displayedHealthCopy.detail}</small>
                </span>
                {systemHealth && <em>{systemHealth.duration_ms} ms</em>}
              </div>

              {healthError && !systemHealth ? (
                <div className="admin-health-error">
                  <AlertTriangle />
                  <span>
                    <b>لم تكتمل عملية الفحص</b>
                    <small>{healthError}</small>
                  </span>
                </div>
              ) : (
                <div className="admin-health-checks">
                  {(systemHealth?.checks || []).map((check) => {
                    const CheckIcon = HEALTH_ICONS[check.key] || Server;
                    return (
                      <article key={check.key} className={cn("admin-health-check", `is-${check.status}`)}>
                        <div className="admin-health-check-icon"><CheckIcon /></div>
                        <span>
                          <b>{check.label}</b>
                          <small>{check.message}</small>
                        </span>
                        <div className="admin-health-check-result">
                          <i />
                          <em>
                            {check.status === "operational"
                              ? "يعمل"
                              : check.status === "degraded"
                                ? "جزئي"
                                : "متوقف"}
                          </em>
                          <small>{check.latency_ms} ms</small>
                        </div>
                      </article>
                    );
                  })}
                  {healthLoading && !systemHealth && (
                    <div className="admin-health-loading">
                      <Loader2 className="animate-spin" /> جاري تنفيذ الفحوصات...
                    </div>
                  )}
                </div>
              )}

              <footer className="admin-health-dialog-footer">
                <span>
                  آخر فحص: <b>{lastHealthCheckLabel}</b>
                  {systemHealth && <> · يتجدد تلقائيًا كل دقيقة</>}
                </span>
                <button type="button" onClick={fetchSystemHealth} disabled={healthLoading}>
                  <RefreshCw className={cn(healthLoading && "animate-spin")} />
                  {healthLoading ? "جاري الفحص" : "إعادة الفحص"}
                </button>
              </footer>
            </motion.section>
          </div>
        )}
      </AnimatePresence>
    </AppShell>
  );
}

function MasterArchive({ data, onRefresh }: { data: any; onRefresh: () => void }) {
  const [subTab, setSubTab] = useState<"meetings" | "trips" | "tasks" | "occasions" | "requests">("meetings");

  return (
    <section className="animate-fade-up space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-xl font-black text-primary tracking-tight">مركز بيانات العائلة</h3>
          <p className="text-sm font-bold text-muted-foreground opacity-60">
            يحفظ الاجتماعات والرحلات والمناسبات والمهام المنتهية دون حذفها.
          </p>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2 text-xs font-black text-primary transition hover:bg-muted"
        >
          <RefreshCw size={15} />
          تحديث الأرشيف
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2 p-1 bg-muted/20 rounded-2xl w-fit max-w-full">
        <button
          onClick={() => setSubTab("meetings")}
          className={cn(
            "px-6 py-2 rounded-xl text-xs font-black transition-all",
            subTab === "meetings" ? "bg-white text-primary shadow-sm" : "text-muted-foreground",
          )}
        >
          الاجتماعات ({data.meetings.length})
        </button>
        <button
          onClick={() => setSubTab("trips")}
          className={cn(
            "px-6 py-2 rounded-xl text-xs font-black transition-all",
            subTab === "trips" ? "bg-white text-primary shadow-sm" : "text-muted-foreground",
          )}
        >
          الرحلات ({data.trips.length})
        </button>
        <button
          onClick={() => setSubTab("occasions")}
          className={cn(
            "px-6 py-2 rounded-xl text-xs font-black transition-all",
            subTab === "occasions" ? "bg-white text-primary shadow-sm" : "text-muted-foreground",
          )}
        >
          المناسبات ({data.occasions.length})
        </button>
        <button
          onClick={() => setSubTab("tasks")}
          className={cn(
            "px-6 py-2 rounded-xl text-xs font-black transition-all",
            subTab === "tasks" ? "bg-white text-primary shadow-sm" : "text-muted-foreground",
          )}
        >
          المهام ({data.tasks.length})
        </button>
        <button
          onClick={() => setSubTab("requests")}
          className={cn(
            "px-6 py-2 rounded-xl text-xs font-black transition-all",
            subTab === "requests" ? "bg-white text-primary shadow-sm" : "text-muted-foreground",
          )}
        >
          الطلبات المغلقة ({data.requests.length})
        </button>
      </div>

      <div className="grid gap-6">
        {subTab === "meetings" && (
          <div className="space-y-4">
            {data.meetings.map((m: any) => (
              <div key={m.id} className="card-surface p-6 md:p-8 space-y-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <h4 className="text-xl font-black text-primary">{m.title}</h4>
                    <p className="text-xs font-bold text-muted-foreground">
                      {new Date(m.scheduled_at).toLocaleDateString("ar-SA", {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                  <div className="px-4 py-1.5 rounded-full bg-primary/5 border border-primary/10 text-[10px] font-black text-primary uppercase tracking-widest">
                    {m.status === "completed" ? "مكتمل" : "مجدول"}
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-gold-primary">
                    <Users size={16} />
                    <span className="text-[10px] font-black uppercase tracking-widest">
                      قائمة الحضور ({m.attendees.filter((a: any) => a.rsvp === "going").length})
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {m.attendees.length === 0 ? (
                      <p className="text-xs text-muted-foreground italic">لا توجد ردود بعد.</p>
                    ) : (
                      m.attendees.map((a: any) => (
                        <div
                          key={a.user_id}
                          className={cn(
                            "flex items-center gap-2 px-3 py-1.5 rounded-full border text-[11px] font-bold transition-all",
                            a.rsvp === "going"
                              ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-600"
                              : a.rsvp === "not_going"
                                ? "bg-rose-500/10 border-rose-500/20 text-rose-600"
                                : "bg-muted border-border text-muted-foreground",
                          )}
                        >
                          <div className="size-5 rounded-full overflow-hidden shrink-0">
                            <UserAvatar
                              path={a.profiles?.avatar_url}
                              name={a.profiles?.arabic_name || a.profiles?.full_name || "عضو"}
                              className="size-full"
                            />
                          </div>
                          <span>{a.profiles?.arabic_name || a.profiles?.full_name || "عضو"}</span>
                          {a.companions_count > 0 && (
                            <span className="ms-1 opacity-60">+{a.companions_count}</span>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {subTab === "trips" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {data.trips.map((t: any) => (
              <div key={t.id} className="card-surface overflow-hidden group">
                <div className="h-40 bg-muted relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10" />
                  <div className="absolute bottom-4 right-4 z-20 text-white">
                    <h4 className="text-lg font-black">{t.title}</h4>
                    <p className="text-[10px] opacity-80">
                      {t.start_date ? new Date(t.start_date).toLocaleDateString("ar-SA") : "لم يحدد موعد"}
                    </p>
                  </div>
                </div>
                <div className="p-6 space-y-4">
                  <p className="text-sm font-bold text-muted-foreground line-clamp-2">
                    {t.description}
                  </p>
                  <div className="flex items-center justify-between pt-4 border-t border-border/40">
                    <div className="flex items-center gap-2 text-gold-primary">
                      <MapPin size={14} />
                      <span className="text-xs font-bold">{t.location || "غير محدد"}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {subTab === "occasions" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {data.occasions.length === 0 ? (
              <div className="card-surface col-span-full p-12 text-center text-sm font-bold text-muted-foreground">
                لا توجد مناسبات منتهية حتى الآن.
              </div>
            ) : (
              data.occasions.map((occasion: any) => (
                <div key={occasion.id} className="card-surface p-6 space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <span className="text-[10px] font-black text-gold-primary">مناسبة عائلية محفوظة</span>
                      <h4 className="text-lg font-black text-primary">{occasion.title}</h4>
                    </div>
                    <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-rose-500/10 text-rose-600">
                      <CalendarDays size={19} />
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 border-t border-border/40 pt-4 text-xs font-bold text-muted-foreground">
                    <span>
                      {new Date(occasion.starts_at).toLocaleDateString("ar-SA", {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </span>
                    {occasion.location && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin size={13} />
                        {occasion.location}
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {subTab === "requests" && (
          <div className="space-y-4">
            {data.requests.length === 0 ? (
              <div className="card-surface p-12 text-center text-sm font-bold text-muted-foreground">
                لا توجد طلبات خاصة مغلقة حتى الآن.
              </div>
            ) : (
              data.requests.map((request: any) => (
                <div key={request.id} className="card-surface p-6 space-y-3">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-3 py-1 rounded-full text-[10px] font-black text-white bg-slate-600">
                          مغلق
                        </span>
                        <span className="px-3 py-1 rounded-full text-[10px] font-black bg-muted text-muted-foreground">
                          {request.visibility === "chairman_only" ? "رئيس المجلس فقط" : "رئيس المجلس والنائب"}
                        </span>
                      </div>
                      <h4 className="text-lg font-black text-primary">{request.title}</h4>
                      <p className="text-xs font-bold text-muted-foreground">
                        من: {request.author?.arabic_name || request.author?.full_name || "عضو"} · أُغلق في{" "}
                        {new Date(request.updated_at).toLocaleDateString("ar-SA", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm font-bold text-muted-foreground whitespace-pre-wrap border-t border-border/40 pt-3">
                    {request.body}
                  </p>
                </div>
              ))
            )}
          </div>
        )}

        {subTab === "tasks" && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Completed Tasks */}
              <div className="space-y-4">
                <div className="flex items-center gap-3 px-2">
                  <CheckCircle2 className="text-emerald-500" size={20} />
                  <h4 className="text-sm font-black text-emerald-600 uppercase tracking-widest">
                    المهام المنجزة
                  </h4>
                </div>
                {data.tasks.filter((t: any) => t.status === "done").map((t: any) => (
                  <div key={t.id} className="card-surface p-4 opacity-70">
                    <h5 className="font-black text-sm text-primary mb-2 line-clamp-1">{t.title}</h5>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="size-6 rounded-full overflow-hidden">
                          <UserAvatar
                            path={t.assignee?.avatar_url}
                            name={t.assignee?.arabic_name || "عضو"}
                            className="size-full"
                          />
                        </div>
                        <span className="text-[10px] font-bold text-muted-foreground">
                          {t.assignee?.arabic_name || "غير معين"}
                        </span>
                      </div>
                      <span className="text-[11px] font-black text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                        مكتمل
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pending Tasks */}
              <div className="space-y-4">
                <div className="flex items-center gap-3 px-2">
                  <Clock className="text-amber-500" size={20} />
                  <h4 className="text-sm font-black text-amber-600 uppercase tracking-widest">
                    مهام انتهى موعدها
                  </h4>
                </div>
                {data.tasks.filter((t: any) => t.status !== "done").map((t: any) => (
                  <div key={t.id} className="card-surface p-4">
                    <h5 className="font-black text-sm text-primary mb-2 line-clamp-1">{t.title}</h5>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="size-6 rounded-full overflow-hidden">
                          <UserAvatar
                            path={t.assignee?.avatar_url}
                            name={t.assignee?.arabic_name || "عضو"}
                            className="size-full"
                          />
                        </div>
                        <span className="text-[10px] font-bold text-muted-foreground">
                          {t.assignee?.arabic_name || "غير معين"}
                        </span>
                      </div>
                      <span className="text-[11px] font-black text-amber-600 bg-amber-500/10 px-2 py-0.5 rounded-full">
                        انتهى موعدها
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function RoleToggleBtn({ active, onClick, icon, label, activeClass, disabled }: any) {
  return (
    <button
      onClick={onClick}
      disabled={active || disabled}
      className={cn(
        "px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 transition-all duration-300 border",
        active
          ? cn("border-transparent shadow-lg scale-105", activeClass)
          : "bg-card text-muted-foreground border-border/60 hover:bg-muted hover:text-primary",
        disabled &&
          !active &&
          "opacity-50 cursor-not-allowed hover:bg-card hover:text-muted-foreground",
      )}
    >
      {icon} <span>{label}</span>
    </button>
  );
}

function RequestCard({ req, onStatus, onDelete, canManage, disabled = false }: { req: ReqRow; onStatus: any; onDelete: any; canManage: boolean; disabled?: boolean }) {
  const name = [req.first_name, req.father_name, req.grandfather_name].filter(Boolean).join(" ");
  const [expanded, setExpanded] = useState(false);
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn("admin-request-card card-surface p-8 group", expanded && "is-expanded")}
    >
      <div className="admin-request-card-layout flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="admin-request-identity flex items-start gap-5">
          <div className="admin-request-avatar size-16 rounded-[22px] bg-primary/5 border-2 border-gold-primary/10 flex items-center justify-center text-2xl font-black text-primary shadow-inner shrink-0">
            {req.first_name[0]}
          </div>
          <div className="admin-request-copy space-y-2">
            <h4 className="text-xl font-black text-primary tracking-tight">{name}</h4>
            <div className="admin-request-meta flex flex-wrap items-center gap-4 text-xs font-bold text-muted-foreground opacity-70">
              <span className="flex items-center gap-1.5" dir="ltr">
                <Phone className="size-3.5" /> {req.phone}
              </span>
              <span className="flex items-center gap-1.5" dir="ltr">
                <Mail className="size-3.5" /> {req.email}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="size-3.5" />{" "}
                {new Date(req.created_at).toLocaleDateString("ar-SA")}
              </span>
            </div>
            {req.note && (
              <p className="admin-request-note text-sm font-bold text-muted-foreground/80 bg-muted/30 p-4 rounded-2xl border border-border/40 mt-3 italic">
                "{req.note}"
              </p>
            )}
          </div>
        </div>
        <div className="admin-request-actions flex items-center gap-3 self-end md:self-center">
          {req.status === "pending" && canManage && (
            <>
              <button
                onClick={() => onStatus(req.id, "approved")}
                disabled={disabled}
                className="admin-request-approve px-8 py-3 rounded-2xl bg-emerald-500 text-white font-black text-sm shadow-lg hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
              >
                <Check className="size-4" strokeWidth={3} /> قبول
              </button>
              <button
                onClick={() => onStatus(req.id, "rejected")}
                disabled={disabled}
                aria-label="رفض الطلب"
                className="admin-request-reject size-12 rounded-2xl bg-red-500/10 text-red-500 flex items-center justify-center hover:bg-red-500 hover:text-white transition-all"
              >
                <X size={16} />
                <span>رفض</span>
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => setExpanded((value) => !value)}
            aria-expanded={expanded}
            className="admin-request-details px-4 py-3 rounded-2xl bg-muted/50 text-muted-foreground font-black text-xs items-center gap-2 hover:bg-primary hover:text-white transition-all"
          >
            <ChevronDown className={cn("size-4 transition-transform", expanded && "rotate-180")} />
            <span>{expanded ? "إخفاء التفاصيل" : "التفاصيل"}</span>
          </button>
          {canManage && (
            <button
              onClick={() => onDelete(req.id)}
              disabled={disabled}
              aria-label="حذف الطلب"
              className="admin-request-delete size-12 rounded-2xl bg-muted/50 text-muted-foreground flex items-center justify-center hover:bg-primary hover:text-white transition-all"
            >
              <Trash2 size={16} />
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}

const SECTION_OPTIONS: { key: string; label: string }[] = [
  { key: "meetings", label: "الاجتماعات" },
  { key: "events", label: "المهام" },
  { key: "trips", label: "الترفيه" },
  { key: "finance", label: "المالية" },
  { key: "heritage", label: "نسب وأثر" },
  { key: "majlis", label: "الأخبار" },
  { key: "community", label: "ركن الأعضاء" },
  { key: "faith", label: "نفحات إيمانية" },
];

function MemberAdminRow({
  member,
  meId,
  currentRole,
  sectionHeads = [],
  onDelete,
  onManagePermissions,
  onToggleActive,
  fullName,
  canManageAccounts = false,
}: any) {
  const isMe = member.id === meId;
  const isActive = member.is_active !== false;

  const handleToggleGuestSection = async (section: string) => {
    if (!canManageAccounts) return;
    const current = member.allowed_sections || [];
    const next = current.includes(section)
      ? current.filter((s: string) => s !== section)
      : [...current, section];

    try {
      const { error } = await supabase
        .from("profiles")
        .update({ allowed_sections: next })
        .eq("id", member.id);
      if (error) throw error;
      toast.success("تم تحديث تصاريح الضيف");
      member.allowed_sections = next;
    } catch (err: any) {
      toast.error("فشل التحديث: " + err.message);
    }
  };

  return (
    <div className="card-surface p-4 md:p-5 hover:bg-primary/5 transition-all group">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="size-12 rounded-[16px] border-2 border-gold-primary/20 overflow-hidden shadow-lg relative shrink-0">
            <UserAvatar
              path={member.avatar_url}
              name={fullName}
              className="size-full"
              userId={member.id}
            />
            {isMe && (
              <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
                <UserIcon className="size-4 text-white" />
              </div>
            )}
          </div>
          <div className="min-w-0">
            <h4 className="text-base font-black text-primary truncate tracking-tight">
              {fullName}{" "}
              {isMe && <span className="text-[10px] text-gold-primary opacity-60 mr-2">(أنت)</span>}
            </h4>
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">
              {roleLabel(currentRole)}
              {sectionHeads.length > 0 && (
                <span className="mr-2 normal-case opacity-80">
                  · {sectionHeads.map((s: string) => sectionLabel(s)).join("، ")}
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={cn(
              "px-3 py-1.5 rounded-full text-[11px] font-black border-2",
              isActive
                ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/40"
                : "bg-muted text-muted-foreground border-border",
            )}
          >
            {isActive ? "حساب مفعّل" : "حساب معطّل"}
          </span>

          {canManageAccounts && !isMe && (
            <button
              onClick={() => onToggleActive?.(member.id, !isActive)}
              className="px-4 py-2 rounded-full text-[11px] font-black border-2 border-border bg-card hover:border-primary transition-all"
            >
              {isActive ? "تعطيل الحساب" : "تفعيل الحساب"}
            </button>
          )}

          <button
            onClick={() => onManagePermissions?.(member.id, fullName)}
            className="px-4 py-2 rounded-full text-[11px] font-black border-2 border-gold-primary/40 bg-gold-primary/10 text-primary hover:bg-gold-primary hover:text-white transition-all flex items-center gap-2"
          >
            <ShieldCheck className="size-3.5" /> إدارة الصلاحيات
          </button>

          {!isMe && canManageAccounts && (
            <button
              onClick={() => onDelete(member.id, fullName)}
              className="size-10 rounded-xl bg-red-500/10 text-red-500 flex items-center justify-center hover:bg-red-500 hover:text-white transition-all shadow-sm"
            >
              <Trash2 size={16} />
            </button>
          )}
        </div>
      </div>

      {currentRole === "guest" && (
        <div className="mt-4 pt-4 border-t border-border/40 bg-slate-50/50 p-4 rounded-2xl">
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-3 flex items-center gap-2">
            <ShieldCheck size={12} /> تصاريح دخول الضيف (حدد ما يمكنه رؤيته)
          </p>
          <div className="flex flex-wrap gap-2">
            {SECTION_OPTIONS.map((s) => {
              const allowed = (member.allowed_sections || []).includes(s.key);
              return (
                <button
                  key={s.key}
                  disabled={!canManageAccounts}
                  onClick={() => handleToggleGuestSection(s.key)}
                  className={cn(
                    "px-4 py-2 rounded-xl text-[11px] font-black border transition-all flex items-center gap-2",
                    allowed
                      ? "bg-slate-800 text-white border-slate-800 shadow-md"
                      : "bg-white text-slate-400 border-slate-200 hover:border-slate-300",
                    !canManageAccounts && "opacity-50 cursor-not-allowed",
                  )}
                >
                  <div
                    className={cn(
                      "size-2 rounded-full",
                      allowed ? "bg-emerald-400 animate-pulse" : "bg-slate-200",
                    )}
                  />
                  {s.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}


function PollsManager({ list, meId, onRefresh }: any) {
  const [showForm, setShowForm] = useState(false);
  const [draft, setDraft] = useState({
    title: "",
    question: "",
    options: ["", ""],
    durationDays: "1",
    pollType: "general" as "general" | "manager" | "chairman",
  });
  const [finalizing, setFinalizing] = useState<string | null>(null);
  const runFinalize = useServerFn(finalizePoll);

  const handleSave = async () => {
    if (!draft.title || !draft.question || draft.options.some((o) => !o))
      return toast.error("يرجى إكمال البيانات");

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + parseInt(draft.durationDays || "1"));

    const pollData = {
      question: draft.question,
      options: draft.options,
      expires_at: expiresAt.toISOString(),
      type: draft.pollType,
      target_committee_only: draft.pollType !== "general",
    };

    const { error } = await supabase.from("majlis_posts").insert({
      title: draft.title,
      body: `---poll:${JSON.stringify(pollData)}---`,
      kind: "announcement",
      author_id: meId,
    });
    if (!error) {
      toast.success("تم نشر التصويت بنجاح");
      setShowForm(false);
      setDraft({
        title: "",
        question: "",
        options: ["", ""],
        durationDays: "1",
        pollType: "general",
      });
      onRefresh();
    }
  };

  const handleFinalize = async (postId: string) => {
    if (
      !confirm("هل أنت متأكد من إغلاق التصويت واستخراج المحضر الرسمي؟ سيتم حفظ التقرير في الخزنة.")
    )
      return;
    setFinalizing(postId);
    try {
      const res = await runFinalize({ data: { postId } });
      if (res.success) {
        toast.success("تم استخراج المحضر وحفظه في الخزنة بنجاح ✨");
        onRefresh();
      }
    } catch (e: any) {
      toast.error(e.message || "فشل استخراج المحضر");
    } finally {
      setFinalizing(null);
    }
  };

  return (
    <div className="space-y-8 animate-fade-up">
      <div className="flex justify-end">
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn-gold px-8 py-3.5 rounded-2xl flex items-center gap-3 text-sm font-black shadow-xl"
        >
          <Plus size={20} strokeWidth={3} /> <span>تصويت جديد</span>
        </button>
      </div>
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="card-surface p-8 space-y-6 border-gold-primary/20">
              <input
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                placeholder="العنوان..."
                className="w-full h-14 px-6 rounded-2xl bg-muted/40 border border-border font-black text-foreground"
              />
              <input
                value={draft.question}
                onChange={(e) => setDraft({ ...draft, question: e.target.value })}
                placeholder="السؤال..."
                className="w-full h-14 px-6 rounded-2xl bg-muted/40 border border-border font-bold text-foreground"
              />
              <div className="space-y-3">
                {draft.options.map((opt, i) => (
                  <input
                    key={i}
                    value={opt}
                    onChange={(e) => {
                      const next = [...draft.options];
                      next[i] = e.target.value;
                      setDraft({ ...draft, options: next });
                    }}
                    placeholder={`الخيار ${i + 1}`}
                    className="w-full h-12 px-5 rounded-xl bg-muted/20 border border-border font-bold text-sm text-foreground"
                  />
                ))}
                <button
                  onClick={() => setDraft({ ...draft, options: [...draft.options, ""] })}
                  className="text-xs font-black text-primary"
                >
                  + إضافة خيار
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-border/20">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-primary/40 mr-1 tracking-[0.2em]">
                    مدة التصويت (بالأيام)
                  </label>
                  <input
                    type="number"
                    value={draft.durationDays}
                    onChange={(e) => setDraft({ ...draft, durationDays: e.target.value })}
                    className="w-full h-12 px-5 rounded-xl bg-muted/20 border border-border font-bold text-sm"
                    min="1"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-primary/40 mr-1 tracking-[0.2em]">
                    الفئة المستهدفة بالتصويت
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setDraft({ ...draft, pollType: "general" })}
                      className={cn(
                        "py-2 px-1 rounded-lg font-black text-[10px] transition-all border",
                        draft.pollType === "general"
                          ? "bg-primary text-white border-primary shadow-md"
                          : "bg-card text-muted-foreground border-border",
                      )}
                    >
                      الكل
                    </button>
                    <button
                      type="button"
                      onClick={() => setDraft({ ...draft, pollType: "manager" })}
                      className={cn(
                        "py-2 px-1 rounded-lg font-black text-[10px] transition-all border",
                        draft.pollType === "manager"
                          ? "bg-emerald-600 text-white border-emerald-600 shadow-md"
                          : "bg-card text-muted-foreground border-border",
                      )}
                    >
                      المسؤولين
                    </button>
                    <button
                      type="button"
                      onClick={() => setDraft({ ...draft, pollType: "chairman" })}
                      className={cn(
                        "py-2 px-1 rounded-lg font-black text-[10px] transition-all border",
                        draft.pollType === "chairman"
                          ? "bg-gold-primary text-white border-gold-primary shadow-md"
                          : "bg-card text-muted-foreground border-border",
                      )}
                    >
                      رئيس المجلس
                    </button>
                  </div>
                </div>
              </div>

              <button onClick={handleSave} className="w-full btn-gold py-4 rounded-2xl font-black">
                نشر للجميع
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {list.map((p: any) => {
          const bodyStr = p.body || "";
          const match = bodyStr.match(/---poll:({.*?})---/s);
          let pollData: any = null;
          try {
            pollData = JSON.parse(match![1]);
          } catch (e) {}

          const isFinalized = pollData?.status === "finalized";
          const pType = pollData?.type || "general";

          return (
            <div key={p.id} className="card-surface p-6 flex flex-col justify-between group">
              <div className="space-y-4">
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="text-lg font-black text-primary leading-tight line-clamp-2">
                        {p.title}
                      </h4>
                      <span
                        className={cn(
                          "text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-tighter",
                          pType === "chairman"
                            ? "bg-gold-primary text-emerald-950"
                            : pType === "manager"
                              ? "bg-emerald-600 text-white"
                              : "bg-muted text-muted-foreground",
                        )}
                      >
                        {pType === "chairman"
                          ? "رئيس المجلس"
                          : pType === "manager"
                            ? "المسؤولين"
                            : "عام"}
                      </span>
                    </div>
                    {isFinalized && (
                      <span className="text-[10px] font-black text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                        تم الأرشفة
                      </span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    {!isFinalized && (
                      <button
                        onClick={() => handleFinalize(p.id)}
                        disabled={finalizing === p.id}
                        className="size-9 rounded-lg bg-gold-primary/10 text-gold-primary flex items-center justify-center hover:bg-gold-primary hover:text-white transition-all shadow-sm"
                        title="استخراج المحضر"
                      >
                        {finalizing === p.id ? (
                          <Loader2 className="size-4 animate-spin" />
                        ) : (
                          <ShieldCheck size={18} />
                        )}
                      </button>
                    )}
                    <button
                      onClick={() => {
                        if (confirm("حذف؟"))
                          supabase
                            .from("majlis_posts")
                            .delete()
                            .eq("id", p.id)
                            .then(() => onRefresh());
                      }}
                      className="size-9 rounded-lg bg-rose-500/10 text-rose-500 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-gold-primary">
                  <BarChart3 size={14} />{" "}
                  <span className="text-[10px] font-black uppercase tracking-[0.2em]">
                    {isFinalized ? "تصويت منتهي" : "تصويت نشط"}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
