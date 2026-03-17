#!/bin/zsh
set -e
source ~/.nvm/nvm.sh
nvm --version
nvm install 24.11.0
nvm use 24.11.0
node -v
npm -v
file "$(command -v node)"
