import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Outlet, Link, createRootRouteWithContext, useRouter, HeadContent, Scripts } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import appCss from "../styles.css?url";
import mobileTabletHeroCss from "../mobile-tablet-hero.css?url";
import mobileTabletFloatingHeaderCss from "../mobile-tablet-floating-header.css?url";
import mobileTabletHubRedesignCss from "../mobile-tablet-hub-redesign.css?url";
import mobileTabletHeritageFixCss from "../mobile-tablet-heritage-fix.css?url";
import mobileTabletIdentityTonesCss from "../mobile-tablet-identity-tones.css?url";
import mobileTabletHeroReferenceFixCss from "../mobile-tablet-hero-reference-fix.css?url";
import desktopDashboardCss from "../desktop-dashboard.css?url";
import tabletDashboardPolishCss from "../tablet-dashboard-polish.css?url";
import desktopSidebarCss from "../desktop-sidebar.css?url";
import dashboardPortalCss from "../dashboard-portal.css?url";
import dashboardCardsIconsCss from "../dashboard-cards-icons.css?url";
import ipadShellCss from "../ipad-shell.css?url";
import dashboardNewsEditorialCss from "../dashboard-news-editorial.css?url";
import mobileFamilyServicesDockFixCss from "../mobile-family-services-dock-fix.css?url";
import themePersonalizationCss from "../theme-personalization.css?url";
import balancedDarkCss from "../balanced-dark.css?url";
import liquidGlassCss from "../liquid-glass.css?url";
import siteGlassCss from "../site-glass.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { supabase } from "@/integrations/supabase/client";
import { Toaster } from "sonner";
import { applyThemePreference, parseThemePreference, serializeThemePreference } from "@/lib/theme-preferences";
import { APP_FONT_STYLESHEET_URL, restoreAppTypography } from "@/lib/typography";
import { APPEARANCE_BOOTSTRAP } from "@/lib/appearance";
import { DesktopSidebarQuickAccess } from "@/components/desktop-sidebar-quick-access";
import { DeviceOrientationGuard } from "@/components/device-orientation-guard";
import { RouteScrollManager } from "@/components/route-scroll-manager";
import { AppOpenAlerts } from "@/components/app-open-alerts";
import { NotificationFocus } from "@/components/notification-focus";
import { OfflineStatus } from "@/components/offline-status";

function NotFoundComponent(){return <div className="flex min-h-screen items-center justify-center bg-background px-4"><div className="max-w-md text-center"><h1 className="text-7xl font-bold text-gold-primary">404</h1><h2 className="mt-4 text-xl font-semibold text-foreground">الصفحة غير موجودة</h2><p className="mt-2 text-sm text-muted-foreground">الصفحة التي تبحث عنها غير موجودة أو تم نقلها.</p><div className="mt-6"><Link to="/" className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:opacity-90">الرئيسية</Link></div></div></div>}
function ErrorComponent({error,reset}:{error:unknown;reset:()=>void}){const normalizedError=error instanceof Error?error:new Error(String(error));console.error(normalizedError);const router=useRouter();useEffect(()=>{reportLovableError(normalizedError,{boundary:"tanstack_root_error_component"})},[normalizedError]);return <div className="flex min-h-screen items-center justify-center bg-background px-4"><div className="max-w-md text-center"><h1 className="text-xl font-semibold tracking-tight text-foreground">حدث خطأ غير متوقع</h1><p className="mt-2 text-sm text-muted-foreground">يمكنك المحاولة مرة أخرى أو العودة للصفحة الرئيسية.</p><div className="mt-6 flex flex-wrap justify-center gap-2"><button onClick={()=>{router.invalidate();reset()}} className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">إعادة المحاولة</button><a href="/" className="inline-flex items-center justify-center rounded-md border border-border bg-background px-4 py-2 text-sm font-medium text-foreground hover:bg-accent">الرئيسية</a></div></div></div>}
// Keep standalone iOS content below the status bar instead of underneath its translucent layer.
export const Route=createRootRouteWithContext<{queryClient:QueryClient}>()({head:()=>({meta:[{charSet:"utf-8"},{name:"viewport",content:"width=device-width, initial-scale=1, viewport-fit=cover"},{title:"السيف — Alsaif"},{name:"description",content:"السيف — منصة العائلة الخاصة للتواصل والتنظيم وحفظ الإرث. Private family & community headquarters."},{name:"theme-color",content:"#0F5A3A"},{property:"og:title",content:"السيف — Alsaif"},{property:"og:description",content:"نصل العائلة، نحفظ الإرث، نبني المجتمع."},{property:"og:type",content:"website"},{name:"apple-mobile-web-app-capable",content:"yes"},{name:"apple-mobile-web-app-status-bar-style",content:"default"},{name:"apple-mobile-web-app-title",content:"السيف"}],links:[{rel:"stylesheet",href:appCss},{rel:"stylesheet",href:mobileTabletHeroCss},{rel:"stylesheet",href:mobileTabletFloatingHeaderCss},{rel:"stylesheet",href:mobileTabletHubRedesignCss},{rel:"stylesheet",href:mobileTabletHeritageFixCss},{rel:"stylesheet",href:mobileTabletIdentityTonesCss},{rel:"stylesheet",href:mobileTabletHeroReferenceFixCss},{rel:"stylesheet",href:desktopDashboardCss},{rel:"stylesheet",href:tabletDashboardPolishCss},{rel:"stylesheet",href:desktopSidebarCss},{rel:"stylesheet",href:dashboardPortalCss},{rel:"stylesheet",href:dashboardCardsIconsCss},{rel:"stylesheet",href:ipadShellCss},{rel:"stylesheet",href:dashboardNewsEditorialCss},{rel:"stylesheet",href:mobileFamilyServicesDockFixCss},{rel:"stylesheet",href:themePersonalizationCss},{rel:"stylesheet",href:balancedDarkCss},{rel:"stylesheet",href:liquidGlassCss},{rel:"stylesheet",href:siteGlassCss},{rel:"manifest",href:"/manifest.json"},{rel:"apple-touch-icon",href:"/logo-home.png"},{rel:"preconnect",href:"https://fonts.googleapis.com"},{rel:"preconnect",href:"https://fonts.gstatic.com",crossOrigin:""},{rel:"stylesheet",href:APP_FONT_STYLESHEET_URL}]}),shellComponent:RootShell,component:RootComponent,notFoundComponent:NotFoundComponent,errorComponent:ErrorComponent});
function RootComponent(){return <Outlet/>}
function RootShell({children}:Readonly<{children:ReactNode}>){
  const queryClient=new QueryClient({defaultOptions:{queries:{networkMode:"offlineFirst",refetchOnReconnect:true,retry:1}}});
  useEffect(()=>{
    restoreAppTypography();
    const applyStoredPreference=(value:string|null)=>{
      const preference=parseThemePreference(value);
      applyThemePreference(preference);
      if(value?.startsWith("appearance:")){
        const color=serializeThemePreference(preference);
        localStorage.setItem("app-theme-color-id",color);
        if(localStorage.getItem("theme-color")===value)localStorage.setItem("theme-color",color);
      }
    };
    // Apply the saved identity color immediately (same key the settings page writes)
    const localPreference=localStorage.getItem("app-theme-color-id")||localStorage.getItem("theme-color");
    applyStoredPreference(localPreference);
    // Then sync from the profile so the choice follows the user across devices
    const syncTheme=async()=>{
      try{
        const{data:{user}}=await supabase.auth.getUser();
        if(!user)return;
        const{data}=await supabase.from("profiles").select("theme_color").eq("id",user.id).maybeSingle();
        if(data?.theme_color&&data.theme_color!==localPreference){
          localStorage.setItem("app-theme-color-id",data.theme_color);
          applyStoredPreference(data.theme_color);
        }
      }catch(e){console.warn("Theme sync failed",e)}
    };
    syncTheme();
  },[]);
  return <html lang="ar" dir="rtl" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{__html:APPEARANCE_BOOTSTRAP}}/><HeadContent/></head><body><QueryClientProvider client={queryClient}>{children}<RouteScrollManager/><DeviceOrientationGuard/><AppOpenAlerts/><NotificationFocus/><DesktopSidebarQuickAccess/><Toaster richColors position="top-center"/><OfflineStatus/></QueryClientProvider><Scripts/></body></html>
}
