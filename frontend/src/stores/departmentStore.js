import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  initialDepartments,
  validateDepartment,
} from "../features/departments/data";

const volatileStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};
function browserStorage() {
  try {
    const storage = window.localStorage;
    const probe = "agent-office-storage-check";
    storage.setItem(probe, "1");
    storage.removeItem(probe);
    return storage;
  } catch {
    return volatileStorage;
  }
}

export const useDepartmentStore = create(
  persist(
    (set, get) => ({
      departments: initialDepartments,
      saveDepartment: (values, editingId) => {
        const departments = get().departments;
        const error = validateDepartment(values, departments, editingId);
        if (error) return { error };
        const record = {
          id: editingId || crypto.randomUUID(),
          name: values.name.trim(),
          description: values.description.trim(),
          leadId: values.leadId || "",
          code: values.name
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map((word) => word[0])
            .join("")
            .toUpperCase(),
        };
        set({
          departments: editingId
            ? departments.map((department) =>
                department.id === editingId ? record : department,
              )
            : [...departments, record],
        });
        return { record };
      },
    }),
    {
      name: "agent-office-departments-v1",
      version: 1,
      storage: createJSONStorage(browserStorage),
      partialize: (state) => ({ departments: state.departments }),
    },
  ),
);
