export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export type DisplayOrder = 'top' | 'bottom';

export interface Settings {
  displayDuration: number;
  persist: boolean;
  displayOrder: DisplayOrder;
  bgEnabled: boolean;
  bgColor: RgbColor;
  chatBgColor: RgbColor;
  chatBgOpacity: number;
  chatTextColor: RgbColor;
  showSender: boolean;
  showAvatar: boolean;
}

export interface OverlayMessage {
  id: string | null;
  sender: string;
  avatarUrl: string | null;
  text: string;
  timestamp: number;
}
