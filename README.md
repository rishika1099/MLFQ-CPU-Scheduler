# MLFQ CPU Scheduler

[**▶ Play the animated scheduler demo**](https://rishika1099.github.io/MLFQ-CPU-Scheduler/)

A C simulation of a simplified two-level feedback queue CPU scheduler, written as a group project for an Operating Systems course at VIT Vellore (Vellore Institute of Technology). The assignment looked at how Windows NT uses preemptive, priority-based scheduling.

## What is MLFQ?

A CPU core can run only one process at a time, so the operating system has to keep deciding who goes next. The part that decides is the **scheduler**. **MLFQ (Multilevel Feedback Queue)** is one way to make that decision, and the name describes how it works:

- **Queue:** processes that are ready to run wait in line for the CPU.
- **Multilevel:** there are several lines, each with a different importance. Higher lines are served first.
- **Feedback:** a process does not stay in one line forever. The scheduler moves it between lines based on what happens as it runs.

The goal is a balance: important or short work gets the CPU quickly, while long-running work still makes progress.

Two more terms used here:

- **Preemption:** pausing the running process so that a more important one can have the CPU.
- **Round robin:** processes take turns, each running for a short fixed time (the **quantum**) before going to the back of the line.

## How this program does it

This is a simplified MLFQ with two levels:

| Level | How it picks | Who is here |
|---|---|---|
| 1 | Preemptive priority (lower number = higher priority) | Every new process |
| 2 | Round robin with a quantum of 4 | Processes that were preempted in level 1 |

Level 2 runs only when no process is ready in level 1. A full MLFQ usually also moves a process down when it uses up its quantum, and moves processes back up so they do not wait forever. This program does neither.

### Example

| Process | Arrival | Burst (CPU time needed) | Priority |
|---|---|---|---|
| A | 0 | 6 | 2 |
| B | 1 | 3 | 1 |
| C | 2 | 2 | 3 |

| Time | Running | Why |
|---|---|---|
| 0 to 1 | A | It is the only process there |
| 1 to 4 | B | B arrives with a higher priority, so A is preempted and moves to level 2 |
| 4 to 6 | C | C is still in level 1, so it goes before A |
| 6 to 10 | A | Level 1 is empty, so A gets a quantum of 4 in level 2 |
| 10 to 11 | A | A runs its last unit and finishes |

For each process, the program then reports:

- **Completion time:** when it finished (A: 11)
- **Turnaround time:** completion minus arrival (A: 11 - 0 = 11)
- **Waiting time:** turnaround minus burst (A: 11 - 6 = 5)

## Run it

```sh
cc -o mlfq mlfq.c
./mlfq                                       # type the processes in
./mlfq < tests/1_different_priorities.in     # or use a test case
./run_tests.sh                               # run all the tests
```

Each process is entered as name, arrival time, burst time and priority. Processes can be entered in any order.

## Pixel visualiser

Open [the demo](https://rishika1099.github.io/MLFQ-CPU-Scheduler/) or open `docs/index.html` locally. No build or install is needed. Press **Reset** to start at zero, then **Step** to time 3 to see B preempt A. Dim blocks preview future CPU slices. Drag the slider to revisit any decision.

Try any of the nine test cases or edit up to ten processes and the level 2 quantum. The C program uses a fixed quantum of 4.

The browser runs a JavaScript version of the scheduler. Run `node test-visualiser.js` to compare it with the same expected results used by `./run_tests.sh`. After changing a test input, run `node test-visualiser.js --generate` to refresh the offline presets.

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
