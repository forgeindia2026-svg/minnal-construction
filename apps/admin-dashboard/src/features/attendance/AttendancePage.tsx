import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Camera,
  Clock,
  ExternalLink,
  Image as ImageIcon,
  LocateFixed,
  LogIn,
  LogOut,
  MapPin,
  Radio,
  RefreshCw,
  Route,
  Search,
  UserCheck,
  X,
} from 'lucide-react';
import { ChangeEvent, FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AttendanceRecord, cmsApi } from '../../services/api';
import { useAuth } from '../auth/AuthContext';

function formatTime(iso?: string) {
  if (!iso) return '—';
  return new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}

function formatDuration(mins: number) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h}h ${m}m`;
}

function mapsUrl(lat?: number, lng?: number) {
  if (lat == null || lng == null) return null;
  return `https://www.google.com/maps?q=${lat},${lng}`;
}

const placeCache = new Map<string, string>();

async function reverseGeocode(lat: number, lng: number): Promise<string> {
  const key = `${lat.toFixed(4)},${lng.toFixed(4)}`;
  const cached = placeCache.get(key);
  if (cached) return cached;
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=16`
    );
    if (!res.ok) return 'Location detected';
    const data = await res.json();
    const a = data.address || {};
    const area =
      a.suburb ||
      a.neighbourhood ||
      a.residential ||
      a.road ||
      a.village ||
      a.town ||
      a.city_district;
    const city = a.city || a.town || a.state_district || a.state;
    const formatted =
      [area, city, a.state, a.country].filter(Boolean).slice(0, 3).join(', ') ||
      data.display_name?.split(',').slice(0, 3).join(', ') ||
      'Location pinned';
    placeCache.set(key, formatted);
    return formatted;
  } catch {
    return 'Location pinned';
  }
}

function PlaceName({ lat, lng, fallback = 'Detecting area...' }: { lat?: number; lng?: number; fallback?: string }) {
  const key = lat != null && lng != null ? `${lat.toFixed(4)},${lng.toFixed(4)}` : '';
  const [label, setLabel] = useState<string>(() => (key && placeCache.get(key)) || '');

  useEffect(() => {
    if (!key || lat == null || lng == null) return;
    let cancelled = false;
    reverseGeocode(lat, lng).then((name) => {
      if (!cancelled) setLabel(name);
    });
    return () => {
      cancelled = true;
    };
  }, [key, lat, lng]);

  if (lat == null || lng == null) return <span>No GPS</span>;
  return <span>{label || fallback}</span>;
}

function readBrowserGps(): Promise<{ latitude: number; longitude: number; accuracyMeters: number }> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('GPS / Geolocation is not supported in this browser.'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve({
          latitude: Number(pos.coords.latitude.toFixed(7)),
          longitude: Number(pos.coords.longitude.toFixed(7)),
          accuracyMeters: Math.round(pos.coords.accuracy || 0),
        });
      },
      (err) => {
        reject(new Error(err.message || 'Location permission denied. Please allow GPS access.'));
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 5000 }
    );
  });
}

async function stampGpsCameraPhoto(
  file: File,
  gps: { latitude: number; longitude: number; accuracyMeters: number },
  placeName: string
): Promise<{ stampedFile: File; previewUrl: string }> {
  const imgUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = reject;
      i.src = imgUrl;
    });

    const maxW = 1080;
    const scale = img.width > maxW ? maxW / img.width : 1;
    const w = Math.round(img.width * scale);
    const h = Math.round(img.height * scale);

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');

    ctx.drawImage(img, 0, 0, w, h);

    // Draw GPS Map Camera overlay card at bottom
    const pad = Math.max(16, Math.round(w * 0.025));
    const cardH = Math.max(130, Math.round(h * 0.19));
    const cardY = h - cardH - pad;
    const cardW = w - pad * 2;

    ctx.fillStyle = 'rgba(18, 16, 14, 0.80)';
    ctx.beginPath();
    ctx.roundRect(pad, cardY, cardW, cardH, 14);
    ctx.fill();

    // Small badge top-right of card
    const badgeW = Math.min(180, Math.round(cardW * 0.34));
    const badgeH = 26;
    ctx.fillStyle = 'rgba(245, 158, 11, 0.95)';
    ctx.beginPath();
    ctx.roundRect(pad + cardW - badgeW - 12, cardY - 13, badgeW, badgeH, 6);
    ctx.fill();
    ctx.fillStyle = '#181614';
    ctx.font = `bold ${Math.max(11, Math.round(w * 0.015))}px sans-serif`;
    ctx.fillText('GPS Map Camera', pad + cardW - badgeW + 4, cardY + 5);

    const textX = pad + 18;
    const titleSize = Math.max(16, Math.round(w * 0.028));
    const subSize = Math.max(12, Math.round(w * 0.019));

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `bold ${titleSize}px sans-serif`;
    ctx.fillText(placeName, textX, cardY + titleSize + 14, cardW - 36);

    ctx.fillStyle = '#FCD34D';
    ctx.font = `600 ${subSize}px monospace`;
    ctx.fillText(
      `Lat ${gps.latitude}°  Long ${gps.longitude}°  (±${gps.accuracyMeters}m)`,
      textX,
      cardY + titleSize + subSize + 28,
      cardW - 36
    );

    const nowText = new Date().toLocaleString('en-IN', {
      weekday: 'long',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
    ctx.fillStyle = '#E7E5E4';
    ctx.font = `${subSize}px sans-serif`;
    ctx.fillText(nowText, textX, cardY + titleSize + subSize * 2 + 40, cardW - 36);

    ctx.fillStyle = '#A8A29E';
    ctx.font = `${Math.max(10, subSize - 2)}px sans-serif`;
    ctx.fillText('Captured by Minnal Constructions ERP', textX, cardY + cardH - 12, cardW - 36);

    const blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Image encode failed'))), 'image/jpeg', 0.88)
    );
    const stampedFile = new File([blob], `gps-attendance-${Date.now()}.jpg`, { type: 'image/jpeg' });
    const previewUrl = URL.createObjectURL(blob);
    return { stampedFile, previewUrl };
  } finally {
    URL.revokeObjectURL(imgUrl);
  }
}

interface CapturedPhotoState {
  file: File;
  previewUrl: string;
  latitude: number;
  longitude: number;
  accuracyMeters: number;
  placeName: string;
}

export function AttendancePage() {
  const qc = useQueryClient();
  const { user } = useAuth();
  const isAdmin = Boolean(user?.roles.includes('SUPER_ADMIN') || user?.roles.includes('ADMIN'));
  const canViewAll =
    isAdmin ||
    user?.roles.includes('PROJECT_MANAGER') ||
    user?.permissions.includes('attendance.view');

  const todayStr = new Date().toISOString().slice(0, 10);
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [checkInNotes, setCheckInNotes] = useState('');
  const [checkInCapture, setCheckInCapture] = useState<CapturedPhotoState | null>(null);

  const [gpsStatus, setGpsStatus] = useState<string>('');
  const [gpsError, setGpsError] = useState<string>('');
  const [gettingGps, setGettingGps] = useState(false);

  // Check-Out Photo Modal
  const [showCheckOutModal, setShowCheckOutModal] = useState(false);
  const [checkOutNotes, setCheckOutNotes] = useState('');
  const [checkOutCapture, setCheckOutCapture] = useState<CapturedPhotoState | null>(null);

  // Admin manual employee check-in modal
  const [showWorkerModal, setShowWorkerModal] = useState(false);
  const [workerEmployeeId, setWorkerEmployeeId] = useState('');
  const [workerProjectId, setWorkerProjectId] = useState('');
  const [workerNotes, setWorkerNotes] = useState('');

  // Live Camera Modal (works on both Desktop Webcam & Mobile Camera)
  const [cameraTarget, setCameraTarget] = useState<'in' | 'out' | null>(null);
  const [cameraError, setCameraError] = useState<string>('');
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopCameraStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  const closeLiveCamera = useCallback(() => {
    stopCameraStream();
    setCameraTarget(null);
    setCameraError('');
  }, [stopCameraStream]);

  const openLiveCamera = useCallback(async (target: 'in' | 'out') => {
    setCameraError('');
    setCameraTarget(target);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('Live camera not supported in this browser. Please upload a photo below.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
    } catch {
      setCameraError('Camera access blocked or no webcam detected. Allow camera permission or upload a photo below.');
    }
  }, []);

  useEffect(() => {
    if (cameraTarget && streamRef.current && videoRef.current && !videoRef.current.srcObject) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {});
    }
  }, [cameraTarget]);

  useEffect(() => () => stopCameraStream(), [stopCameraStream]);

  // Route / Ping History modal
  const [routeRecord, setRouteRecord] = useState<AttendanceRecord | null>(null);
  // Live Map Modal
  const [mapPreview, setMapPreview] = useState<{ title: string; lat: number; lng: number } | null>(null);
  // Photo Lightbox Modal
  const [photoModal, setPhotoModal] = useState<{ title: string; url: string; place?: string } | null>(null);
  const [attSearch, setAttSearch] = useState('');
  const [attFilter, setAttFilter] = useState<'ALL' | 'PRESENT' | 'ON_DUTY' | 'HALF_DAY' | 'ABSENT'>('ALL');

  const { data: myActive } = useQuery({
    queryKey: ['attendance', 'my-active'],
    queryFn: cmsApi.getMyActiveAttendance,
    refetchInterval: 30000,
  });

  const { data: attendanceList = [], isLoading } = useQuery({
    queryKey: ['attendance', 'list', selectedDate],
    queryFn: () => cmsApi.listAttendance(selectedDate),
    enabled: Boolean(canViewAll),
    refetchInterval: 20000,
  });

  const { data: projectsPage } = useQuery({ queryKey: ['projects'], queryFn: cmsApi.listProjects });
  const projects = projectsPage?.content ?? [];

  const { data: employees = [] } = useQuery({
    queryKey: ['employees'],
    queryFn: cmsApi.listEmployees,
    enabled: Boolean(canViewAll),
  });

  const { data: routePings = [], isLoading: loadingPings } = useQuery({
    queryKey: ['attendance', 'pings', routeRecord?.id],
    queryFn: () => cmsApi.listAttendancePings(routeRecord!.id),
    enabled: Boolean(routeRecord?.id),
  });

  const invalidateAll = useCallback(() => {
    qc.invalidateQueries({ queryKey: ['attendance'] });
  }, [qc]);

  const pingMut = useMutation({
    mutationFn: ({ id, latitude, longitude, accuracyMeters }: { id: string; latitude: number; longitude: number; accuracyMeters?: number }) =>
      cmsApi.sendLocationPing(id, { latitude, longitude, accuracyMeters }),
    onSuccess: () => invalidateAll(),
  });

  // Automatic live GPS tracking while checked in (every 45 seconds until check-out)
  useEffect(() => {
    if (!myActive || myActive.status !== 'CHECKED_IN') return;

    let cancelled = false;
    const pushLiveLocation = async () => {
      try {
        const gps = await readBrowserGps();
        if (cancelled) return;
        await pingMut.mutateAsync({ id: myActive.id, ...gps });
        const place = await reverseGeocode(gps.latitude, gps.longitude);
        setGpsStatus(`Live GPS synced • ${place}`);
        setGpsError('');
      } catch (err) {
        if (!cancelled) {
          setGpsError(err instanceof Error ? err.message : 'Unable to read GPS');
        }
      }
    };

    const timer = window.setInterval(pushLiveLocation, 45000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [myActive?.id, myActive?.status]);

  const processCapturedFile = async (file: File, target: 'in' | 'out') => {
    setGpsError('');
    setGettingGps(true);
    try {
      const gps = await readBrowserGps();
      const placeName = await reverseGeocode(gps.latitude, gps.longitude);
      const { stampedFile, previewUrl } = await stampGpsCameraPhoto(file, gps, placeName);
      const payload: CapturedPhotoState = {
        file: stampedFile,
        previewUrl,
        latitude: gps.latitude,
        longitude: gps.longitude,
        accuracyMeters: gps.accuracyMeters,
        placeName,
      };
      if (target === 'in') {
        setCheckInCapture(payload);
        setGpsStatus(`Photo & GPS ready • ${placeName}`);
      } else {
        setCheckOutCapture(payload);
      }
    } catch (err) {
      setGpsError(err instanceof Error ? err.message : 'Failed to capture photo & GPS');
    } finally {
      setGettingGps(false);
    }
  };

  const handlePhotoSelect = async (e: ChangeEvent<HTMLInputElement>, target: 'in' | 'out') => {
    const file = e.target.files?.[0];
    if (!file) return;
    closeLiveCamera();
    await processCapturedFile(file, target);
  };

  const snapCameraPhoto = async () => {
    const video = videoRef.current;
    const target = cameraTarget;
    if (!video || !target) return;
    const w = video.videoWidth || 1280;
    const h = video.videoHeight || 720;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, w, h);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.9));
    if (!blob) return;
    const file = new File([blob], `selfie-${Date.now()}.jpg`, { type: 'image/jpeg' });
    closeLiveCamera();
    await processCapturedFile(file, target);
  };

  const handleMyCheckIn = async () => {
    if (!checkInCapture) {
      setGpsError('Please capture/upload your selfie photo with GPS first.');
      return;
    }
    setGpsError('');
    setGettingGps(true);
    try {
      await cmsApi.checkInWithPhoto({
        file: checkInCapture.file,
        projectId: selectedProjectId || undefined,
        latitude: checkInCapture.latitude,
        longitude: checkInCapture.longitude,
        accuracyMeters: checkInCapture.accuracyMeters,
        placeName: checkInCapture.placeName,
        notes: checkInNotes || undefined,
      });
      setGpsStatus(`Checked in at ${checkInCapture.placeName}`);
      setCheckInNotes('');
      setCheckInCapture(null);
      invalidateAll();
    } catch (err) {
      setGpsError(err instanceof Error ? err.message : 'Check-in failed');
    } finally {
      setGettingGps(false);
    }
  };

  const handleSubmitCheckOut = async (e: FormEvent) => {
    e.preventDefault();
    if (!myActive || !checkOutCapture) {
      setGpsError('Please capture/upload your check-out photo with GPS.');
      return;
    }
    setGpsError('');
    setGettingGps(true);
    try {
      await cmsApi.checkOutWithPhoto(myActive.id, {
        file: checkOutCapture.file,
        latitude: checkOutCapture.latitude,
        longitude: checkOutCapture.longitude,
        placeName: checkOutCapture.placeName,
        notes: checkOutNotes || undefined,
      });
      setShowCheckOutModal(false);
      setCheckOutCapture(null);
      setCheckOutNotes('');
      setGpsStatus(`Checked out at ${checkOutCapture.placeName}. Live tracking stopped.`);
      invalidateAll();
    } catch (err) {
      setGpsError(err instanceof Error ? err.message : 'Check-out failed');
    } finally {
      setGettingGps(false);
    }
  };

  const handleManualPing = async () => {
    if (!myActive) return;
    setGpsError('');
    setGettingGps(true);
    try {
      const gps = await readBrowserGps();
      await pingMut.mutateAsync({ id: myActive.id, ...gps });
      const place = await reverseGeocode(gps.latitude, gps.longitude);
      setGpsStatus(`Location updated now • ${place}`);
    } catch (err) {
      setGpsError(err instanceof Error ? err.message : 'GPS update failed');
    } finally {
      setGettingGps(false);
    }
  };

  const handleWorkerCheckIn = async (e: FormEvent) => {
    e.preventDefault();
    if (!workerEmployeeId) return;
    setGpsError('');
    setGettingGps(true);
    try {
      let gps: { latitude?: number; longitude?: number; accuracyMeters?: number } = {};
      try {
        gps = await readBrowserGps();
      } catch {
        // Optional for supervisor-marked worker attendance
      }
      await cmsApi.checkInAttendance({
        employeeId: workerEmployeeId,
        projectId: workerProjectId || undefined,
        ...gps,
        notes: workerNotes || undefined,
      });
      setShowWorkerModal(false);
      setWorkerEmployeeId('');
      setWorkerProjectId('');
      setWorkerNotes('');
      invalidateAll();
    } finally {
      setGettingGps(false);
    }
  };

  const openPhotoViewer = async (rec: AttendanceRecord, type: 'in' | 'out') => {
    const url = await cmsApi.fetchAttendancePhotoBlobUrl(rec.id, type);
    setPhotoModal({
      title: `${rec.personName} — ${type === 'in' ? 'Check-In Photo' : 'Check-Out Photo'}`,
      url,
      place: type === 'in' ? rec.checkInPlace : rec.checkOutPlace,
    });
  };

  type RosterStatus = 'ON_DUTY' | 'PRESENT' | 'HALF_DAY' | 'ABSENT';
  interface RosterRow {
    key: string;
    personName: string;
    roleLabel: string;
    projectName?: string;
    rosterStatus: RosterStatus;
    record?: AttendanceRecord;
    employeeId?: string;
  }

  const rosterRows = useMemo<RosterRow[]>(() => {
    const rows: RosterRow[] = attendanceList.map((rec) => {
      const rs: RosterStatus =
        rec.status === 'CHECKED_IN' ? 'ON_DUTY' : rec.workedMinutes < 240 ? 'HALF_DAY' : 'PRESENT';
      return {
        key: rec.id,
        personName: rec.personName,
        roleLabel: rec.roleLabel || 'Staff',
        projectName: rec.projectName,
        rosterStatus: rs,
        record: rec,
        employeeId: rec.employeeId,
      };
    });
    const presentEmpIds = new Set(attendanceList.map((a) => a.employeeId).filter(Boolean));
    for (const emp of employees) {
      if (emp.status === 'ACTIVE' && !presentEmpIds.has(emp.id)) {
        rows.push({
          key: `absent-${emp.id}`,
          personName: emp.fullName,
          roleLabel: emp.designation,
          projectName: emp.assignedProjectName,
          rosterStatus: 'ABSENT',
          employeeId: emp.id,
        });
      }
    }
    return rows;
  }, [attendanceList, employees]);

  const filteredRows = useMemo(() => {
    return rosterRows.filter((r) => {
      if (attFilter === 'PRESENT' && r.rosterStatus !== 'PRESENT' && r.rosterStatus !== 'ON_DUTY') return false;
      if (attFilter !== 'ALL' && attFilter !== 'PRESENT' && r.rosterStatus !== attFilter) return false;
      if (!attSearch.trim()) return true;
      const q = attSearch.toLowerCase();
      return (
        r.personName.toLowerCase().includes(q) ||
        r.roleLabel.toLowerCase().includes(q) ||
        (r.projectName || '').toLowerCase().includes(q)
      );
    });
  }, [rosterRows, attFilter, attSearch]);

  const presentCount = rosterRows.filter((r) => r.rosterStatus === 'PRESENT' || r.rosterStatus === 'ON_DUTY').length;
  const halfDayCount = rosterRows.filter((r) => r.rosterStatus === 'HALF_DAY').length;
  const absentCount = rosterRows.filter((r) => r.rosterStatus === 'ABSENT').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Attendance &amp; Live GPS Tracking</h1>
          <p className="text-sm text-slate-500">
            Selfie + GPS Map Camera Check-In, live location tracking until Check-Out, and site duty monitoring.
          </p>
        </div>
        {canViewAll && (
          <button
            onClick={() => setShowWorkerModal(true)}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#181614] text-amber-300 text-sm font-semibold hover:bg-stone-800"
          >
            <UserCheck className="w-4 h-4" /> Mark Employee Check-In
          </button>
        )}
      </div>

      {/* My Duty & Live GPS Card (Shown for Site Managers, Engineers & Staff — hidden for pure Admin Monitor) */}
      {!isAdmin && (
      <div className="rounded-2xl bg-[#181614] text-white p-5 sm:p-6 shadow-lg border border-stone-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${myActive ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}`}>
              {myActive ? <Radio className="w-5 h-5 animate-pulse" /> : <LocateFixed className="w-5 h-5" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-bold text-base sm:text-lg">My Duty Status</h2>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                    myActive ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-stone-800 text-stone-300'
                  }`}
                >
                  {myActive ? 'ON DUTY • LIVE GPS ON' : 'NOT CHECKED IN'}
                </span>
              </div>
              <p className="text-xs text-stone-400 mt-0.5">
                {myActive
                  ? `Checked in at ${formatTime(myActive.checkInAt)} • ${myActive.projectName || 'General Duty'} • Auto-tracking every 45s until Check-Out`
                  : 'Take a Selfie / Photo with Live GPS to Check In.'}
              </p>
            </div>
          </div>

          {myActive && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleManualPing}
                disabled={gettingGps}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-stone-800 hover:bg-stone-700 text-xs font-semibold text-amber-300 border border-stone-700"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${gettingGps ? 'animate-spin' : ''}`} /> Update GPS Now
              </button>
              <button
                onClick={() => {
                  setCheckOutCapture(null);
                  setShowCheckOutModal(true);
                }}
                disabled={gettingGps}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white"
              >
                <LogOut className="w-3.5 h-3.5" /> Check Out (Photo + GPS)
              </button>
            </div>
          )}
        </div>

        {!myActive ? (
          <div className="space-y-4 pt-3 border-t border-stone-800">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                className="px-3 py-2.5 rounded-xl bg-stone-900 border border-stone-700 text-sm text-white"
              >
                <option value="">-- Select Site (Optional) --</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.projectName}
                  </option>
                ))}
              </select>
              <input
                value={checkInNotes}
                onChange={(e) => setCheckInNotes(e.target.value)}
                placeholder="Duty note (e.g. Morning site inspection)"
                className="px-3 py-2.5 rounded-xl bg-stone-900 border border-stone-700 text-sm text-white placeholder:text-stone-500"
              />
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                type="button"
                onClick={() => openLiveCamera('in')}
                disabled={gettingGps}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-bold cursor-pointer disabled:opacity-50"
              >
                <Camera className="w-4 h-4" />
                {gettingGps ? 'Detecting GPS...' : checkInCapture ? 'Retake Check-In Photo' : '1. Capture / Upload Check-In Photo *'}
              </button>

              <button
                onClick={handleMyCheckIn}
                disabled={gettingGps || !checkInCapture}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-sm font-semibold text-white disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <LogIn className="w-4 h-4" /> 2. Confirm Check-In
              </button>
            </div>

            {checkInCapture && (
              <div className="rounded-xl overflow-hidden border border-stone-700 max-w-sm bg-black">
                <img src={checkInCapture.previewUrl} alt="Check-in GPS preview" className="w-full h-auto object-cover" />
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-stone-800 text-xs">
            <div className="bg-stone-900/80 rounded-xl p-3 border border-stone-800">
              <div className="text-stone-400">Worked Time</div>
              <div className="text-base font-bold text-white mt-0.5">{formatDuration(myActive.workedMinutes)}</div>
            </div>
            <div className="bg-stone-900/80 rounded-xl p-3 border border-stone-800">
              <div className="text-stone-400">GPS Pings Recorded</div>
              <div className="text-base font-bold text-amber-300 mt-0.5">{myActive.pingCount}</div>
            </div>
            <div className="bg-stone-900/80 rounded-xl p-3 border border-stone-800 col-span-2 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-stone-400">Last Detected Location</div>
                <div className="text-xs font-medium text-emerald-300 mt-0.5 truncate">
                  {myActive.lastLat != null && myActive.lastLng != null ? (
                    <PlaceName lat={myActive.lastLat} lng={myActive.lastLng} />
                  ) : (
                    'Waiting for GPS'
                  )}
                </div>
              </div>
              {myActive.lastLat != null && myActive.lastLng != null && (
                <button
                  type="button"
                  onClick={() =>
                    setMapPreview({
                      title: `${myActive.personName} — Live Location`,
                      lat: myActive.lastLat!,
                      lng: myActive.lastLng!,
                    })
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-stone-800 text-amber-300 text-xs font-semibold hover:bg-stone-700 shrink-0"
                >
                  <MapPin className="w-3.5 h-3.5" /> View Map
                </button>
              )}
            </div>
          </div>
        )}

        {gpsStatus && <div className="text-xs text-emerald-300 bg-emerald-950/50 border border-emerald-800/60 px-3 py-2 rounded-lg">{gpsStatus}</div>}
        {gpsError && <div className="text-xs text-rose-300 bg-rose-950/50 border border-rose-800/60 px-3 py-2 rounded-lg">{gpsError}</div>}
      </div>
      )}

      {/* Admin Live Monitor */}
      {canViewAll && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <h2 className="text-lg font-bold text-slate-900">Team Attendance &amp; Live Location Monitor</h2>
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-slate-500">Date:</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="px-3 py-2 bg-white border border-stone-200 rounded-xl text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-white rounded-2xl border border-stone-200 border-t-4 border-t-emerald-500 p-4">
              <div className="text-[11px] font-bold uppercase text-slate-500">Present / On Duty</div>
              <div className="text-2xl font-bold text-emerald-700 mt-1">{presentCount}</div>
            </div>
            <div className="bg-white rounded-2xl border border-stone-200 border-t-4 border-t-amber-500 p-4">
              <div className="text-[11px] font-bold uppercase text-slate-500">Half-Day (&lt;4h)</div>
              <div className="text-2xl font-bold text-amber-700 mt-1">{halfDayCount}</div>
            </div>
            <div className="bg-white rounded-2xl border border-stone-200 border-t-4 border-t-rose-500 p-4">
              <div className="text-[11px] font-bold uppercase text-slate-500">Absent</div>
              <div className="text-2xl font-bold text-rose-700 mt-1">{absentCount}</div>
            </div>
            <div className="bg-white rounded-2xl border border-stone-200 border-t-4 border-t-blue-500 p-4">
              <div className="text-[11px] font-bold uppercase text-slate-500">Total Staff</div>
              <div className="text-2xl font-bold text-slate-900 mt-1">{rosterRows.length}</div>
            </div>
          </div>

          {/* Search & Status Filter */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={attSearch}
                onChange={(e) => setAttSearch(e.target.value)}
                placeholder="Search employee, role, or site..."
                className="w-full pl-9 pr-3 py-2 bg-white border border-stone-200 rounded-xl text-sm"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'ALL', label: 'All' },
                  { id: 'PRESENT', label: 'Present' },
                  { id: 'ON_DUTY', label: 'On Duty' },
                  { id: 'HALF_DAY', label: 'Half-Day' },
                  { id: 'ABSENT', label: 'Absent' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  onClick={() => setAttFilter(f.id)}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold border ${
                    attFilter === f.id ? 'bg-[#181614] text-amber-300 border-[#181614]' : 'bg-white text-slate-600 border-stone-200'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden space-y-3">
            {isLoading ? (
              <div className="bg-white p-6 rounded-2xl border border-stone-200 text-center text-sm text-slate-500">Loading attendance...</div>
            ) : !filteredRows.length ? (
              <div className="bg-white p-6 rounded-2xl border border-stone-200 text-center text-sm text-slate-500">
                No attendance records match this filter for {selectedDate}.
              </div>
            ) : (
              filteredRows.map((row, idx) => {
                const rec = row.record;
                return (
                <div
                  key={row.key}
                  className={`rounded-2xl p-5 shadow-md space-y-3 text-white ${
                    row.rosterStatus === 'ABSENT'
                      ? 'bg-gradient-to-br from-rose-900 to-rose-950'
                      : 'bg-gradient-to-br from-[#1B3A2F] to-[#11261F]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-mono text-amber-300 font-bold">S.No #{idx + 1}</span>
                      <h3 className="font-bold text-base">{row.personName}</h3>
                      <p className="text-xs text-white/75">{row.roleLabel} • {row.projectName || 'General'}</p>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        row.rosterStatus === 'ON_DUTY'
                          ? 'bg-emerald-400 text-slate-950'
                          : row.rosterStatus === 'HALF_DAY'
                          ? 'bg-amber-400 text-slate-950'
                          : row.rosterStatus === 'ABSENT'
                          ? 'bg-rose-200 text-rose-950'
                          : 'bg-white text-slate-900'
                      }`}
                    >
                      {row.rosterStatus.replace('_', ' ')}
                    </span>
                  </div>
                  {rec ? (
                    <>
                      <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-white/15">
                        <div>In: <strong>{formatTime(rec.checkInAt)}</strong></div>
                        <div>Out: <strong>{formatTime(rec.checkOutAt)}</strong></div>
                        <div>Duration: <strong>{formatDuration(rec.workedMinutes)}</strong></div>
                        <div>GPS Pings: <strong>{rec.pingCount}</strong></div>
                        {rec.lastLat != null && rec.lastLng != null && (
                          <div className="col-span-2 text-amber-200 flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 shrink-0" />
                            <PlaceName lat={rec.lastLat} lng={rec.lastLng} />
                          </div>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-2 pt-2 border-t border-white/15">
                        {rec.hasCheckInPhoto && (
                          <button
                            type="button"
                            onClick={() => openPhotoViewer(rec, 'in')}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-400 text-slate-950 text-xs font-bold"
                          >
                            <ImageIcon className="w-3.5 h-3.5" /> In Photo
                          </button>
                        )}
                        {rec.hasCheckOutPhoto && (
                          <button
                            type="button"
                            onClick={() => openPhotoViewer(rec, 'out')}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-400 text-slate-950 text-xs font-bold"
                          >
                            <ImageIcon className="w-3.5 h-3.5" /> Out Photo
                          </button>
                        )}
                        {rec.lastLat != null && rec.lastLng != null && (
                          <button
                            type="button"
                            onClick={() => setMapPreview({ title: `${rec.personName} — Live Location`, lat: rec.lastLat!, lng: rec.lastLng! })}
                            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-slate-900 text-xs font-semibold"
                          >
                            <MapPin className="w-3.5 h-3.5" /> Map
                          </button>
                        )}
                        <button
                          onClick={() => setRouteRecord(rec)}
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/15 text-white text-xs font-semibold"
                        >
                          <Route className="w-3.5 h-3.5" /> Route ({rec.pingCount})
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="text-xs text-rose-200 pt-2 border-t border-white/15">
                      Not checked in yet on {selectedDate}.
                    </div>
                  )}
                </div>
                );
              })
            )}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block bg-white rounded-2xl border border-stone-200 overflow-x-auto shadow-sm">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#FAF7F0] border-b border-stone-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">S.No</th>
                  <th className="px-4 py-3">Employee / Staff</th>
                  <th className="px-4 py-3">Site</th>
                  <th className="px-4 py-3">Check-In &amp; Out</th>
                  <th className="px-4 py-3">Photos</th>
                  <th className="px-4 py-3">Live / Last Location</th>
                  <th className="px-4 py-3">Attendance</th>
                  <th className="px-4 py-3 text-right">Tracking</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {isLoading ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-slate-500">Loading attendance...</td>
                  </tr>
                ) : !filteredRows.length ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-slate-500">
                      No attendance records match this filter for {selectedDate}.
                    </td>
                  </tr>
                ) : (
                  filteredRows.map((row, idx) => {
                    const rec = row.record;
                    const lastMap = rec ? mapsUrl(rec.lastLat, rec.lastLng) : null;
                    return (
                      <tr key={row.key} className="hover:bg-stone-50/70">
                        <td className="px-4 py-3 font-mono text-xs font-bold text-slate-500">{idx + 1}</td>
                        <td className="px-4 py-3">
                          <div className="font-semibold text-slate-900">{row.personName}</div>
                          <div className="text-xs text-slate-500">{row.roleLabel}</div>
                        </td>
                        <td className="px-4 py-3 text-slate-700">{row.projectName || '—'}</td>
                        <td className="px-4 py-3 text-xs">
                          {rec ? (
                            <>
                              <div className="text-emerald-700 font-medium">In: {formatTime(rec.checkInAt)}</div>
                              <div className="text-slate-500">Out: {formatTime(rec.checkOutAt)} • <Clock className="w-3 h-3 inline" /> {formatDuration(rec.workedMinutes)}</div>
                            </>
                          ) : (
                            <span className="text-rose-500">Not checked in</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          {rec ? (
                            <div className="flex flex-wrap gap-1.5">
                              {rec.hasCheckInPhoto ? (
                                <button
                                  type="button"
                                  onClick={() => openPhotoViewer(rec, 'in')}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-amber-50 text-[#B86628] border border-amber-200 text-xs font-semibold hover:bg-amber-100"
                                >
                                  <ImageIcon className="w-3.5 h-3.5" /> In
                                </button>
                              ) : (
                                <span className="text-xs text-slate-400">—</span>
                              )}
                              {rec.hasCheckOutPhoto && (
                                <button
                                  type="button"
                                  onClick={() => openPhotoViewer(rec, 'out')}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold hover:bg-emerald-100"
                                >
                                  <ImageIcon className="w-3.5 h-3.5" /> Out
                                </button>
                              )}
                            </div>
                          ) : (
                            <span className="text-xs text-slate-400">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          {rec && lastMap && rec.lastLat != null && rec.lastLng != null ? (
                            <div className="space-y-0.5">
                              <button
                                type="button"
                                onClick={() =>
                                  setMapPreview({
                                    title: `${rec.personName} — ${rec.status === 'CHECKED_IN' ? 'Live Location' : 'Last Location'}`,
                                    lat: rec.lastLat!,
                                    lng: rec.lastLng!,
                                  })
                                }
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B86628] hover:underline text-left"
                              >
                                <MapPin className="w-3.5 h-3.5 shrink-0" />
                                <PlaceName lat={rec.lastLat} lng={rec.lastLng} />
                              </button>
                              <div className="flex items-center gap-2 text-[11px] text-slate-400">
                                {rec.lastPingAt && <span>Updated {formatTime(rec.lastPingAt)}</span>}
                                <a
                                  href={lastMap}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-0.5 text-slate-500 hover:text-slate-800"
                                >
                                  Google Maps <ExternalLink className="w-2.5 h-2.5" />
                                </a>
                              </div>
                            </div>
                          ) : (
                            <span className="text-xs text-slate-400">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                              row.rosterStatus === 'ON_DUTY'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : row.rosterStatus === 'HALF_DAY'
                                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                : row.rosterStatus === 'ABSENT'
                                ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                : 'bg-blue-50 text-blue-700 border border-blue-200'
                            }`}
                          >
                            {row.rosterStatus.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right space-x-2">
                          {rec && (
                            <>
                              <button
                                onClick={() => setRouteRecord(rec)}
                                className="inline-flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg border border-stone-200 hover:bg-stone-100 font-medium"
                              >
                                <Route className="w-3.5 h-3.5 text-[#B86628]" /> Route ({rec.pingCount})
                              </button>
                              {rec.status === 'CHECKED_IN' && (
                                <button
                                  onClick={() => cmsApi.checkOutAttendance(rec.id, {}).then(invalidateAll)}
                                  className="text-xs px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 font-medium"
                                >
                                  Force Out
                                </button>
                              )}
                            </>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Mandatory Check-Out Photo + GPS Modal */}
      {showCheckOutModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form onSubmit={handleSubmitCheckOut} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h2 className="font-bold text-lg text-slate-900">Check Out with Photo &amp; GPS</h2>
              <button type="button" onClick={() => setShowCheckOutModal(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <p className="text-xs text-slate-500">
              Capture or upload your check-out photo. Live GPS &amp; timestamp will be stamped automatically before completing Check-Out.
            </p>
            <button
              type="button"
              onClick={() => openLiveCamera('out')}
              disabled={gettingGps}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-bold cursor-pointer disabled:opacity-50"
            >
              <Camera className="w-4 h-4" />
              {gettingGps ? 'Detecting GPS...' : checkOutCapture ? 'Retake Check-Out Photo' : 'Capture / Upload Check-Out Photo *'}
            </button>
            {checkOutCapture && (
              <div className="rounded-xl overflow-hidden border border-stone-200 bg-black">
                <img src={checkOutCapture.previewUrl} alt="Check-out GPS preview" className="w-full max-h-64 object-contain" />
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Work Completed Note (Optional)</label>
              <input
                value={checkOutNotes}
                onChange={(e) => setCheckOutNotes(e.target.value)}
                placeholder="e.g. Foundation inspection done"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowCheckOutModal(false)} className="px-4 py-2 rounded-lg border border-slate-200 text-sm">
                Cancel
              </button>
              <button
                type="submit"
                disabled={gettingGps || !checkOutCapture}
                className="px-4 py-2 rounded-lg bg-rose-600 text-white text-sm font-semibold disabled:opacity-40"
              >
                {gettingGps ? 'Submitting...' : 'Confirm Check-Out'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Admin Check-In Employee Modal */}
      {showWorkerModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form onSubmit={handleWorkerCheckIn} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h2 className="font-bold text-lg text-slate-900">Mark Employee Check-In</h2>
              <button type="button" onClick={() => setShowWorkerModal(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Select Employee *</label>
              <select
                required
                value={workerEmployeeId}
                onChange={(e) => setWorkerEmployeeId(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              >
                <option value="">-- Choose Employee --</option>
                {employees.filter((e) => e.status === 'ACTIVE').map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.fullName} ({e.designation})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Site (Optional)</label>
              <select
                value={workerProjectId}
                onChange={(e) => setWorkerProjectId(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              >
                <option value="">-- Use Employee Assigned Site --</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.projectName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Notes</label>
              <input
                value={workerNotes}
                onChange={(e) => setWorkerNotes(e.target.value)}
                placeholder="Morning shift / Site arrival"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowWorkerModal(false)} className="px-4 py-2 rounded-lg border border-slate-200 text-sm">
                Cancel
              </button>
              <button
                type="submit"
                disabled={gettingGps}
                className="px-4 py-2 rounded-lg bg-[#181614] text-amber-300 text-sm font-semibold"
              >
                {gettingGps ? 'Checking In...' : 'Check In Now'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Route / Ping History Modal */}
      {routeRecord && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 max-h-[85vh] overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div>
                <h2 className="font-bold text-lg text-slate-900">GPS Route History</h2>
                <p className="text-xs text-slate-500">
                  {routeRecord.personName} • {routeRecord.attendanceDate} • {formatTime(routeRecord.checkInAt)} – {routeRecord.checkOutAt ? formatTime(routeRecord.checkOutAt) : 'Active'}
                </p>
              </div>
              <button type="button" onClick={() => setRouteRecord(null)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>

            {loadingPings ? (
              <div className="py-6 text-center text-sm text-slate-500">Loading GPS route...</div>
            ) : !routePings.length ? (
              <div className="py-6 text-center text-sm text-slate-500">No GPS coordinates recorded for this shift.</div>
            ) : (
              <div className="space-y-2.5">
                {routePings.map((p, idx) => (
                  <div key={p.id} className="flex items-center justify-between gap-2 p-3 rounded-xl bg-[#FAF7F0] border border-stone-200 text-xs">
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-900">
                        #{idx + 1} • {formatTime(p.recordedAt)}
                        {p.accuracyMeters != null && <span className="text-slate-500 font-normal"> (±{Math.round(p.accuracyMeters)}m)</span>}
                      </div>
                      <div className="text-slate-700 font-medium mt-0.5 truncate">
                        <PlaceName lat={p.latitude} lng={p.longitude} />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setMapPreview({ title: `${routeRecord.personName} — Ping #${idx + 1} (${formatTime(p.recordedAt)})`, lat: p.latitude, lng: p.longitude })}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#181614] text-amber-300 font-semibold shrink-0"
                    >
                      <MapPin className="w-3.5 h-3.5" /> Map
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Embedded Live Map Modal */}
      {mapPreview && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl">
            <div className="px-5 py-4 bg-[#181614] text-white flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h3 className="font-bold text-sm sm:text-base truncate">{mapPreview.title}</h3>
                <p className="text-xs text-amber-300 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <PlaceName lat={mapPreview.lat} lng={mapPreview.lng} />
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={`https://www.google.com/maps?q=${mapPreview.lat},${mapPreview.lng}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 text-xs font-bold hover:bg-amber-400"
                >
                  Open Google Maps <ExternalLink className="w-3 h-3" />
                </a>
                <button type="button" onClick={() => setMapPreview(null)} className="p-1 text-stone-300 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="w-full h-[380px] bg-stone-100">
              <iframe
                title={mapPreview.title}
                width="100%"
                height="100%"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                src={`https://maps.google.com/maps?q=${mapPreview.lat},${mapPreview.lng}&z=16&output=embed`}
                className="border-0 w-full h-full"
              />
            </div>
          </div>
        </div>
      )}

      {/* Attendance Photo Viewer Modal */}
      {photoModal && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full overflow-hidden shadow-2xl">
            <div className="px-5 py-3.5 bg-[#181614] text-white flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h3 className="font-bold text-sm sm:text-base truncate">{photoModal.title}</h3>
                {photoModal.place && <p className="text-xs text-amber-300 truncate">{photoModal.place}</p>}
              </div>
              <button
                type="button"
                onClick={() => {
                  URL.revokeObjectURL(photoModal.url);
                  setPhotoModal(null);
                }}
                className="p-1 text-stone-300 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-black flex items-center justify-center max-h-[75vh]">
              <img src={photoModal.url} alt={photoModal.title} className="max-h-[75vh] w-auto object-contain" />
            </div>
          </div>
        </div>
      )}
      {/* Live Camera Modal */}
      {cameraTarget && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="bg-stone-950 text-white rounded-2xl max-w-md w-full overflow-hidden border border-stone-800 shadow-2xl">
            <div className="px-4 py-3 border-b border-stone-800 flex items-center justify-between">
              <h3 className="text-sm font-bold flex items-center gap-2">
                <Camera className="w-4 h-4 text-amber-400" />
                {cameraTarget === 'in' ? 'Check-In Selfie Camera' : 'Check-Out Selfie Camera'}
              </h3>
              <button type="button" onClick={closeLiveCamera} className="p-1 text-stone-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 space-y-4">
              {cameraError ? (
                <div className="p-4 rounded-xl bg-rose-950/60 border border-rose-800 text-xs text-rose-200 text-center">
                  {cameraError}
                </div>
              ) : (
                <div className="relative rounded-xl overflow-hidden bg-black border border-stone-800 aspect-video flex items-center justify-center">
                  <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                </div>
              )}

              <div className="flex flex-col gap-2.5">
                {!cameraError && (
                  <button
                    type="button"
                    onClick={snapCameraPhoto}
                    className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-bold inline-flex items-center justify-center gap-2"
                  >
                    <Camera className="w-4 h-4" /> Capture Photo
                  </button>
                )}
                <label className="w-full py-2.5 rounded-xl border border-stone-700 bg-stone-900 hover:bg-stone-800 text-stone-200 text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer">
                  <ImageIcon className="w-4 h-4 text-amber-400" />
                  Or Choose Photo from Device
                  <input
                    type="file"
                    accept="image/*"
                    capture="user"
                    onChange={(e) => handlePhotoSelect(e, cameraTarget)}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
