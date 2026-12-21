import { useState, useRef, useEffect } from "react";
import { useHealthData } from "@/hooks/useHealthData";
import { FamilyMember } from "@/lib/types";
import { Check, ChevronDown, Pencil, Plus, Trash2, UserRound, X } from "lucide-react";

function MemberAvatar({
  member,
  size = "sm",
}: {
  member: FamilyMember;
  size?: "sm" | "md";
}) {
  const dim = size === "md" ? "w-9 h-9 text-sm" : "w-7 h-7 text-xs";
  return (
    <div
      className={`${dim} rounded-full flex items-center justify-center font-semibold text-white shrink-0`}
      style={{ backgroundColor: member.color }}
    >
      {member.name.charAt(0).toUpperCase()}
    </div>
  );
}

export function FamilyMemberSwitcher() {
  const { members, activeMember, activeMemberId, switchMember, addMember, renameMember, deleteMember } =
    useHealthData();

  const [open, setOpen] = useState(false);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const addInputRef = useRef<HTMLInputElement>(null);
  const editInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) {
      setAdding(false);
      setNewName("");
      setEditingId(null);
      setEditingName("");
    }
  }, [open]);

  useEffect(() => {
    if (adding) addInputRef.current?.focus();
  }, [adding]);

  useEffect(() => {
    if (editingId) editInputRef.current?.focus();
  }, [editingId]);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleSwitch = (id: string) => {
    switchMember(id);
    setOpen(false);
  };

  const handleAdd = () => {
    if (!newName.trim()) return;
    const member = addMember(newName);
    switchMember(member.id);
    setAdding(false);
    setNewName("");
    setOpen(false);
  };

  const handleRename = (id: string) => {
    if (!editingName.trim()) return;
    renameMember(id, editingName);
    setEditingId(null);
    setEditingName("");
  };

  const startEdit = (member: FamilyMember, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(member.id);
    setEditingName(member.name);
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    deleteMember(id);
  };

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-full border border-border/50 bg-white/70 px-2.5 py-1.5 shadow-sm hover:bg-white transition-colors dark:bg-black/20 dark:hover:bg-black/30"
        aria-label="Switch family member"
      >
        <MemberAvatar member={activeMember} size="sm" />
        <span className="hidden sm:block text-sm font-medium text-foreground max-w-[90px] truncate">
          {activeMember.name}
        </span>
        <ChevronDown className={`h-3.5 w-3.5 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-60 rounded-xl border border-border/40 bg-white shadow-xl dark:bg-zinc-900 z-50 overflow-hidden">
          <div className="px-3 pt-3 pb-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Family Members</p>
          </div>

          <div className="max-h-64 overflow-y-auto">
            {members.map((member) => (
              <div key={member.id} className="group px-2">
                {editingId === member.id ? (
                  <div className="flex items-center gap-2 rounded-lg px-2 py-2">
                    <MemberAvatar member={member} size="sm" />
                    <input
                      ref={editInputRef}
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleRename(member.id);
                        if (e.key === "Escape") setEditingId(null);
                      }}
                      className="flex-1 min-w-0 text-sm border border-primary/30 rounded px-2 py-0.5 outline-none focus:ring-1 focus:ring-primary bg-white dark:bg-zinc-800"
                    />
                    <button
                      onClick={() => handleRename(member.id)}
                      className="text-primary hover:text-primary/80"
                    >
                      <Check className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <div
                    onClick={() => handleSwitch(member.id)}
                    className={`flex items-center gap-2.5 rounded-lg px-2 py-2 cursor-pointer transition-colors ${
                      member.id === activeMemberId
                        ? "bg-primary/10"
                        : "hover:bg-muted/60"
                    }`}
                  >
                    <MemberAvatar member={member} size="sm" />
                    <span className="flex-1 text-sm font-medium text-foreground truncate">
                      {member.name}
                    </span>
                    {member.id === activeMemberId && (
                      <Check className="h-3.5 w-3.5 text-primary shrink-0" />
                    )}
                    <div className="hidden group-hover:flex items-center gap-1 shrink-0">
                      <button
                        onClick={(e) => startEdit(member, e)}
                        className="rounded p-0.5 text-muted-foreground hover:text-foreground hover:bg-muted"
                        title="Rename"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      {members.length > 1 && (
                        <button
                          onClick={(e) => handleDelete(member.id, e)}
                          className="rounded p-0.5 text-muted-foreground hover:text-red-500 hover:bg-red-50"
                          title="Delete"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="border-t border-border/30 px-2 py-2">
            {adding ? (
              <div className="flex items-center gap-2 px-2 py-1.5">
                <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center">
                  <UserRound className="h-3.5 w-3.5 text-muted-foreground" />
                </div>
                <input
                  ref={addInputRef}
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleAdd();
                    if (e.key === "Escape") setAdding(false);
                  }}
                  placeholder="Member name"
                  className="flex-1 min-w-0 text-sm border border-primary/30 rounded px-2 py-0.5 outline-none focus:ring-1 focus:ring-primary bg-white dark:bg-zinc-800"
                />
                <button onClick={handleAdd} className="text-primary hover:text-primary/80">
                  <Check className="h-4 w-4" />
                </button>
                <button onClick={() => setAdding(false)} className="text-muted-foreground hover:text-foreground">
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setAdding(true)}
                className="flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors"
              >
                <div className="w-7 h-7 rounded-full border-2 border-dashed border-border flex items-center justify-center">
                  <Plus className="h-3.5 w-3.5" />
                </div>
                Add family member
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
