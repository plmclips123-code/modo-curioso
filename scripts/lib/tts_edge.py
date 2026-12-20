import asyncio
import json
import os
import sys
import time

import edge_tts


async def sintetizar(texto, voz, audio_out, json_out):
    rate = os.environ.get("EDGE_TTS_RATE", "+30%")
    pitch = os.environ.get("EDGE_TTS_PITCH", "+10Hz")
    ultimo_error = None
    for intento in range(3):
        try:
            comm = edge_tts.Communicate(texto, voz, rate=rate, pitch=pitch, boundary="WordBoundary")
            audio = bytearray()
            words = []
            async for chunk in comm.stream():
                if chunk["type"] == "audio":
                    audio.extend(chunk["data"])
                elif chunk["type"] == "WordBoundary":
                    words.append({
                        "palabra": chunk["text"],
                        "offsetMs": chunk["offset"] / 10000.0,
                        "duracionMs": chunk["duration"] / 10000.0,
                    })
            if len(audio) < 1000:
                raise RuntimeError("Audio vacio o demasiado corto")
            with open(audio_out, "wb") as f:
                f.write(audio)
            with open(json_out, "w", encoding="utf-8") as f:
                json.dump(words, f, ensure_ascii=False)
            return
        except Exception as e:
            ultimo_error = e
            time.sleep(2 * (intento + 1))
    raise RuntimeError(f"edge-tts fallo: {ultimo_error}")


if __name__ == "__main__":
    if len(sys.argv) != 5:
        print("Uso: tts_edge.py <texto> <voz> <audio.mp3> <tiempos.json>", file=sys.stderr)
        sys.exit(1)
    asyncio.run(sintetizar(sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]))
