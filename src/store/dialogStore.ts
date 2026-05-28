import { create } from 'zustand';

export type DialogType = 'success' | 'error' | 'info' | 'warning';

export interface DialogButton {
  text: string;
  onPress?: () => void;
  style?: 'default' | 'cancel' | 'destructive';
}

interface DialogState {
  isVisible: boolean;
  title: string;
  message: string;
  type: DialogType;
  buttons: DialogButton[];
  showDialog: (options: Omit<DialogState, 'isVisible' | 'showDialog' | 'hideDialog' | 'buttons'> & { buttons?: DialogButton[] }) => void;
  hideDialog: () => void;
}

export const useDialogStore = create<DialogState>((set) => ({
  isVisible: false,
  title: '',
  message: '',
  type: 'info',
  buttons: [],
  showDialog: (options) => {
    set({
      isVisible: true,
      title: options.title,
      message: options.message,
      type: options.type || 'info',
      buttons: options.buttons?.length 
        ? options.buttons 
        : [{ text: 'OK', style: 'default' }],
    });
  },
  hideDialog: () => {
    set({ isVisible: false });
  },
}));
