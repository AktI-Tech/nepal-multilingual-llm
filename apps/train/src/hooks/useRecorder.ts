import { Audio } from 'expo-av';
import { useCallback, useEffect, useRef, useState } from 'react';

export function useRecorder() {
  const recordingRef = useRef<Audio.Recording | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [lastUri, setLastUri] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      recordingRef.current?.stopAndUnloadAsync().catch(() => undefined);
    };
  }, []);

  const start = useCallback(async () => {
    setError(null);
    try {
      const perm = await Audio.requestPermissionsAsync();
      if (!perm.granted) {
        setError('Microphone permission is required to record.');
        return;
      }
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });
      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      recordingRef.current = recording;
      setIsRecording(true);
      setLastUri(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not start recording');
    }
  }, []);

  const stop = useCallback(async () => {
    setError(null);
    const recording = recordingRef.current;
    if (!recording) return null;
    try {
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      recordingRef.current = null;
      setIsRecording(false);
      setLastUri(uri);
      await Audio.setAudioModeAsync({ allowsRecordingIOS: false });
      return uri;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not stop recording');
      setIsRecording(false);
      return null;
    }
  }, []);

  const play = useCallback(async (uri: string) => {
    try {
      const { sound } = await Audio.Sound.createAsync({ uri });
      await sound.playAsync();
      sound.setOnPlaybackStatusUpdate((status) => {
        if (!status.isLoaded) return;
        if (status.didJustFinish) {
          sound.unloadAsync().catch(() => undefined);
        }
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Playback failed');
    }
  }, []);

  return { isRecording, lastUri, error, start, stop, play };
}
