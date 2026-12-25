import { useEffect, useState } from "react";
import { supabase } from "./supabase";

/**
 * عدّاد الحضور المجهول.
 *
 * - كل تبويب بياخد معرّف عشوائي مرة واحدة بس وبيتخزن في sessionStorage،
 *   فإعادة تحميل نفس التبويب بتستخدم نفس المعرّف، والتبويب الجديد بيبقى رقم جديد.
 * - نبضة كل 50 ثانية والتبويب ظاهر بس. مفيش أي كتابة على الاسكرول أو أي تفاعل.
 * - السيرفر بيحسب الأرقام: الحاضر = اللي نبض خلال آخر 90 ثانية، والقمة اليومية
 *   محفوظة كرقم واحد في اليوم. مفيش user id ولا اسم ولا إيميل ولا IP ولا جهاز
 *   ولا تاريخ لكل واحد.
 */

const SID_KEY = "dtu-presence-sid";
const HEARTBEAT_MS = 50_000;
const POLL_MS = 20_000;

let started = false;
let timer: number | null = null;

function sessionId(): string {
  try {
    let id = sessionStorage.getItem(SID_KEY);
    if (!id) {
      id =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random()
              .toString(36)
              .slice(2)}`;
      sessionStorage.setItem(SID_KEY, id);
    }
    return id;
  } catch {
    // متصفح مانع الستوريج: معرّف للتبويب الحالي في الذاكرة بس
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  }
}

function ping(sid: string) {
  if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
  void supabase.rpc("presence_ping", { p_sid: sid }).then(
    () => undefined,
    () => undefined
  );
}

function startHeartbeat() {
  if (started || typeof window === "undefined") return;
  started = true;
  const sid = sessionId();

  const run = () => {
    ping(sid);
    if (timer !== null) window.clearInterval(timer);
    timer = window.setInterval(() => ping(sid), HEARTBEAT_MS);
  };

  run();

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") run();
    else if (timer !== null) {
      window.clearInterval(timer);
      timer = null;
    }
  });
}

/** بيبدأ نبضة الحضور مرة واحدة على مستوى التطبيق كله (بدون أي واجهة). */
export function usePresenceHeartbeat() {
  useEffect(() => {
    startHeartbeat();
  }, []);
}

export interface PresenceStats {
  live: number;
  peak: number;
}

export type PresenceState =
  | { status: "loading" }
  | { status: "ok"; stats: PresenceStats }
  | { status: "error"; message: string };

/**
 * أرقام العدّاد للأدمن بس، بتتحدث كل 20 ثانية.
 * الحالات متفرقة عن بعضها عمدًا: "لسه بيقرأ" و"قرأ وفشل" و"قرأ صفر"
 * تلات حاجات مختلفة، والكارت لازم يقول أي واحدة فيهم.
 */
export function usePresenceState(enabled: boolean) {
  const [state, setState] = useState<PresenceState>({ status: "loading" });

  useEffect(() => {
    if (!enabled) return;
    let alive = true;

    const load = async () => {
      try {
        const { data, error } = await supabase.rpc("presence_stats");
        if (!alive) return;
        if (error) {
          setState({ status: "error", message: error.message || "read failed" });
          return;
        }
        const row = Array.isArray(data) ? data[0] : data;
        if (!row) {
          setState({ status: "error", message: "no rows returned" });
          return;
        }
        setState({
          status: "ok",
          stats: { live: Number(row.live ?? 0), peak: Number(row.peak ?? 0) },
        });
      } catch (err) {
        if (!alive) return;
        setState({
          status: "error",
          message: err instanceof Error ? err.message : String(err),
        });
      }
    };

    void load();
    const id = window.setInterval(load, POLL_MS);
    return () => {
      alive = false;
      window.clearInterval(id);
    };
  }, [enabled]);

  return state;
}
