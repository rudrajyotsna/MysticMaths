"use client";

import { useRef, useState } from "react";

type VoiceRecorderProps = {
  onTranscript: (text: string) => void;
  onStatus: (status: string) => void;
};

export default function VoiceRecorder({
  onTranscript,
  onStatus,
}: VoiceRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [audioPreviewUrl, setAudioPreviewUrl] = useState<string>("");

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<BlobPart[]>([]);
  const streamRef = useRef<MediaStream | null>(null);

  async function startRecording() {
    try {
      setAudioPreviewUrl("");
      audioChunksRef.current = [];

      if (!navigator.mediaDevices?.getUserMedia) {
        onStatus("Your browser does not support microphone recording.");
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      streamRef.current = stream;

      let mimeType = "";

      if (MediaRecorder.isTypeSupported("audio/webm;codecs=opus")) {
        mimeType = "audio/webm;codecs=opus";
      } else if (MediaRecorder.isTypeSupported("audio/webm")) {
        mimeType = "audio/webm";
      } else if (MediaRecorder.isTypeSupported("audio/mp4")) {
        mimeType = "audio/mp4";
      }

      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onerror = (event) => {
        console.error("Recorder error:", event);
        onStatus("Recording failed. Please try again.");
      };

      recorder.onstop = async () => {
        const finalType = recorder.mimeType || mimeType || "audio/webm";

        const audioBlob = new Blob(audioChunksRef.current, {
          type: finalType,
        });

        const previewUrl = URL.createObjectURL(audioBlob);
        setAudioPreviewUrl(previewUrl);

        console.log("Recorded audio details:", {
          size: audioBlob.size,
          type: audioBlob.type,
          chunks: audioChunksRef.current.length,
        });

        stopMicrophoneStream();

        if (audioBlob.size < 5000) {
          onStatus(
            `Recording too small (${audioBlob.size} bytes). Please speak louder and record for 5–7 seconds.`
          );
          return;
        }

        await transcribe(audioBlob);
      };

      recorder.start();

      setIsRecording(true);
      onStatus("Listening... speak clearly for 5–7 seconds.");
    } catch (error: any) {
      console.error("Microphone access error:", error);

      if (error?.name === "NotAllowedError") {
        onStatus("Microphone permission denied. Please allow microphone access.");
      } else if (error?.name === "NotFoundError") {
        onStatus("No microphone found on this device.");
      } else {
        onStatus(error?.message || "Could not start recording.");
      }
    }
  }

  function stopRecording() {
    const recorder = mediaRecorderRef.current;

    if (!recorder) {
      onStatus("Recorder was not started.");
      setIsRecording(false);
      return;
    }

    if (recorder.state === "recording") {
      recorder.stop();
      onStatus("Processing your voice...");
    }

    setIsRecording(false);
  }

  function stopMicrophoneStream() {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }

  async function transcribe(audioBlob: Blob) {
    try {
      onStatus("Transcribing your voice...");

      const formData = new FormData();

      const extension = audioBlob.type.includes("mp4") ? "mp4" : "webm";
      formData.append("audio", audioBlob, `recording.${extension}`);

      const response = await fetch("/api/transcribe", {
        method: "POST",
        body: formData,
      });

      const data = await response.json().catch(() => null);

      console.log("Transcription response:", data);

      if (!response.ok) {
        onStatus(data?.error || "Unable to transcribe audio.");
        return;
      }

      if (!data?.transcript || data.transcript.trim().length === 0) {
        onStatus(
          "OpenAI received the audio, but no clear speech was detected. Please try again closer to the mic."
        );
        return;
      }

      onTranscript(data.transcript);
      onStatus("Voice captured.");
    } catch (error: any) {
      console.error("Frontend transcription error:", error);
      onStatus(error?.message || "Unable to transcribe audio.");
    }
  }

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={isRecording ? stopRecording : startRecording}
        className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
          isRecording
            ? "bg-red-500 text-white hover:bg-red-400"
            : "bg-amber-300 text-slate-950 hover:bg-amber-200"
        }`}
      >
        {isRecording ? "Stop Recording" : "Speak"}
      </button>

      {audioPreviewUrl && (
        <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
          <p className="mb-2 text-xs text-slate-300">
            Recording preview — check if your voice is audible:
          </p>
          <audio controls src={audioPreviewUrl} className="w-full" />
        </div>
      )}
    </div>
  );
}