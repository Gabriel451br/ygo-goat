#!/bin/bash
# A mesma página única responde em todos os endereços públicos do jogo.
cd "$(dirname "$0")/../public" && for f in historia jogo duelo online; do cp casca.html $f.html; done
