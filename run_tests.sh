#!/bin/sh
# Compare program output with results from an independent simulation.
# PIDs come from rand() and differ between platforms, so they are ignored.
cd "$(dirname "$0")" || exit 1
cc -Wall -Wextra -o mlfq mlfq.c || exit 1
fail=0
for input in tests/*.in; do
    name=$(basename "$input" .in)
    if ./mlfq < "$input" |
        awk '/^Process name/ {t=1; next} t && NF==7 {print $1,$3,$4,$5,$6,$7} /^Average/ {print}' |
        diff "tests/$name.expected" -; then
        echo "PASS $name"
    else
        echo "FAIL $name"
        fail=1
    fi
done
exit $fail
