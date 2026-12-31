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
./run_tests.sh                               # run all the tests
```

Each process is entered as name, arrival time, burst time and priority. Processes can be entered in any order.

## Results

| Test | Average waiting | Average turnaround |
|---|---|---|
| 1. Different priorities | 37.90 | 47.30 |
| 2. Same priority (some processes) | 51.60 | 63.00 |
| 3. Different burst times | 29.10 | 36.80 |
| 4. Similar burst times | 37.10 | 45.90 |
| 5. Same arrival time | 37.80 | 46.00 |

Four more tests in `tests/` cover idle CPU time, late arrivals, input order and priorities, and long workloads. Expected results come from an independent simulation of the same algorithm.

### 1. Different priorities
![Test 1 output](screenshots/test1.jpg)

### 2. Same priority
| Process | Arrival | Burst | Completion | Turnaround | Waiting |
|---|---|---|---|---|---|
| bcd.pdf | 9 | 20 | 29 | 20 | 0 |
| yza.doc | 8 | 7 | 103 | 95 | 88 |
| vwx.ppt | 7 | 20 | 114 | 107 | 87 |
| abc.txt | 0 | 15 | 97 | 97 | 82 |
| def.pdf | 1 | 6 | 35 | 34 | 28 |
| stu.pdf | 6 | 8 | 43 | 37 | 29 |
| mno.apk | 4 | 10 | 53 | 49 | 39 |
| jkl.ppt | 3 | 5 | 58 | 55 | 50 |
| pqr.txt | 5 | 4 | 62 | 57 | 53 |
| ghi.doc | 2 | 19 | 81 | 79 | 60 |

### 3. Different burst times
![Test 3 output](screenshots/test3.jpg)

### 4. Similar burst times
![Test 4 output](screenshots/test4.jpg)

### 5. Same arrival time
| Process | Arrival | Burst | Completion | Turnaround | Waiting |
|---|---|---|---|---|---|
| ghi.doc | 0 | 8 | 8 | 8 | 0 |
| yza.doc | 0 | 13 | 21 | 21 | 8 |
| bcd.pdf | 0 | 9 | 30 | 30 | 21 |
| abc.txt | 0 | 10 | 40 | 40 | 30 |
| mno.apk | 0 | 5 | 45 | 45 | 40 |
| pqr.txt | 0 | 4 | 49 | 49 | 45 |
| def.pdf | 0 | 9 | 58 | 58 | 49 |
| vwx.ppt | 0 | 2 | 60 | 60 | 58 |
| stu.pdf | 0 | 7 | 67 | 67 | 60 |
| jkl.ppt | 0 | 15 | 82 | 82 | 67 |

PIDs come from `rand()`, so they vary by platform.
