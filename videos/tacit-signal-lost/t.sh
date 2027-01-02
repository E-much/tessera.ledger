bash bundle.sh ${3:-b}; node stills.mjs build/${3:-b} build/${2:-t} $1 2>&1 | grep -iE 'error|TypeError' | head -5
