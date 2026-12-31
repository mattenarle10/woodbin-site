#!/bin/sh
set -eu
node --check site.js
mkdir -p public
cp -R index.html style.css site.js assets LICENSE public/
