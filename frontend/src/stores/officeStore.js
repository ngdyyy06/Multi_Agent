import { create } from "zustand";
import { OfficeSimulation } from "../features/office/OfficeSimulation";

export const officeSimulation = new OfficeSimulation();
export const officeView = {
  scene: null,
  camera: null,
  renderer: null,
  frames: 0,
};
export const useOfficeStore = create((set) => ({
  snapshot: officeSimulation.getSnapshot(),
  selectedId: null,
  hoveredId: null,
  quality: "medium",
  cameraCommand: null,
  renderError: null,
  selectAgent: (id) => set({ selectedId: id }),
  hoverAgent: (id) => set({ hoveredId: id }),
  setQuality: (quality) => set({ quality }),
  camera: (action) => {
    if (["in", "out"].includes(action))
      set({ cameraCommand: { action, token: performance.now() } });
  },
  setRenderError: (renderError) => set({ renderError }),
}));
officeSimulation.subscribe((snapshot) => useOfficeStore.setState({ snapshot }));
