import { useEffect, useRef } from 'react';

interface RemoteAudioProps {
  stream: MediaStream;
}

/**
 * Dedicated audio-only remote playback element.
 * Decouples the audio pipeline from ParticipantTile's <video> element so that
 * Firefox/Safari autoplay or audio-clock buffering can NEVER stall real-time
 * video decoding on the same MediaStream.
 */
export function RemoteAudio({ stream }: RemoteAudioProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;

    const attachAudio = () => {
      const audioTracks = stream.getAudioTracks().filter((t) => t.readyState !== 'ended');
      if (audioTracks.length === 0) {
        if (el.srcObject) el.srcObject = null;
        return;
      }
      const existing = el.srcObject instanceof MediaStream ? el.srcObject : null;
      const existingIds = existing ? existing.getAudioTracks().map((t) => t.id).join(',') : '';
      const nextIds = audioTracks.map((t) => t.id).join(',');
      if (!existing || existingIds !== nextIds) {
        el.srcObject = new MediaStream(audioTracks);
      }
      el.volume = 1.0;
      el.play().catch(() => {});
    };

    attachAudio();
    stream.addEventListener('addtrack', attachAudio);
    stream.addEventListener('removetrack', attachAudio);
    return () => {
      stream.removeEventListener('addtrack', attachAudio);
      stream.removeEventListener('removetrack', attachAudio);
    };
  }, [stream]);

  return <audio ref={audioRef} autoPlay playsInline />;
}
