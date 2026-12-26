#!/bin/bash
# prepara uma sessao nova: node, python e voz-guia
cd "$(dirname "$0")" && npm i --no-fund --no-audit three@0.170.0 playwright >/dev/null 2>&1
[ -x /usr/bin/google-chrome ] || npx playwright install chromium
pip install --break-system-packages -q kokoro-onnx soundfile scipy numpy
K=${KOKORO:-/tmp/kokoro}; mkdir -p $K; U=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
[ -s $K/kokoro.onnx ] || curl -sSL -o $K/kokoro.onnx $U/kokoro-v1.0.onnx; [ -s $K/voices.bin ] || curl -sSL -o $K/voices.bin $U/voices-v1.0.bin; ls -la $K
