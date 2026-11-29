/** Database-independent business rules for SPIDY Physical Library. */
export type AttendanceStatus = "present" | "absent";
export interface AttendanceEntry { studentId: string; shiftId: string; date: string; status: AttendanceStatus }
export interface SeatAssignment { seatId: string; shiftId: string; startDate: string; endDate: string | null; status: "active" | "pending" | "ended" }
export interface MembershipDates { startDate: string; durationMonths: number; expiryDate: string }

/** Add calendar months while clamping month-end dates (31 Jan + 1 month = last day of Feb). */
export function addMembershipMonths(startDate: string, months: number): string {
  if (!Number.isInteger(months) || months < 1) throw new Error("Membership must be at least one full month.");
  const [year, month, day] = startDate.split("-").map(Number);
  if (!year || !month || !day) throw new Error("Start date must use YYYY-MM-DD.");
  const targetMonthIndex = month - 1 + months;
  const targetYear = year + Math.floor(targetMonthIndex / 12);
  const targetMonth = targetMonthIndex % 12;
  const lastDay = new Date(Date.UTC(targetYear, targetMonth + 1, 0)).getUTCDate();
  return [targetYear, String(targetMonth + 1).padStart(2,"0"), String(Math.min(day,lastDay)).padStart(2,"0")].join("-");
}
export function createMembershipDates(startDate: string, durationMonths: number): MembershipDates {
  return { startDate, durationMonths, expiryDate: addMembershipMonths(startDate, durationMonths) };
}
/** IDs are monotonic sequence values. The sequence must be allocated transactionally by a real backend. */
export function formatStudentCode(sequence: number): string {
  if (!Number.isSafeInteger(sequence) || sequence < 1) throw new Error("Student sequence must be a positive integer.");
  return "LIB" + String(sequence).padStart(3, "0");
}
/** Active assignments conflict only when both seat and shift match and their date ranges overlap. */
export function hasSeatShiftConflict(candidate: SeatAssignment, existing: SeatAssignment[]): boolean {
  if (candidate.status !== "active") return false;
  const start = candidate.startDate;
  const end = candidate.endDate ?? "9999-12-31";
  return existing.some(item => item.status === "active" && item.seatId === candidate.seatId &&
    item.shiftId === candidate.shiftId && start <= (item.endDate ?? "9999-12-31") && item.startDate <= end);
}
export function hasDuplicateAttendance(candidate: AttendanceEntry, existing: AttendanceEntry[]): boolean {
  return existing.some(item => item.studentId === candidate.studentId && item.shiftId === candidate.shiftId && item.date === candidate.date);
}
