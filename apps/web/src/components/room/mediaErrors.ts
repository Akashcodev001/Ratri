export type MediaDeviceKind = 'camera' | 'microphone';

export type MediaDeviceStatus =
  | 'idle'
  | 'requesting'
  | 'active'
  | 'denied'
  | 'busy'
  | 'not-found'
  | 'error';

export interface FriendlyMediaError {
  status: MediaDeviceStatus;
  message: string;
  canRetry: boolean;
}

/**
 * Translates browser getUserMedia / WebRTC DOMException names into clear,
 * accurate, user-facing states without leaking raw technical stack traces.
 */
export function classifyMediaError(err: unknown, kind: MediaDeviceKind): FriendlyMediaError {
  const name = (err as { name?: string } | null)?.name || '';
  const isCam = kind === 'camera';

  if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError') {
    return {
      status: 'denied',
      message: isCam
        ? 'Camera permission is blocked. Allow access in your browser settings.'
        : 'Microphone access was denied. You can continue without voice.',
      canRetry: true,
    };
  }

  if (name === 'NotReadableError' || name === 'TrackStartError') {
    return {
      status: 'busy',
      message: isCam
        ? 'Your camera is being used by another application.'
        : 'Your microphone is being used by another application.',
      canRetry: true,
    };
  }

  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
    return {
      status: 'not-found',
      message: isCam
        ? 'No camera was found. Check your device or select another camera.'
        : 'No microphone was found. Check your audio input device.',
      canRetry: true,
    };
  }

  if (name === 'OverconstrainedError') {
    return {
      status: 'error',
      message: isCam
        ? 'The selected camera does not support the requested video settings.'
        : 'The selected microphone does not support the requested audio settings.',
      canRetry: true,
    };
  }

  if (name === 'AbortError') {
    return {
      status: 'error',
      message: isCam
        ? 'Camera start was interrupted. Please try again.'
        : 'Microphone start was interrupted. Please try again.',
      canRetry: true,
    };
  }

  return {
    status: 'error',
    message: isCam ? 'Video is currently unavailable.' : 'Voice is currently unavailable.',
    canRetry: true,
  };
}
