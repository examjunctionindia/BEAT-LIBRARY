import StudentRouteGuard from "@/components/StudentRouteGuard";
import StudentPortal from "@/components/StudentPortal";
export default function StudentPage() {
  return (
    <StudentRouteGuard>
      <StudentPortal />
    </StudentRouteGuard>
  );
}
