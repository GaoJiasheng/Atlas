/**
 * The docked tray's keypad on a phone (docs/08 §2): where it would leave the
 * model less than the stage's least height, the check opens with the keypad
 * folded behind its `123` key; tapping an answer box or that key brings it up.
 * `null`: no fold, the keypad is always up.
 */
import { createContext } from 'react';

export interface KeypadFold {
  open: boolean;
  set(open: boolean): void;
}

export const KeypadFoldContext = createContext<KeypadFold | null>(null);
