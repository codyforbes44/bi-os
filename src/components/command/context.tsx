import { TV_FLAG_KEY } from "@/lib/os/tv";
import { screenProfile } from "@/lib/platform/profile";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import type { Session } from "@supabase/supabase-js";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { readCommand, saveEntry, deleteEntry, getWeather, calendarChanged } from "@/lib/command/services.functions";
import { normalizeSettings } from "@/lib/command/settings";
import { openMeteoUrl, parseOpenMeteo } from "@/lib/command/weather";
import { getServerTime } from "@/lib/time/time.functions";
import { usePhoneSharing } from '@/lib/mobile/use-phone-sharing';
import {
  clockIsOff,
  clockOffset,
  FOCUS_MS,
  focusSecondsLeft,
  initialFocus,
  parseFocus,
  pauseFocus,
  startFocus,
  type FocusState,
} from "@/lib/time/clock";

export type Entry = {
  id: string;
  kind: string;
  title: string;
  payload: Record<string, any>;
  created_at: string;
};
const FOCUS_KEY = "command.focus";
const ROTATION_KEY = "command.rotation";
// Kept on globalThis so a live code update reuses the same context instead of orphaning consumers.
const g = globalThis as { __commandContext?: ReturnType<typeof createContext<any>> };
const CommandContext = (g.__commandContext ??= createContext<any>(null));

/** Device clock corrected by the server offset, ticking on each whole second. */
function useSyncedClock() {
  const [offset, setOffset] = useState(0);
  const [now, setNow] = useState<Date | null>(null);
  const offsetRef = useRef(0);
  const serverTime = useServerFn(getServerTime);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const t = Date.now() + offsetRef.current;
      setNow(new Date(t));
      timer = setTimeout(tick, 1000 - (t % 1000) + 5);
    };
    tick();
    const sync = async () => {
      try {
        const sent = Date.now();
        const { now: server } = await serverTime();
        const received = Date.now();
        offsetRef.current = clockOffset(server, sent, received);
        setOffset(offsetRef.current);
        clearTimeout(timer);
        tick();
      } catch {
        /* keep device time */
      }
    };
    void sync();
    const syncId = setInterval(sync, 10 * 60_000);
    const onVisible = () => {
      if (document.visibilityState === "visible") {
        void sync();
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearTimeout(timer);
      clearInterval(syncId);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [serverTime]);

  return { now, offset, clockWrong: clockIsOff(offset) };
}

export function CommandProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [video, setVideo] = useState<string | null>(null);
  const [playlist, setPlaylist] = useState<{ id: string; name: string } | null>(null);
  const [loginRequested, setLoginRequested] = useState(false);
  const [focusState, setFocusState] = useState<FocusState>(initialFocus);
  const { now, offset, clockWrong } = useSyncedClock();
  const queryClient = useQueryClient();
  const read = useServerFn(readCommand);
  const save = useServerFn(saveEntry);
  const removeFn = useServerFn(deleteEntry);
  const weatherFn = useServerFn(getWeather);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setReady(true);
    });
    const { data } = supabase.auth.onAuthStateChange((event, s) => {
      if (!["SIGNED_IN", "SIGNED_OUT", "USER_UPDATED"].includes(event)) return;
      setSession(s);
      if (event === "SIGNED_OUT") queryClient.removeQueries({ queryKey: ["command"] });
      else queryClient.invalidateQueries({ queryKey: ["command"] });
    });
    return () => data.subscription.unsubscribe();
  }, [queryClient]);

  const query = useQuery({
    queryKey: ["command", session?.user.id],
    queryFn: () => read(),
    enabled: !!session,
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
    retry: 1,
  });
  const entries = (query.data?.entries || []) as Entry[];
  const phoneSharing = usePhoneSharing(query.data?.owner ? session?.user.id ?? null : null);
  const settings = normalizeSettings(entries.find((e) => e.kind === "settings")?.payload);
  const weather = useQuery({
    queryKey: ["weather", settings.location, settings.temperatureUnit],
    queryFn: async () => {
      const fromServer = await weatherFn({
        data: { location: settings.location, temperatureUnit: settings.temperatureUnit },
      }).catch(() => null);
      if (fromServer) return fromServer;
      // Backup: ask the weather service straight from this device.
      const r = await fetch(openMeteoUrl({ ...settings.location, temperatureUnit: settings.temperatureUnit }));
      const value = r.ok ? parseOpenMeteo(await r.json()) : null;
      if (!value) throw new Error("Weather unavailable");
      return value;
    },
    placeholderData: (prev) => prev,
    staleTime: 600_000,
    refetchInterval: 900_000,
    retry: 2,
  });

  const refresh = useCallback(
    () => queryClient.invalidateQueries({ queryKey: ["command"] }),
    [queryClient],
  );
  useLiveCalendar(!!session, settings.calendarId, query.dataUpdatedAt, refresh);
  const persist = useCallback(
    async (kind: string, title: string, payload: Record<string, any> = {}, id?: string) => {
      if (!session) {
        toast.error("Sign in to save your information");
        return null;
      }
      try {
        const entry = await save({ data: { kind: kind as any, title, payload, id } });
        await refresh();
        return entry;
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Could not save");
        return null;
      }
    },
    [session, save, refresh],
  );
  const remove = async (id: string) => {
    try {
      await removeFn({ data: { id } });
      await refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not delete");
    }
  };

  // Focus timer: stored as an end time so it is exact after sleep, background tabs or reloads.
  useEffect(() => {
    setFocusState(parseFocus(localStorage.getItem(FOCUS_KEY)));
  }, []);
  const updateFocus = (next: FocusState) => {
    setFocusState(next);
    try {
      localStorage.setItem(FOCUS_KEY, JSON.stringify(next));
    } catch {
      /* storage unavailable */
    }
  };
  const nowMs = now ? now.getTime() : 0;
  const focus = focusSecondsLeft(focusState, nowMs);
  const completedRef = useRef(false);
  useEffect(() => {
    if (focusState.running && now && focus === 0 && !completedRef.current) {
      completedRef.current = true;
      updateFocus(initialFocus);
      void persist("focus", "Focus session", { minutes: 25, completed: true });
      toast.success("Focus session complete");
    }
    if (focus > 0) completedRef.current = false;
  }, [focus, focusState.running, now, persist]);
  const setRunning = (run: boolean) => {
    const t = Date.now() + offset;
    updateFocus(run ? startFocus(focusState, t) : pauseFocus(focusState, t));
  };
  const setFocus = (seconds: number) =>
    updateFocus({
      running: false,
      endsAt: null,
      remainingMs: Math.max(0, Math.min(seconds * 1000, FOCUS_MS * 8)),
    });

  // Screen rotation: a device-only choice wins over the account setting.
  const [deviceRotation, setDeviceRotationState] = useState<string | null>(null);
  // The account-wide rotation is meant for the sideways-mounted TV only; phones and PCs ignore it.
  const [isTvDevice, setIsTvDevice] = useState(false);
  useEffect(() => {
    setDeviceRotationState(localStorage.getItem(ROTATION_KEY));
    setIsTvDevice(localStorage.getItem(TV_FLAG_KEY) === "1");
  }, []);
  const setDeviceRotation = (r: string | null) => {
    setDeviceRotationState(r);
    try {
      if (r === null) localStorage.removeItem(ROTATION_KEY);
      else localStorage.setItem(ROTATION_KEY, r);
    } catch {
      /* storage unavailable */
    }
  };
  const rotation = deviceRotation ?? (isTvDevice ? settings.rotation : "0");
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-rotation", rotation);
    const apply = () =>
      root.setAttribute(
        "data-profile",
        screenProfile(window.innerWidth, window.innerHeight, rotation, matchMedia("(pointer: coarse)").matches),
      );
    apply();
    window.addEventListener("resize", apply);
    return () => window.removeEventListener("resize", apply);
  }, [rotation]);
  useEffect(() => {
    let presses: number[] = [];
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "r") return;
      const t = Date.now();
      presses = [...presses.filter((p) => t - p < 1500), t];
      if (presses.length >= 3) {
        presses = [];
        setDeviceRotation("0");
        toast.success("Screen rotation reset");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const value = {
    phoneSharing,
    rotation,
    deviceRotation,
    setDeviceRotation,
    session,
    ready,
    now,
    clockWrong,
    clockOffset: offset,
    data: query.data,
    loading: query.isFetching,
    error: query.error,
    entries,
    weather: weather.data,
    refresh,
    persist,
    remove,
    video,
    setVideo: (id: string | null) => {
      setPlaylist(null);
      setVideo(id);
    },
    playlist,
    playPlaylist: (id: string, name: string) => {
      setVideo(null);
      setPlaylist({ id, name });
    },
    loginRequested,
    setLoginRequested,
    timeZone: settings.location.timeZone,
    clockFormat: settings.clockFormat,
    temperatureSymbol: settings.temperatureUnit === "celsius" ? "C" : "F",
    focus,
    setFocus,
    running: focusState.running,
    setRunning,
    settings,
  };
  return <CommandContext.Provider value={value}>{children}</CommandContext.Provider>;
}
export const useCommand = () => useContext(CommandContext);

/** Checks Google Calendar for edits every 15 s while the screen is visible, and right away on focus; refreshes only when something changed. */
function useLiveCalendar(enabled: boolean, calendarId: string, loadedAt: number, refresh: () => unknown) {
  const check = useServerFn(calendarChanged);
  useEffect(() => {
    if (!enabled || !loadedAt) return;
    let busy = false;
    const run = async () => {
      if (busy || document.visibilityState !== "visible") return;
      busy = true;
      try {
        const r = await check({ data: { calendarId, since: new Date(loadedAt - 5_000).toISOString() } });
        if (r.changed) await refresh();
      } catch {
        /* offline or signed out: the regular refresh still runs */
      }
      busy = false;
    };
    const id = window.setInterval(run, 15_000);
    window.addEventListener("focus", run);
    document.addEventListener("visibilitychange", run);
    return () => {
      window.clearInterval(id);
      window.removeEventListener("focus", run);
      document.removeEventListener("visibilitychange", run);
    };
  }, [enabled, calendarId, loadedAt, check, refresh]);
}
