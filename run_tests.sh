#!/bin/sh
# mlfq.c is compared with the results in the original report.
# mlfq_fixed.c is compared with results from an independent simulation.
# PIDs come from rand() and differ between platforms, so they are ignored.
cd "$(dirname "$0")" || exit 1
cc -w -o mlfq mlfq.c || exit 1
cc -Wall -Wextra -o mlfq_fixed mlfq_fixed.c || exit 1
fail=0

# check <program> <input file> <expected file>
check() {
    label="$1 $(basename "$2" .in)"
    if "./$1" < "$2" |
        awk '/^Process name/ {t=1; next} t && NF==7 {print $1,$3,$4,$5,$6,$7} /^Average/ {print}' |
        diff "$3" -; then
        echo "PASS $label"
    else
        echo "FAIL $label"
        fail=1
    fi
}

for input in tests/*.in; do
    name=$(basename "$input" .in)
    check mlfq "$input" "tests/$name.expected"
    check mlfq_fixed "$input" "tests/fixed/$name.expected"
done
for input in tests/fixed/*.in; do
    check mlfq_fixed "$input" "${input%.in}.expected"
done
exit $fail
