# MLFQ CPU Scheduler

A C simulation of a simplified two-level feedback queue CPU scheduler, written as a group project for an Operating Systems course. The assignment looked at how Windows NT uses preemptive, priority-based scheduling.

## How it works

| Level | Policy | Who runs here |
|---|---|---|
| 1 | Preemptive priority (lower number = higher priority) | Every new process |
| 2 | Round robin, time quantum of 4 | Processes that were preempted in level 1 |

Level 2 runs only when level 1 is empty. For each process the program reports completion, turnaround and waiting time, followed by the averages.

This is simpler than a full MLFQ: a process moves down only when it is preempted (not when it uses up a quantum), and it never moves back up.

## Run it

```sh
cc -o mlfq mlfq.c
./mlfq                                       # type the processes in
./mlfq < tests/1_different_priorities.in     # or use a test case
./run_tests.sh                               # compare all five with the original results
```

Each process is entered as name, arrival time, burst time and priority. Enter the process that arrives first at time 0 as the first one.

## Results

The code was transcribed from the project report. The only code change is the added `#include<stdlib.h>`. It reproduces all five of the report's results, apart from the PIDs, which come from `rand()` and vary by platform. Where the report's tables and screenshots disagree, the inputs follow the screenshots.

| Test | Average waiting | Average turnaround |
|---|---|---|
| 1. Different priorities | 37.90 | 47.30 |
| 2. Same priority (some processes) | 51.90 (affected by bug 1) | 63.30 (affected by bug 1) |
| 3. Different burst times | 29.10 | 36.80 |
| 4. Similar burst times | 37.10 | 45.90 |
| 5. Same arrival time | 42.00 (affected by bug 2) | 50.20 (affected by bug 2) |

### 1. Different priorities
![Test 1 output](screenshots/test1.jpg)

### 2. Same priority
![Test 2 output](screenshots/test2.jpg)

### 3. Different burst times
![Test 3 output](screenshots/test3.jpg)

### 4. Similar burst times
![Test 4 output](screenshots/test4.jpg)

### 5. Same arrival time
![Test 5 output](screenshots/test5.jpg)

## Known bugs

The original behavior is kept so the results stay reproducible. These were found by comparing it with an independent simulation of the same algorithm.

1. **Lost time unit in level 2.** Each time a process finishes in level 2, the clock moves one unit too far, so later processes finish late. In test 2, `yza.doc` should complete at 103 (not 104) and `vwx.ppt` at 114 (not 116).
2. **Empty queue is treated as process 0.** `deleteFromQueue()` returns 0 when the queue is empty, which is also the first process's index, so that process's completion time can be overwritten. In test 5, `abc.txt` should complete at 40, not 82.
3. **Idle time is not handled.** The loop stops at the sum of the burst times, so if the CPU is ever idle, some processes never finish and get meaningless results.
4. **Level 2 waits for future arrivals.** The check for an empty level 1 looks at the first process's arrival time instead of each process's own, so level 2 work sits idle until every process has arrived.
5. **Input limits.** Processes must be entered with the earliest arrival first, and priorities must be below 999.
6. **Queue bounds.** The overflow check only prints a message and still writes to the queue. Queue slots are reused only after the queue empties, so long workloads can run past the end of the array.
