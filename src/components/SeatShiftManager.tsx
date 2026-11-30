"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Activity, Armchair, CalendarDays, Check, Clock3, LoaderCircle, Pencil, Plus, RefreshCw, Search, Users, X } from "lucide-react";
import { getBrowserSupabase } from "@/lib/supabase-browser";

type Role = "Owner" | "Staff";
type Seat = { id: string; seat_number: string; is_active: boolean; notes: string | null };
type Shift = { id: string; name: string; start_time: string; end_time: string; is_active: boolean; sort_order: number };
type Student = { id: string; student_id: string; full_name: string; account_status?: string };
type Assignment = { id: string; student_id: string; seat_id: string; shift_id: string; start_date: string; end_date: string | null; status: string };
type Props = { role: Role; sectionName: string; onNotice: (message: string) => void };

const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

async function api(resource: string, action: "list" | "create" | "update", data?: Record<string, unknown>, id?: string) {
  const supabase = getBrowserSupabase();
  const { data: result, error } = await supabase.functions.invoke("library-api", {
    body: { resource, action, data, id, limit: 250 },
  });
  if (error) {
    let message = error.message || "Database request failed.";
    try {
      const response = (error as { context?: Response }).context;
      if (response) {
        const body = await response.json();
        if (body?.error) message = body.error;
      }
    } catch { /* Keep the original function error. */ }
    throw new Error(message);
  }
  if (result?.error) throw new Error(String(result.error));
  return result?.data ?? [];
}

const timeLabel = (value: string) => {
  if (!value) return "—";
  const [h, m] = value.split(":");
  const hour = Number(h);
  const suffix = hour >= 12 ? "PM" : "AM";
  return `${String(hour % 12 || 12).padStart(2, "0")}:${m} ${suffix}`;
};
const mins = (value: string) => { const [h, m] = value.split(":").map(Number); return h * 60 + m; };

export default function SeatShiftManager({ role, sectionName, onNotice }: Props) {
  const [seats, setSeats] = useState<Seat[]>([]);
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [date, setDate] = useState(today());
  const [selectedShift, setSelectedShift] = useState("");
  const [dialog, setDialog] = useState<"seat" | "shift" | "assignment" | null>(null);
  const [editingSeat, setEditingSeat] = useState<Seat | null>(null);
  const [editingShift, setEditingShift] = useState<Shift | null>(null);
  const [editingAssignment, setEditingAssignment] = useState<Assignment | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [seatRows, shiftRows, assignmentRows] = await Promise.all([
        api("seats", "list"), api("shifts", "list"), api("assignments", "list"),
      ]);
      setSeats(seatRows as Seat[]);
      setShifts(shiftRows as Shift[]);
      setAssignments(assignmentRows as Assignment[]);
      setSelectedShift(current => current && (shiftRows as Shift[]).some(s => s.id === current) ? current : ((shiftRows as Shift[]).find(s => s.is_active)?.id || ""));
      try {
        const studentRows = await api("students", "list");
        setStudents(studentRows as Student[]);
      } catch {
        setStudents([]);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Seat aur shift data load nahi ho paya.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const activeSeats = seats.filter(s => s.is_active);
  const activeShifts = shifts.filter(s => s.is_active).sort((a, b) => a.sort_order - b.sort_order);
  const studentMap = useMemo(() => new Map(students.map(s => [s.id, s])), [students]);
  const seatMap = useMemo(() => new Map(seats.map(s => [s.id, s])), [seats]);
  const shiftMap = useMemo(() => new Map(shifts.map(s => [s.id, s])), [shifts]);
  const todayAssignments = assignments.filter(a => a.status === "active" && a.start_date <= today() && (!a.end_date || a.end_date >= today()));
  const currentAssignments = assignments.filter(a => a.status === "active" && a.start_date <= date && (!a.end_date || a.end_date >= date) && (!selectedShift || a.shift_id === selectedShift));
  const occupiedSeatIds = new Set(currentAssignments.map(a => a.seat_id));
  const filteredSeats = seats.filter(s => s.seat_number.toLowerCase().includes(query.toLowerCase()));

  const openSeat = (seat?: Seat) => {
    setEditingSeat(seat || null);
    setForm({ seat_number: seat?.seat_number || "", notes: seat?.notes || "", is_active: seat?.is_active === false ? "false" : "true" });
    setDialog("seat");
  };
  const openAssignment = (assignment?: Assignment) => {
    setEditingAssignment(assignment || null);
    setForm({ student_id: assignment?.student_id || "", seat_id: assignment?.seat_id || "", shift_id: assignment?.shift_id || (activeShifts[0]?.id || ""), start_date: assignment?.start_date || today(), end_date: assignment?.end_date || "", status: assignment?.status || "active" });
    setDialog("assignment");
  };
  const openShift = (shift?: Shift) => {
    setEditingShift(shift || null);
    setForm({ name: shift?.name || "", start_time: shift?.start_time?.slice(0, 5) || "", end_time: shift?.end_time?.slice(0, 5) || "", is_active: shift?.is_active === false ? "false" : "true" });
    setDialog("shift");
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      if (dialog === "seat") {
        const seatNumber = form.seat_number.trim();
        if (!seatNumber || seatNumber.length > 30) throw new Error("Seat number 1–30 characters ka hona chahiye.");
        const payload = { seat_number: seatNumber, notes: form.notes.trim() || null, is_active: form.is_active === "true" };
        await api("seats", editingSeat ? "update" : "create", payload, editingSeat?.id);
        onNotice(editingSeat ? "Seat details update ho gayi." : "New seat database mein add ho gayi.");
      } else if (dialog === "assignment") {
        const payload = { student_id: form.student_id, seat_id: form.seat_id, shift_id: form.shift_id, start_date: form.start_date, end_date: form.end_date || null, status: form.status };
        await api("assignments", editingAssignment ? "update" : "create", payload, editingAssignment?.id);
        onNotice(editingAssignment ? "Seat assignment update ho gayi." : "Seat assignment database mein save ho gayi.");
      } else if (dialog === "shift") {
        const name = form.name.trim();
        if (name.length < 2 || name.length > 60) throw new Error("Shift name 2–60 characters ka hona chahiye.");
        if (!form.start_time || !form.end_time || mins(form.start_time) >= mins(form.end_time)) throw new Error("End time, start time ke baad hona chahiye.");
        const start = mins(form.start_time), end = mins(form.end_time);
        const overlap = shifts.some(s => s.is_active && s.id !== editingShift?.id && start < mins(s.end_time) && end > mins(s.start_time));
        if (form.is_active === "true" && overlap) throw new Error("Is timing mein doosri active shift overlap kar rahi hai.");
        const payload = { name, start_time: form.start_time + ":00", end_time: form.end_time + ":00", is_active: form.is_active === "true", sort_order: editingShift?.sort_order ?? (Math.max(0, ...shifts.map(s => s.sort_order)) + 1) };
        await api("shifts", editingShift ? "update" : "create", payload, editingShift?.id);
        onNotice(editingShift ? "Shift timing update ho gayi." : "New shift database mein add ho gayi.");
      }
      setDialog(null);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save nahi ho paya.");
    } finally {
      setSaving(false);
    }
  };

  const pageTitle = sectionName;
  const assignmentCount = (shiftId: string) => todayAssignments.filter(a => a.shift_id === shiftId).length;
  const filteredAssignments = assignments.filter(a => {
    const student = studentMap.get(a.student_id);
    const seat = seatMap.get(a.seat_id)?.seat_number || "";
    const shift = shiftMap.get(a.shift_id)?.name || "";
    return [student?.student_id, student?.full_name, seat, shift, a.status].join(" ").toLowerCase().includes(query.toLowerCase());
  });

  return <section className="ss-manager">
    <div className="ss-heading">
      <div><small>LIVE DATABASE · {role.toUpperCase()}</small><h2>{pageTitle}</h2><p>Changes are saved directly to the SPIDY Library database.</p></div>
      <button className="ss-refresh" onClick={() => void load()} disabled={loading}><RefreshCw size={15}/> Refresh</button>
    </div>
    {error && <div className="ss-error" role="alert">{error}</div>}
    {loading ? <div className="ss-loading"><LoaderCircle className="ss-spin" size={24}/> Database se records load ho rahe hain…</div> : <>
      {sectionName === "Shift Management" && <>
        <div className="ss-stats"><article><Clock3/><small>Total shifts</small><b>{shifts.length}</b></article><article><Activity/><small>Active shifts</small><b>{activeShifts.length}</b></article><article><Users/><small>Students assigned today</small><b>{todayAssignments.length}</b></article></div>
        <div className="ss-toolbar"><div><b>Shift Timings</b><small>{shifts.length} database records</small></div><button className="ss-primary" onClick={() => openShift()}><Plus size={16}/> Add Shift</button></div>
        <div className="ss-list">{[...shifts].sort((a,b)=>a.sort_order-b.sort_order).map(s=><article className="ss-row" key={s.id}><span className="ss-icon"><Clock3/></span><div className="ss-row-main"><b>{s.name}</b><small>{timeLabel(s.start_time)} – {timeLabel(s.end_time)} · {assignmentCount(s.id)} assigned today</small></div><span className={s.is_active?"ss-pill active":"ss-pill"}>{s.is_active?"Active":"Inactive"}</span><button className="ss-icon-button" onClick={() => openShift(s)} aria-label={"Edit "+s.name}><Pencil size={16}/></button></article>)}{!shifts.length&&<div className="ss-empty">Abhi database mein koi shift nahi hai. Add Shift se pehli shift banayein.</div>}</div>
      </>}
      {sectionName === "Seat Overview" && <>
        <div className="ss-stats"><article><Armchair/><small>Total seats</small><b>{seats.length}</b></article><article><Check/><small>Active seats</small><b>{activeSeats.length}</b></article><article><Users/><small>Occupied today</small><b>{todayAssignments.length}</b></article></div>
        <div className="ss-toolbar"><div><b>Seat Inventory</b><small>{activeSeats.length} active · {seats.length-activeSeats.length} inactive</small></div><button className="ss-primary" onClick={() => openSeat()}><Plus size={16}/> Add Seat</button></div>
        <label className="ss-search"><Search size={15}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search seat number…"/></label>
        <div className="ss-seat-grid">{filteredSeats.map(s=><article className={"ss-seat "+(!s.is_active?"inactive":"")} key={s.id}><div><Armchair size={19}/><span className={s.is_active?"ss-dot active":"ss-dot"}/></div><b>{s.seat_number}</b><small>{s.is_active?"Active":"Inactive"}</small><button onClick={()=>openSeat(s)}><Pencil size={13}/> Edit</button></article>)}{!filteredSeats.length&&<div className="ss-empty">No seat records found.</div>}</div>
      </>}
      {sectionName === "Seat Assignment" && <>
        <div className="ss-stats"><article><Users/><small>Total assignments</small><b>{assignments.length}</b></article><article><Check/><small>Active today</small><b>{todayAssignments.length}</b></article><article><Clock3/><small>Pending</small><b>{assignments.filter(a=>a.status==="pending").length}</b></article></div>
        <div className="ss-toolbar"><div><b>Saved Seat Assignments</b><small>Records loaded from database</small></div><button className="ss-primary" onClick={() => openAssignment()}><Plus size={16}/> Assign Seat</button></div>
        <label className="ss-search"><Search size={15}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search student, seat or shift…"/></label>
        <div className="ss-table-wrap"><table><thead><tr><th>Student</th><th>Seat</th><th>Shift</th><th>Start date</th><th>Status</th><th>Action</th></tr></thead><tbody>{filteredAssignments.map(a=>{const student=studentMap.get(a.student_id);return <tr key={a.id}><td>{student?student.student_id+" · "+student.full_name:"Student record"}</td><td>{seatMap.get(a.seat_id)?.seat_number||"—"}</td><td>{shiftMap.get(a.shift_id)?.name||"—"}</td><td>{a.start_date}</td><td><span className={a.status==="active"?"ss-pill active":"ss-pill"}>{a.status}</span></td><td><button className="ss-icon-button" onClick={()=>openAssignment(a)} aria-label="Edit assignment"><Pencil size={15}/></button></td></tr>})}</tbody></table>{!filteredAssignments.length&&<div className="ss-empty">Database mein abhi koi seat assignment nahi hai. Admission ke waqt seat aur shift assign karne par record yahan dikhega.</div>}</div>
      </>}
      {sectionName === "Date-wise Seat Map" && <>
        <div className="ss-map-controls"><label><CalendarDays size={16}/> Date<input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label><label><Clock3 size={16}/> Shift<select value={selectedShift} onChange={e=>setSelectedShift(e.target.value)}><option value="">All shifts</option>{activeShifts.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label></div>
        <div className="ss-stats"><article><Armchair/><small>Total active seats</small><b>{activeSeats.length}</b></article><article><Users/><small>Occupied seats</small><b>{new Set(currentAssignments.map(a=>a.seat_id)).size}</b></article><article><Check/><small>Available seats</small><b>{Math.max(0,activeSeats.length-new Set(currentAssignments.map(a=>a.seat_id)).size)}</b></article></div>
        <div className="ss-seat-grid map">{activeSeats.map(s=>{const seatAssignments=currentAssignments.filter(a=>a.seat_id===s.id);return <article className={"ss-seat "+(seatAssignments.length?"occupied":"")} key={s.id}><div><Armchair size={19}/><span className={seatAssignments.length?"ss-dot occupied":"ss-dot active"}/></div><b>{s.seat_number}</b>{seatAssignments.length?seatAssignments.map(a=>{const student=studentMap.get(a.student_id);return <small key={a.id}>{shiftMap.get(a.shift_id)?.name||"Shift"}: {student?student.student_id+" · "+student.full_name:"Occupied"}</small>}):<small>Available</small>}</article>})}</div>
      </>}
    </>}
    {dialog&&<div className="ss-modal-backdrop" onClick={()=>setDialog(null)}><form className="ss-modal" onSubmit={save} onClick={e=>e.stopPropagation()}><button type="button" className="ss-close" onClick={()=>setDialog(null)}><X size={18}/></button><small>DATABASE RECORD</small><h3>{dialog==="assignment"?(editingAssignment?"Edit Seat Assignment":"Assign Seat"):dialog==="seat"?(editingSeat?"Edit Seat":"Add Seat"):(editingShift?"Edit Shift":"Add Shift")}</h3>
      {dialog==="assignment"?<><label>Student *<select required value={form.student_id||""} onChange={e=>setForm(v=>({...v,student_id:e.target.value}))}><option value="">Select active student</option>{students.filter(s=>s.account_status==="active").map(s=><option key={s.id} value={s.id}>{s.student_id} · {s.full_name}</option>)}</select></label><label>Seat *<select required value={form.seat_id||""} onChange={e=>setForm(v=>({...v,seat_id:e.target.value}))}><option value="">Select active seat</option>{activeSeats.map(s=><option key={s.id} value={s.id}>{s.seat_number}</option>)}</select></label><label>Shift *<select required value={form.shift_id||""} onChange={e=>setForm(v=>({...v,shift_id:e.target.value}))}><option value="">Select active shift</option>{activeShifts.map(s=><option key={s.id} value={s.id}>{s.name} · {timeLabel(s.start_time)}–{timeLabel(s.end_time)}</option>)}</select></label><div className="ss-time-grid"><label>Start Date *<input required type="date" value={form.start_date||""} onChange={e=>setForm(v=>({...v,start_date:e.target.value}))}/></label><label>End Date<input type="date" min={form.start_date||undefined} value={form.end_date||""} onChange={e=>setForm(v=>({...v,end_date:e.target.value}))}/></label></div><label>Status<select value={form.status||"active"} onChange={e=>setForm(v=>({...v,status:e.target.value}))}><option value="active">Active</option><option value="pending">Pending</option><option value="ended">Ended</option><option value="cancelled">Cancelled</option></select></label></>:dialog==="seat"?<><label>Seat Number *<input required maxLength={30} value={form.seat_number||""} onChange={e=>setForm(v=>({...v,seat_number:e.target.value}))} placeholder="e.g. S-101"/></label><label>Notes (Optional)<input value={form.notes||""} onChange={e=>setForm(v=>({...v,notes:e.target.value}))}/></label><label>Status<select value={form.is_active} onChange={e=>setForm(v=>({...v,is_active:e.target.value}))}><option value="true">Active</option><option value="false">Inactive</option></select></label></>:<><label>Shift Name *<input required maxLength={60} value={form.name||""} onChange={e=>setForm(v=>({...v,name:e.target.value}))} placeholder="e.g. Morning"/></label><div className="ss-time-grid"><label>Start Time *<input required type="time" value={form.start_time||""} onChange={e=>setForm(v=>({...v,start_time:e.target.value}))}/></label><label>End Time *<input required type="time" value={form.end_time||""} onChange={e=>setForm(v=>({...v,end_time:e.target.value}))}/></label></div><label>Status<select value={form.is_active} onChange={e=>setForm(v=>({...v,is_active:e.target.value}))}><option value="true">Active</option><option value="false">Inactive</option></select></label></>}
      <button className="ss-primary ss-save" type="submit" disabled={saving}>{saving?<LoaderCircle className="ss-spin" size={16}/>:<Check size={16}/>} {saving?"Saving…":"Save to Database"}</button>
    </form></div>}
  </section>;
}
