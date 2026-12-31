# MLFQ CPU Scheduler

A C simulation of a simplified two-level feedback queue CPU scheduler, written as a group project for an Operating Systems course at VIT Vellore (Vellore Institute of Technology). The assignment looked at how Windows NT uses preemptive, priority-based scheduling.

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
![Test 1 output](screenshots/test1.png)

### 2. Same priority
![Test 2 output](screenshots/test2.png)

### 3. Different burst times
![Test 3 output](screenshots/test3.png)

### 4. Similar burst times
![Test 4 output](screenshots/test4.png)

### 5. Same arrival time
![Test 5 output](screenshots/test5.png)

PIDs come from `rand()`, so they vary by platform.
