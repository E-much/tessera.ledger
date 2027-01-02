#!/bin/bash
# bundle to build/<name>, sharing public/ instead of copying the footage each time
cd "$(dirname "$0")"; mkdir -p build empty; npx remotion bundle src/index.ts --out-dir=build/${1:-b} --public-dir=empty 2>&1 | grep -iE 'error|cannot|not found'; rm -rf build/${1:-b}/public; ln -sfn "$PWD/public" build/${1:-b}/public; rmdir empty
