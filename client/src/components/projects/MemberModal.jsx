import { useEffect, useState } from "react";

import { Button } from "../ui/Button";
import { InputField } from "../ui/InputField";
import { Modal } from "../ui/Modal";
import { cn } from "../../utils/cn";

const getMemberId = (member) => (typeof member === "string" ? member : member._id);

export function MemberModal({ open, members = [], availableUsers = [], submitting, onClose, onSubmit }) {
  const [currentMembers, setCurrentMembers] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (open) {
      setCurrentMembers(members.map(getMemberId).filter(Boolean));
      setSearch("");
    }
  }, [members, open]);

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit({ members: currentMembers });
  };

  const filteredUsers = availableUsers.filter((user) => {
    const query = search.trim().toLowerCase();

    if (!query) {
      return true;
    }

    return (
      user.name?.toLowerCase().includes(query) ||
      user.email?.toLowerCase().includes(query)
    );
  });

  return (
    <Modal
      open={open}
      title="Add project members"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="members-form" disabled={submitting}>
            {submitting ? "Updating..." : "Add members"}
          </Button>
        </>
      }
    >
      <form id="members-form" className="space-y-4" onSubmit={handleSubmit}>
        <InputField
          label="Search members"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search users by name or email"
        />
        <div className="max-h-72 space-y-2 overflow-y-auto rounded-2xl border border-slate-200 bg-slate-50 p-3">
          {filteredUsers.map((user) => {
            const checked = currentMembers.includes(user._id);

            return (
              <label
                key={user._id}
                className={cn(
                  "flex cursor-pointer items-center justify-between rounded-2xl border px-4 py-3 text-sm transition",
                  checked
                    ? "border-tide bg-tide/5"
                    : "border-slate-200 bg-white hover:border-slate-300"
                )}
              >
                <div>
                  <div className="font-semibold text-ink">{user.name}</div>
                  <div className="text-slate-500">{user.email}</div>
                </div>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() =>
                    setCurrentMembers((values) =>
                      checked
                        ? values.filter((value) => value !== user._id)
                        : [...values, user._id]
                    )
                  }
                  className="h-4 w-4 accent-teal-700"
                />
              </label>
            );
          })}
          {!filteredUsers.length ? <div className="text-sm text-slate-500">No users found.</div> : null}
        </div>
        <p className="text-sm text-slate-500">
          Pick any existing user to add or remove project access.
        </p>
      </form>
    </Modal>
  );
}
