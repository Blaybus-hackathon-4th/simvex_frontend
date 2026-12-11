import { create } from 'zustand';

interface ViewerState {
    sliderValue: number; // 0 ~ 100 (분해 정도)
    selectedPartId: string | null;
    isGhostMode: boolean;
    hiddenPartIds: string[];

    setSliderValue: (value: number) => void;
    setSelectedPartId: (id: string | null) => void;
    toggleGhostMode: (active: boolean) => void;
    togglePartVisibility: (id: string) => void;
    resetViewer: () => void;
}

export const useViewerStore = create<ViewerState>((set) => ({
    sliderValue: 0,
    selectedPartId: null,
    isGhostMode: false,
    hiddenPartIds: [],

    setSliderValue: (value) => set({ sliderValue: value }),
    setSelectedPartId: (id) => set({ selectedPartId: id, isGhostMode: !!id }),
    toggleGhostMode: (active) => set({ isGhostMode: active }),
    togglePartVisibility: (id) =>
        set((state) => ({
            hiddenPartIds: state.hiddenPartIds.includes(id)
                ? state.hiddenPartIds.filter((item) => item !== id)
                : [...state.hiddenPartIds, id],
        })),
    resetViewer: () => set({ sliderValue: 0, selectedPartId: null, isGhostMode: false, hiddenPartIds: [] }),
}));