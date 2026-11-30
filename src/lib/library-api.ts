import { getBrowserSupabase } from "@/lib/supabase-browser";

export type LibraryResource =
  | "students" | "plans" | "memberships" | "shifts" | "seats"
  | "assignments" | "attendance" | "payments" | "notices" | "tickets" | "staff" | "settings" | "documents" | "notifications" | "preferences" | "audit";

export async function libraryApi<T=Record<string,unknown>>(payload:{
  resource:LibraryResource; action?:"list"|"create"|"update"; id?:string;
  data?:Record<string,unknown>; filters?:Record<string,string>; limit?:number;
}):Promise<T[]> {
  const supabase=getBrowserSupabase();
  const {data:{session}}=await supabase.auth.getSession();
  if(!session) throw new Error("Please sign in again.");
  const {data,error}=await supabase.functions.invoke("library-api",{body:payload});
  if(error) {
    let message=error.message;
    try { const response=(error as {context?:Response}).context; if(response){const body=await response.json();if(body?.error)message=body.error;} } catch {}
    throw new Error(message);
  }
  if(data?.error) throw new Error(String(data.error));
  return (payload.action==="create"||payload.action==="update" ? [data.data] : data.data||[]) as T[];
}
