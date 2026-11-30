/** Central permission contract. The UI may use this for previews; production must enforce the same rules on the server. */
export type Role = "owner" | "staff";
export type Action = "view" | "add" | "edit" | "delete" | "export" | "manage" | "resolve";
export const MODULES = [
  "dashboard","students","memberships","seats","shifts","attendance","payments",
  "staff","reports","calendar","notifications","notices","errorReports",
  "securityCentre","systemHealth","backupRestore","databaseSettings","generalSettings",
] as const;
export type Module = typeof MODULES[number];
export type PermissionSet = Partial<Record<Module, Partial<Record<Action, boolean>>>>;
export const OWNER_ONLY_MODULES: Module[] = ["staff","securityCentre","backupRestore","databaseSettings"];
export const DEFAULT_STAFF_PERMISSIONS: PermissionSet = {
  dashboard:{view:true}, students:{view:true,add:true,edit:true}, memberships:{view:true,add:true,edit:true},
  seats:{view:true}, shifts:{view:true}, attendance:{view:true,add:true,edit:true},
  payments:{view:true,add:true}, reports:{view:true}, calendar:{view:true},
  notifications:{view:true}, notices:{view:true}, errorReports:{view:true,add:true},
  systemHealth:{view:false}, staff:{view:false}, securityCentre:{view:false},
  backupRestore:{view:false}, databaseSettings:{view:false}, generalSettings:{view:false},
};
/** Pure policy helper for UI previews and server-side authorization adapters. */
export function can(role: Role, permissions: PermissionSet, module: Module, action: Action): boolean {
  if (role === "owner") return true;
  if (OWNER_ONLY_MODULES.includes(module)) return false;
  return permissions[module]?.[action] === true;
}
export function visibleModules(role: Role, permissions: PermissionSet): Module[] {
  return MODULES.filter(module => can(role, permissions, module, "view"));
}
