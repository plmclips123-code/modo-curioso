import * as sdk from "microsoft-cognitiveservices-speech-sdk";

export async function sintetizarVoz(texto, salidaPath) {
  const key = process.env.AZURE_SPEECH_KEY;
  const region = process.env.AZURE_SPEECH_REGION;
  if (!key || !region) throw new Error("Faltan AZURE_SPEECH_KEY o AZURE_SPEECH_REGION");

  const config = sdk.SpeechConfig.fromSubscription(key, region);
  config.speechSynthesisVoiceName = process.env.AZURE_SPEECH_VOICE || "es-AR-ElenaNeural";
  config.speechSynthesisOutputFormat = sdk.SpeechSynthesisOutputFormat.Riff24Khz16BitMonoPcm;

  const audioConfig = sdk.AudioConfig.fromAudioFileOutput(salidaPath);
  const synth = new sdk.SpeechSynthesizer(config, audioConfig);

  const boundaries = [];
  synth.wordBoundary = (_s, e) => {
    boundaries.push({ palabra: e.text, offsetMs: e.audioOffset / 10000, duracionMs: e.duration / 10000 });
  };

  await new Promise((resolve, reject) => {
    synth.speakTextAsync(
      texto,
      (r) => {
        if (r.reason === sdk.ResultReason.SynthesizingAudioCompleted) resolve(r);
        else reject(new Error("TTS fallo: " + r.errorDetails));
      },
      (err) => reject(err)
    );
  });
  synth.close();
  return boundaries;
}
